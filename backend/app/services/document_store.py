"""
Simple local JSON store for extracted document metadata, text, and analysis (Phase 2 & 3).

Uploaded PDFs stay inside backend/app/uploads/ and are never served publicly.
Extracted JSON records and saved analysis outputs are stored in backend/app/data/.
"""

import json
import uuid
from pathlib import Path
from typing import Any, Dict, List, Optional

BASE_DIR = Path(__file__).resolve().parent.parent
UPLOADS_DIR = BASE_DIR / "uploads"
DATA_DIR = BASE_DIR / "data"


def ensure_storage_dirs() -> None:
    """Create local upload and metadata directories if they do not exist."""
    UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
    DATA_DIR.mkdir(parents=True, exist_ok=True)


def is_valid_document_id(document_id: str) -> bool:
    """Ensure document_id is a valid UUID string to prevent path traversal."""
    try:
        uuid.UUID(document_id)
        return True
    except (ValueError, TypeError):
        return False


def save_document_record(document_id: str, record: Dict[str, Any]) -> None:
    """Persist a document's extracted text and metadata as JSON."""
    ensure_storage_dirs()
    record_path = DATA_DIR / f"{document_id}.json"
    record_path.write_text(json.dumps(record, ensure_ascii=False, indent=2), encoding="utf-8")


def get_document_record(document_id: str) -> Optional[Dict[str, Any]]:
    """Fetch a stored document record by UUID, or None if missing."""
    if not is_valid_document_id(document_id):
        return None
    record_path = DATA_DIR / f"{document_id}.json"
    if not record_path.exists():
        return None
    return json.loads(record_path.read_text(encoding="utf-8"))


def save_analysis_record(document_id: str, analysis: Dict[str, Any]) -> None:
    """Persist a document's validated Gemini analysis JSON."""
    ensure_storage_dirs()
    analysis_path = DATA_DIR / f"{document_id}.analysis.json"
    analysis_path.write_text(json.dumps(analysis, ensure_ascii=False, indent=2), encoding="utf-8")


def get_analysis_record(document_id: str) -> Optional[Dict[str, Any]]:
    """Fetch a previously saved Gemini analysis JSON by document UUID."""
    if not is_valid_document_id(document_id):
        return None
    analysis_path = DATA_DIR / f"{document_id}.analysis.json"
    if not analysis_path.exists():
        return None
    return json.loads(analysis_path.read_text(encoding="utf-8"))


def list_document_summaries() -> List[Dict[str, Any]]:
    """
    List metadata for all uploaded documents without returning sensitive full text.
    Sorted newest first by uploaded_at.
    """
    ensure_storage_dirs()
    summaries: List[Dict[str, Any]] = []
    for path in DATA_DIR.glob("*.json"):
        if path.name.endswith(".analysis.json"):
            continue
        try:
            doc = json.loads(path.read_text(encoding="utf-8"))
        except Exception:
            continue
        doc_id = doc.get("document_id")
        if not doc_id:
            continue
        has_analysis = (DATA_DIR / f"{doc_id}.analysis.json").exists()
        summaries.append(
            {
                "document_id": doc_id,
                "filename": doc.get("filename", "Unknown PDF"),
                "size_bytes": doc.get("size_bytes", 0),
                "page_count": doc.get("page_count", 0),
                "has_extractable_text": doc.get("has_extractable_text", False),
                "ocr_required": doc.get("ocr_required", False),
                "uploaded_at": doc.get("uploaded_at", ""),
                "has_analysis": has_analysis,
            }
        )

    summaries.sort(key=lambda item: item.get("uploaded_at", ""), reverse=True)
    return summaries
