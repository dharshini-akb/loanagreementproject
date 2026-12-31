"""
Gemini loan agreement risk analysis API routes (Phase 3).

Provides:
  - POST /analyze/{document_id}  Run Gemini LLM risk analysis on an uploaded PDF.
  - GET  /analysis/{document_id} Fetch a previously saved real analysis.
  - GET  /documents              List uploaded document metadata (no sensitive text).
"""

from fastapi import APIRouter, HTTPException, status

from app.services.document_store import (
    get_analysis_record,
    get_document_record,
    is_valid_document_id,
    list_document_summaries,
    save_analysis_record,
)
from app.services.gemini_analyzer import (
    AnalysisConfigError,
    AnalysisServiceError,
    analyze_loan_document,
)

router = APIRouter(tags=["Analysis"])


@router.get("/documents")
def list_documents():
    """Return metadata for uploaded documents (no full sensitive text)."""
    return {"documents": list_document_summaries()}


@router.get("/analysis/{document_id}")
def get_saved_analysis(document_id: str):
    """Retrieve the previously saved Gemini analysis for a document, if any."""
    if not is_valid_document_id(document_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid document ID format.",
        )

    analysis = get_analysis_record(document_id)
    if analysis is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No analysis found for this document yet. Run POST /analyze/{document_id} first.",
        )

    return analysis


@router.post("/analyze/{document_id}")
def analyze_document(document_id: str):
    """
    Retrieve an uploaded document's extracted text, send it to Google Gemini in
    page-preserving chunks, validate structured output, persist it, and return JSON.
    """
    if not is_valid_document_id(document_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid document ID format.",
        )

    document_record = get_document_record(document_id)
    if document_record is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Uploaded document not found. Please upload the PDF first.",
        )

    if not document_record.get("has_extractable_text") or document_record.get("ocr_required"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "This document contains no extractable text (it may be scanned or image-only). "
                "OCR support will be added in a later phase."
            ),
        )

    try:
        analysis = analyze_loan_document(document_record)
    except AnalysisConfigError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc
    except AnalysisServiceError as exc:
        raise HTTPException(
            status_code=exc.status_code,
            detail=exc.message,
        ) from exc

    analysis_dict = analysis.model_dump()
    save_analysis_record(document_id, analysis_dict)
    return analysis_dict
