"""
Gemini LLM loan agreement analysis service (Phase 3).

Uses the official Google GenAI Python SDK (`google-genai`) with Pydantic
structured outputs. Processes long PDFs in page-preserving chunks so content
is never silently truncated, and redacts obvious unnecessary borrower PII
before sending text to the LLM.

Features:
  - Uses configured primary model (`GEMINI_MODEL`, default `gemini-3.5-flash-lite`)
    with automatic retry + exponential backoff on temporary 503 and 429 errors,
    and automatic fallback to secondary Flash models (`GEMINI_FALLBACK_MODELS`,
    default `gemini-3.5-flash,gemini-3.1-flash-lite,gemini-3.8-flash`) if the
    primary model remains unavailable.
  - Explicit per-request timeout (`GEMINI_TIMEOUT_SECONDS`) and controlled retries
    so requests never hang silently.
  - Safe, detailed backend logging for troubleshooting without ever logging
    API keys or complete sensitive loan documents.
"""

from __future__ import annotations

import json
import logging
import os
import random
import re
import time
from datetime import datetime, timezone
from typing import Any, Dict, List, Tuple

from google import genai
from google.genai import errors as genai_errors
from google.genai import types
from pydantic import ValidationError

from app.schemas.analysis import (
    AnalysisResponse,
    ChunkAnalysisResult,
    LoanDetailItem,
    LoanDetails,
    MissingOrUnclearItem,
    NOT_SPECIFIED,
    RiskLevel,
    RiskyClause,
)

logger = logging.getLogger(__name__)

DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite"
DEFAULT_FALLBACK_MODELS = "gemini-3.5-flash,gemini-3.1-flash-lite,gemini-3.8-flash"
DEFAULT_MAX_CHARS_PER_CHUNK = 18000
DEFAULT_TIMEOUT_SECONDS = 90
DEFAULT_MAX_OUTPUT_TOKENS = 16384
DEFAULT_MAX_RETRIES = 2
DEFAULT_RETRY_BASE_DELAY_SECONDS = 2.0
DEFAULT_RETRY_MAX_DELAY_SECONDS = 12.0
RETRYABLE_STATUS_CODES = {429, 503}

LOAN_DETAIL_FIELDS = [
    "lender_name",
    "loan_amount",
    "interest_rate",
    "repayment_conditions",
    "emi_details",
    "late_payment_penalties",
    "processing_fees",
    "hidden_or_additional_charges",
    "foreclosure_and_prepayment_conditions",
    "default_conditions",
    "bank_rights_and_borrower_obligations",
]

SYSTEM_INSTRUCTION = """You are a careful, factual loan agreement risk analysis assistant.
Your job is to inspect ONLY the provided extracted loan agreement text (which includes explicit
'--- Page N ---' markers) and return structured JSON matching the provided schema.

Strict grounding rules:
1. Use ONLY the text provided in this section. NEVER invent clause text, page numbers,
   bank names, interest rates, fees, dates, or loan amounts.
2. Copy `original_clause_text` verbatim from the provided text (you may trim extra whitespace).
3. Every `page_number` MUST match the exact '--- Page N ---' marker where that text appears.
4. For any `loan_details` field that is NOT present in THIS section, set `value` to exactly
   "Not specified in the agreement", `page_number` to null, and `evidence_quote` to null.
5. Note any missing or ambiguous key terms (such as blank placeholders like "____", "Rs. ___",
   empty schedules, or missing loan amount / EMI amount / tenure) inside `missing_or_unclear`.
6. Classify each identified clause into exactly one of: "HIGH RISK", "MEDIUM RISK", or "LOW RISK".
   - Do NOT classify a clause as risky solely because it mentions a large amount.
   - Explain the concrete contractual reason for every risk classification (e.g., high/compounding
     penalty, unilateral rate/fee change, asymmetric lender rights, vague charges, strict default
     acceleration, lack of grace period, borrower-favorable protection).
   - Do NOT claim a clause is legally invalid, illegal, or unfair without legal basis; describe
     potential risks objectively for borrower review.
7. Write `simple_english_explanation`, `possible_impact`, and `suggested_question` in clear,
   everyday English for a non-lawyer borrower.
8. Extract key clauses across all 10 loan areas when present in this section: loan amount,
   interest rate, repayment conditions, EMI details, late payment penalties, processing fees,
   hidden or additional charges, foreclosure and prepayment conditions, default conditions,
   and bank rights and borrower obligations. Also extract the lender/bank name if present.
9. Ignore redacted placeholders like [REDACTED_EMAIL], [REDACTED_PHONE], [REDACTED_PAN],
   or [REDACTED_ACCOUNT_NUMBER]; they are intentionally masked for borrower privacy.
"""


class AnalysisConfigError(Exception):
    """Raised when GEMINI_API_KEY is missing or misconfigured."""


class AnalysisServiceError(Exception):
    """Raised with an HTTP status code and user-friendly message on LLM failure."""

    def __init__(self, message: str, status_code: int = 502):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


def _sanitize_error_text(text: str, api_key: str) -> str:
    """Remove any accidental API key/secret echo and trim overly long error messages."""
    cleaned = str(text or "").replace("\r", " ").replace("\n", " ").strip()
    if api_key and api_key in cleaned:
        cleaned = cleaned.replace(api_key, "[REDACTED_KEY]")
    # Extra safety: mask key-like tokens, bearer headers, and query/header secrets
    cleaned = re.sub(r"AIza[0-9A-Za-z\-_]{20,}", "[REDACTED_KEY]", cleaned)
    cleaned = re.sub(r"(?i)\bBearer\s+[A-Za-z0-9\-._~+/]+=*", "Bearer [REDACTED]", cleaned)
    cleaned = re.sub(
        r"(?i)\b(api[_-]?key|key|x-goog-api-key|access_token|token|authorization)\s*[:=]\s*['\"]?[^\s&'\",;}{]+",
        r"\1=[REDACTED]",
        cleaned,
    )
    return cleaned[:500]


def _get_retry_config() -> Tuple[int, float, float]:
    """Read exponential backoff retry settings for transient 429/503 API errors."""
    raw_retries = os.getenv("GEMINI_MAX_RETRIES", str(DEFAULT_MAX_RETRIES)).strip()
    raw_base = os.getenv("GEMINI_RETRY_BASE_DELAY_SECONDS", str(DEFAULT_RETRY_BASE_DELAY_SECONDS)).strip()
    raw_max = os.getenv("GEMINI_RETRY_MAX_DELAY_SECONDS", str(DEFAULT_RETRY_MAX_DELAY_SECONDS)).strip()

    try:
        max_retries = max(0, min(6, int(raw_retries)))
    except ValueError:
        max_retries = DEFAULT_MAX_RETRIES

    try:
        base_delay = max(0.1, min(30.0, float(raw_base)))
    except ValueError:
        base_delay = DEFAULT_RETRY_BASE_DELAY_SECONDS

    try:
        max_delay = max(base_delay, min(60.0, float(raw_max)))
    except ValueError:
        max_delay = max(base_delay, DEFAULT_RETRY_MAX_DELAY_SECONDS)

    return max_retries, base_delay, max_delay


def _compute_backoff_delay(retry_number: int, base_delay: float, max_delay: float) -> float:
    """Compute capped exponential backoff delay (with small jitter) for retry_number >= 1."""
    exp_delay = min(max_delay, base_delay * (2 ** (retry_number - 1)))
    jitter = random.uniform(0.0, min(0.5, exp_delay * 0.25))
    return min(max_delay, exp_delay + jitter)


def _get_model_candidates() -> List[str]:
    """Build ordered, deduplicated list of primary + fallback Gemini models."""
    primary = os.getenv("GEMINI_MODEL", DEFAULT_GEMINI_MODEL).strip() or DEFAULT_GEMINI_MODEL
    raw_fallbacks = os.getenv("GEMINI_FALLBACK_MODELS", DEFAULT_FALLBACK_MODELS)
    fallbacks = [m.strip() for m in raw_fallbacks.split(",") if m.strip()]

    candidates: List[str] = []
    for model_name in [primary, *fallbacks]:
        if model_name not in candidates:
            candidates.append(model_name)
    return candidates


def _get_timeout_ms() -> int:
    raw = os.getenv("GEMINI_TIMEOUT_SECONDS", str(DEFAULT_TIMEOUT_SECONDS)).strip()
    try:
        seconds = max(15, min(180, int(raw)))
    except ValueError:
        seconds = DEFAULT_TIMEOUT_SECONDS
    return seconds * 1000


def _redact_unnecessary_pii(text: str) -> str:
    """
    Lightweight regex redaction to avoid sending unnecessary borrower contact or
    ID numbers to the external LLM while preserving all loan terms and rates.
    """
    text = re.sub(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b", "[REDACTED_EMAIL]", text)
    text = re.sub(r"\b[A-Z]{5}\d{4}[A-Z]\b", "[REDACTED_PAN]", text)
    text = re.sub(r"\b\d{4}[\s-]\d{4}[\s-]\d{4}\b", "[REDACTED_ID_NUMBER]", text)
    text = re.sub(r"(?<!\d)(?:\+91[\s-]?|\+1[\s-]?)?[6-9]\d{9}(?!\d)", "[REDACTED_PHONE]", text)
    text = re.sub(r"\b\d{12,18}\b", "[REDACTED_ACCOUNT_NUMBER]", text)
    return text


def _split_long_page_text(page_text: str, max_chars: int) -> List[str]:
    """Split an unusually long single page on paragraph or line boundaries."""
    if len(page_text) <= max_chars:
        return [page_text]

    parts: List[str] = []
    paragraphs = re.split(r"\n{2,}", page_text)
    current = ""
    for para in paragraphs:
        candidate = f"{current}\n\n{para}".strip() if current else para.strip()
        if len(candidate) <= max_chars:
            current = candidate
        else:
            if current:
                parts.append(current)
            if len(para) > max_chars:
                for i in range(0, len(para), max_chars):
                    parts.append(para[i : i + max_chars])
                current = ""
            else:
                current = para.strip()
    if current:
        parts.append(current)
    return parts


def build_document_chunks(
    pages: List[Dict[str, Any]],
    max_chars_per_chunk: int = DEFAULT_MAX_CHARS_PER_CHUNK,
) -> List[Tuple[str, List[int]]]:
    """
    Group extracted pages into manageable chunks with explicit '--- Page N ---' markers.
    Never silently drops any page or text. Returns list of (chunk_text, page_numbers).
    """
    chunks: List[Tuple[str, List[int]]] = []
    current_sections: List[str] = []
    current_pages: List[int] = []
    current_len = 0

    for page in pages:
        page_num = int(page.get("page_number", 0))
        raw_text = (page.get("text") or "").strip()
        if not raw_text:
            continue

        redacted = _redact_unnecessary_pii(raw_text)
        header = f"--- Page {page_num} ---\n"
        max_body = max(2000, max_chars_per_chunk - len(header) - 10)
        sub_parts = _split_long_page_text(redacted, max_body)

        for part in sub_parts:
            section = f"{header}{part}"
            added_len = len(section) + (2 if current_sections else 0)
            if current_sections and current_len + added_len > max_chars_per_chunk:
                chunks.append(("\n\n".join(current_sections), current_pages))
                current_sections = [section]
                current_pages = [page_num]
                current_len = len(section)
            else:
                current_sections.append(section)
                if page_num not in current_pages:
                    current_pages.append(page_num)
                current_len += added_len

    if current_sections:
        chunks.append(("\n\n".join(current_sections), current_pages))

    return chunks


def _is_missing_value(value: str | None) -> bool:
    if not value:
        return True
    cleaned = value.strip().lower().rstrip(".")
    return cleaned in {
        "",
        "not specified in the agreement",
        "not specified",
        "n/a",
        "none",
        "null",
        "unknown",
    }


def _merge_loan_detail(existing: LoanDetailItem, incoming: LoanDetailItem) -> LoanDetailItem:
    """Merge extracted detail from two chunks without inventing or duplicating text."""
    existing_missing = _is_missing_value(existing.value)
    incoming_missing = _is_missing_value(incoming.value)

    if existing_missing and incoming_missing:
        return LoanDetailItem(value=NOT_SPECIFIED, page_number=None, evidence_quote=None)
    if existing_missing:
        return incoming
    if incoming_missing:
        return existing

    e_norm = existing.value.strip().lower()
    i_norm = incoming.value.strip().lower()
    if i_norm in e_norm:
        return existing
    if e_norm in i_norm:
        return incoming

    combined_value = f"{existing.value.strip()} | {incoming.value.strip()}"
    if len(combined_value) > 700:
        return LoanDetailItem(
            value=existing.value.strip(),
            page_number=existing.page_number,
            evidence_quote=existing.evidence_quote,
        )

    return LoanDetailItem(
        value=combined_value,
        page_number=existing.page_number or incoming.page_number,
        evidence_quote=existing.evidence_quote or incoming.evidence_quote,
    )


def _merge_chunk_results(
    chunk_results: List[ChunkAnalysisResult],
    page_count: int,
) -> Tuple[LoanDetails, List[RiskyClause], List[MissingOrUnclearItem], List[str]]:
    merged_details = LoanDetails()
    merged_clauses: List[RiskyClause] = []
    seen_clause_keys = set()
    merged_missing: List[MissingOrUnclearItem] = []
    seen_missing_keys = set()
    summaries: List[str] = []

    for result in chunk_results:
        if result.chunk_summary and result.chunk_summary.strip():
            summaries.append(result.chunk_summary.strip())

        for field_name in LOAN_DETAIL_FIELDS:
            current_item = getattr(merged_details, field_name)
            new_item = getattr(result.loan_details, field_name)
            if new_item.page_number is not None and not (1 <= new_item.page_number <= page_count):
                new_item = new_item.model_copy(update={"page_number": None})
            setattr(merged_details, field_name, _merge_loan_detail(current_item, new_item))

        for clause in result.clauses:
            if clause.page_number < 1 or clause.page_number > page_count:
                continue
            snippet_key = re.sub(r"\s+", " ", clause.original_clause_text.lower()).strip()[:110]
            dedup_key = (clause.page_number, snippet_key)
            if not snippet_key or dedup_key in seen_clause_keys:
                continue
            seen_clause_keys.add(dedup_key)
            merged_clauses.append(clause)

        for miss in result.missing_or_unclear:
            miss_key = re.sub(r"\s+", " ", miss.item.lower()).strip()
            if not miss_key or miss_key in seen_missing_keys:
                continue
            seen_missing_keys.add(miss_key)
            merged_missing.append(miss)

    risk_order = {"HIGH RISK": 0, "MEDIUM RISK": 1, "LOW RISK": 2}
    merged_clauses.sort(key=lambda c: (risk_order.get(c.risk_level, 3), c.page_number))

    def _is_already_found(label: str) -> bool:
        low = label.lower()
        mapping = {
            "lender": "lender_name",
            "bank name": "lender_name",
            "loan amount": "loan_amount",
            "principal": "loan_amount",
            "interest rate": "interest_rate",
            "emi": "emi_details",
            "repayment": "repayment_conditions",
            "late payment": "late_payment_penalties",
            "processing fee": "processing_fees",
            "foreclosure": "foreclosure_and_prepayment_conditions",
            "prepayment": "foreclosure_and_prepayment_conditions",
        }
        for key, field_name in mapping.items():
            if key in low:
                item = getattr(merged_details, field_name)
                if not _is_missing_value(item.value):
                    return True
        return False

    reconciled_missing = [
        m for m in merged_missing
        if not (m.status.lower().startswith("not specified") and _is_already_found(m.item))
    ]

    key_field_labels = [
        ("loan_amount", "Loan Amount"),
        ("emi_details", "EMI Amount / Schedule"),
        ("interest_rate", "Interest Rate"),
        ("processing_fees", "Processing Fees"),
        ("late_payment_penalties", "Late Payment Penalties"),
        ("foreclosure_and_prepayment_conditions", "Foreclosure & Prepayment Conditions"),
    ]
    existing_missing_text = " ".join(m.item.lower() for m in reconciled_missing)
    for field_name, display_label in key_field_labels:
        item = getattr(merged_details, field_name)
        if _is_missing_value(item.value) and display_label.lower().split()[0] not in existing_missing_text:
            reconciled_missing.append(
                MissingOrUnclearItem(
                    item=display_label,
                    status=NOT_SPECIFIED,
                    why_it_matters=f"{display_label} could not be found in the extracted text of the agreement.",
                    suggested_question=f"Can you provide the exact {display_label.lower()} in writing before signing?",
                )
            )

    return merged_details, merged_clauses, reconciled_missing, summaries


def _compute_overall_risk(
    high_count: int,
    medium_count: int,
    low_count: int,
) -> RiskLevel:
    if high_count >= 2 or (high_count >= 1 and medium_count >= 2):
        return "HIGH RISK"
    if high_count == 1 or medium_count >= 1:
        return "MEDIUM RISK"
    if low_count > 0:
        return "LOW RISK"
    return "MEDIUM RISK"


def _call_gemini_for_chunk(
    client: genai.Client,
    model_candidates: List[str],
    api_key: str,
    filename: str,
    chunk_text: str,
    chunk_index: int,
    total_chunks: int,
    page_numbers: List[int],
    max_retries: int | None = None,
    base_delay: float | None = None,
    max_delay: float | None = None,
) -> Tuple[ChunkAnalysisResult, str]:
    """
    Send a single document chunk to Gemini and validate structured JSON output.
    Retries temporary 503 and 429 errors with exponential backoff on each model,
    then automatically falls back to secondary Flash models if unavailable.
    Logs actual sanitized API errors without exposing secrets.
    """
    if max_retries is None or base_delay is None or max_delay is None:
        cfg_retries, cfg_base, cfg_max = _get_retry_config()
        max_retries = cfg_retries if max_retries is None else max_retries
        base_delay = cfg_base if base_delay is None else base_delay
        max_delay = cfg_max if max_delay is None else max_delay

    max_attempts = max_retries + 1

    page_range_label = (
        f"Page {page_numbers[0]}"
        if len(page_numbers) == 1
        else f"Pages {page_numbers[0]}–{page_numbers[-1]}"
    )

    prompt = (
        f"Document filename: {filename}\n"
        f"Section {chunk_index} of {total_chunks} ({page_range_label}).\n"
        f"Analyze the following extracted loan agreement text thoroughly and return the "
        f"structured JSON response strictly following the schema.\n\n"
        f"{chunk_text}"
    )

    last_error: AnalysisServiceError | None = None

    for model_idx, model_name in enumerate(model_candidates):
        for attempt in range(1, max_attempts + 1):
            t0 = time.monotonic()
            logger.info(
                "Calling Gemini model=%s chunk=%s/%s (%s, %s chars) attempt=%s/%s",
                model_name,
                chunk_index,
                total_chunks,
                page_range_label,
                len(chunk_text),
                attempt,
                max_attempts,
            )
            try:
                response = client.models.generate_content(
                    model=model_name,
                    contents=prompt,
                    config=types.GenerateContentConfig(
                        system_instruction=SYSTEM_INSTRUCTION,
                        temperature=0.1,
                        max_output_tokens=DEFAULT_MAX_OUTPUT_TOKENS,
                        response_mime_type="application/json",
                        response_schema=ChunkAnalysisResult,
                    ),
                )
                elapsed = time.monotonic() - t0
                raw_text = (response.text or "").strip()
                candidates = getattr(response, "candidates", None) or []
                finish_reason = getattr(candidates[0], "finish_reason", None) if candidates else None

                if not raw_text:
                    logger.warning(
                        "Gemini returned empty response | model=%s chunk=%s/%s attempt=%s/%s elapsed=%.2fs finish=%s",
                        model_name,
                        chunk_index,
                        total_chunks,
                        attempt,
                        max_attempts,
                        elapsed,
                        finish_reason,
                    )
                    last_error = AnalysisServiceError(
                        "Gemini returned an empty response for a section of the document. Please retry.",
                        status_code=502,
                    )
                    break

                try:
                    parsed_json = json.loads(raw_text)
                    validated = ChunkAnalysisResult.model_validate(parsed_json)
                except (json.JSONDecodeError, ValidationError) as parse_exc:
                    logger.warning(
                        "Malformed Gemini JSON/schema | model=%s chunk=%s/%s attempt=%s/%s elapsed=%.2fs finish=%s err=%s len=%s detail=%s",
                        model_name,
                        chunk_index,
                        total_chunks,
                        attempt,
                        max_attempts,
                        elapsed,
                        finish_reason,
                        type(parse_exc).__name__,
                        len(raw_text),
                        _sanitize_error_text(parse_exc, api_key),
                    )
                    last_error = AnalysisServiceError(
                        "Gemini returned an invalid or truncated JSON response. Please try again.",
                        status_code=502,
                    )
                    break

                logger.info(
                    "Gemini chunk %s/%s succeeded | model=%s attempt=%s/%s elapsed=%.2fs finish=%s clauses=%s",
                    chunk_index,
                    total_chunks,
                    model_name,
                    attempt,
                    max_attempts,
                    elapsed,
                    finish_reason,
                    len(validated.clauses),
                )
                return validated, model_name

            except genai_errors.APIError as exc:
                elapsed = time.monotonic() - t0
                code = getattr(exc, "code", None)
                api_status = getattr(exc, "status", None)
                safe_msg = _sanitize_error_text(getattr(exc, "message", None) or exc, api_key)

                logger.error(
                    "Gemini APIError | model=%s chunk=%s/%s attempt=%s/%s elapsed=%.2fs code=%s status=%s detail=%s",
                    model_name,
                    chunk_index,
                    total_chunks,
                    attempt,
                    max_attempts,
                    elapsed,
                    code,
                    api_status,
                    safe_msg,
                )

                # Authentication errors will fail on every model; abort immediately
                if code in (401, 403):
                    raise AnalysisServiceError(
                        "Gemini API authentication failed (check GEMINI_API_KEY in backend/.env).",
                        status_code=502,
                    ) from exc

                # Temporary 429 / 503 -> retry with exponential backoff before fallback
                if code in RETRYABLE_STATUS_CODES:
                    if code == 429:
                        last_error = AnalysisServiceError(
                            f"Gemini API rate limit or quota exceeded ({api_status or '429'}). "
                            "Please wait a moment and try again.",
                            status_code=429,
                        )
                    else:
                        last_error = AnalysisServiceError(
                            f"Gemini API is temporarily overloaded or unavailable ({code} {api_status or ''}). "
                            "Please try again shortly.",
                            status_code=503,
                        )

                    if attempt < max_attempts:
                        delay = _compute_backoff_delay(attempt, base_delay, max_delay)
                        logger.warning(
                            "Retrying after transient %s error | model=%s chunk=%s/%s next_attempt=%s/%s backoff=%.2fs",
                            code,
                            model_name,
                            chunk_index,
                            total_chunks,
                            attempt + 1,
                            max_attempts,
                            delay,
                        )
                        time.sleep(delay)
                        continue

                    if model_idx + 1 < len(model_candidates):
                        logger.warning(
                            "Retries exhausted for model=%s after %s error on chunk=%s/%s; falling back to model=%s",
                            model_name,
                            code,
                            chunk_index,
                            total_chunks,
                            model_candidates[model_idx + 1],
                        )
                    break

                # Other server / timeout / missing-model errors -> fall back immediately
                if code == 500:
                    last_error = AnalysisServiceError(
                        f"Gemini API is temporarily overloaded or unavailable ({code} {api_status or ''}). "
                        "Please try again shortly.",
                        status_code=503,
                    )
                    break

                if code == 504:
                    last_error = AnalysisServiceError(
                        f"Gemini API request timed out while analysing section {chunk_index}/{total_chunks} "
                        f"(model '{model_name}'). Please try again.",
                        status_code=504,
                    )
                    break

                if code == 404:
                    last_error = AnalysisServiceError(
                        f"Gemini model '{model_name}' is not found or no longer available for this API key. "
                        "Update GEMINI_MODEL in backend/.env (recommended: gemini-3.5-flash-lite).",
                        status_code=502,
                    )
                    break

                last_error = AnalysisServiceError(
                    f"Gemini API error ({code} {api_status or ''}): {safe_msg}",
                    status_code=502,
                )
                break

            except Exception as exc:
                elapsed = time.monotonic() - t0
                safe_msg = _sanitize_error_text(exc, api_key)
                logger.error(
                    "Unexpected Gemini call error | model=%s chunk=%s/%s attempt=%s/%s elapsed=%.2fs type=%s detail=%s",
                    model_name,
                    chunk_index,
                    total_chunks,
                    attempt,
                    max_attempts,
                    elapsed,
                    type(exc).__name__,
                    safe_msg,
                )
                is_timeout = "timeout" in type(exc).__name__.lower() or "timed out" in safe_msg.lower()
                last_error = AnalysisServiceError(
                    (
                        f"Request to Gemini timed out on section {chunk_index}/{total_chunks}. Please try again."
                        if is_timeout
                        else "Failed to communicate with the Gemini API. Check internet access and backend logs."
                    ),
                    status_code=504 if is_timeout else 502,
                )
                break

        if model_idx + 1 < len(model_candidates) and last_error is not None:
            logger.info(
                "Switching to fallback Gemini model=%s for chunk=%s/%s",
                model_candidates[model_idx + 1],
                chunk_index,
                total_chunks,
            )

    raise last_error or AnalysisServiceError(
        "All configured Gemini models failed to analyse the document. Please try again later.",
        status_code=502,
    )


def analyze_loan_document(document_record: Dict[str, Any]) -> AnalysisResponse:
    """
    Analyze a previously extracted loan document using Google Gemini API.
    Splits long documents into page-preserving chunks and merges validated results.
    """
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key or api_key == "your_gemini_api_key_here":
        raise AnalysisConfigError(
            "GEMINI_API_KEY is not configured. Copy backend/.env.example to backend/.env "
            "and add your Google AI Studio Gemini API key, then restart the backend."
        )

    model_candidates = _get_model_candidates()
    timeout_ms = _get_timeout_ms()
    max_retries, base_delay, max_delay = _get_retry_config()

    max_chars_raw = os.getenv("MAX_CHARS_PER_CHUNK", str(DEFAULT_MAX_CHARS_PER_CHUNK)).strip()
    try:
        max_chars = max(4000, int(max_chars_raw))
    except ValueError:
        max_chars = DEFAULT_MAX_CHARS_PER_CHUNK

    pages = document_record.get("pages") or []
    page_count = int(document_record.get("page_count") or len(pages))
    filename = document_record.get("filename", "agreement.pdf")
    document_id = document_record["document_id"]

    chunks = build_document_chunks(pages, max_chars_per_chunk=max_chars)
    if not chunks:
        raise AnalysisServiceError(
            "This document contains no extractable text to analyse. OCR support will be added in a later phase.",
            status_code=400,
        )

    pages_covered = sorted({p for _, page_nums in chunks for p in page_nums})
    logger.info(
        "Starting Gemini analysis | doc_id=%s pages=%s covered=%s chunks=%s models=%s timeout_ms=%s retries=%s base_delay=%.1fs max_delay=%.1fs",
        document_id,
        page_count,
        pages_covered,
        len(chunks),
        model_candidates,
        timeout_ms,
        max_retries,
        base_delay,
        max_delay,
    )

    # Disable silent SDK retries so our own retry/backoff/fallback loop logs clearly
    http_options = types.HttpOptions(
        timeout=timeout_ms,
        retry_options=types.HttpRetryOptions(attempts=1),
    )
    client = genai.Client(api_key=api_key, http_options=http_options)

    chunk_results: List[ChunkAnalysisResult] = []
    models_used: List[str] = []

    for idx, (chunk_text, page_numbers) in enumerate(chunks, start=1):
        result, used_model = _call_gemini_for_chunk(
            client=client,
            model_candidates=model_candidates,
            api_key=api_key,
            filename=filename,
            chunk_text=chunk_text,
            chunk_index=idx,
            total_chunks=len(chunks),
            page_numbers=page_numbers,
            max_retries=max_retries,
            base_delay=base_delay,
            max_delay=max_delay,
        )
        chunk_results.append(result)
        if used_model not in models_used:
            models_used.append(used_model)

    loan_details, clauses, missing_items, summaries = _merge_chunk_results(
        chunk_results,
        page_count=page_count,
    )

    high_count = sum(1 for c in clauses if c.risk_level == "HIGH RISK")
    medium_count = sum(1 for c in clauses if c.risk_level == "MEDIUM RISK")
    low_count = sum(1 for c in clauses if c.risk_level == "LOW RISK")
    overall_level = _compute_overall_risk(high_count, medium_count, low_count)

    overall_summary = (
        " ".join(summaries[:3])
        if summaries
        else (
            f"Analysed {page_count} pages across {len(chunks)} section(s) and identified "
            f"{high_count} high-risk, {medium_count} medium-risk, and {low_count} low-risk clauses."
        )
    )

    logger.info(
        "Completed Gemini analysis | doc_id=%s models_used=%s total_clauses=%s H=%s M=%s L=%s",
        document_id,
        models_used,
        len(clauses),
        high_count,
        medium_count,
        low_count,
    )

    return AnalysisResponse(
        document_id=document_id,
        filename=filename,
        page_count=page_count,
        model_used=", ".join(models_used),
        analyzed_at=datetime.now(timezone.utc).isoformat(),
        chunks_processed=len(chunks),
        overall_risk_level=overall_level,
        overall_risk_summary=overall_summary,
        high_risk_count=high_count,
        medium_risk_count=medium_count,
        low_risk_count=low_count,
        total_clauses=len(clauses),
        loan_details=loan_details,
        clauses=clauses,
        missing_or_unclear=missing_items,
    )
