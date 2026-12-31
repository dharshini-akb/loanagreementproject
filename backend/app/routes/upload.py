"""
Upload and document retrieval API routes for Loan Agreement Risk Reader (Phase 2).
"""

import os
import re
import uuid
from datetime import datetime, timezone
from pathlib import Path
from fastapi import APIRouter, File, HTTPException, UploadFile, status

from app.services.pdf_extractor import PDFExtractionError, extract_text_from_pdf
from app.services.document_store import (
    UPLOADS_DIR,
    ensure_storage_dirs,
    get_document_record,
    is_valid_document_id,
    save_document_record,
)

router = APIRouter(tags=["Documents"])

MAX_UPLOAD_SIZE_MB = int(os.getenv("MAX_UPLOAD_SIZE_MB", "25"))
MAX_UPLOAD_SIZE_BYTES = MAX_UPLOAD_SIZE_MB * 1024 * 1024
ALLOWED_CONTENT_TYPES = {"application/pdf", "application/x-pdf", "application/octet-stream", ""}


def _sanitize_filename(filename: str) -> str:
    """Keep a clean, safe display filename without any directory path segments."""
    base_name = Path(filename or "document.pdf").name
    cleaned = re.sub(r"[^\w\s.\-()]", "_", base_name).strip()
    return cleaned or "document.pdf"


@router.post("/upload", status_code=status.HTTP_201_CREATED)
async def upload_pdf(file: UploadFile = File(...)):
    """
    Upload a PDF loan agreement, validate type & size, extract text with PyMuPDF
    preserving page numbers, save locally, and return the extracted data.
    """
    ensure_storage_dirs()

    safe_filename = _sanitize_filename(file.filename or "")

    # 1. Check file extension
    if not safe_filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only PDF files (.pdf) are allowed. Please upload a valid PDF document.",
        )

    # 2. Check reported MIME type (if provided by the client)
    content_type = (file.content_type or "").lower()
    if content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid file type. Only PDF files (application/pdf) are accepted.",
        )

    # 3. Read file bytes in chunks and enforce the 25 MB limit
    chunks = []
    total_bytes = 0
    chunk_size = 1024 * 1024  # 1 MB

    while True:
        chunk = await file.read(chunk_size)
        if not chunk:
            break
        total_bytes += len(chunk)
        if total_bytes > MAX_UPLOAD_SIZE_BYTES:
            raise HTTPException(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                detail=f"File size exceeds the maximum allowed limit of {MAX_UPLOAD_SIZE_MB} MB.",
            )
        chunks.append(chunk)

    file_bytes = b"".join(chunks)

    # 4. Reject empty (0-byte) files
    if total_bytes == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The uploaded file is empty (0 bytes). Please select a valid PDF document.",
        )

    # 5. Verify actual PDF magic header (%PDF-) to catch renamed non-PDF files
    if not file_bytes.lstrip().startswith(b"%PDF-"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The uploaded file does not appear to be a valid PDF document.",
        )

    # 6. Save uploaded PDF under a unique UUID filename inside backend/app/uploads/
    document_id = str(uuid.uuid4())
    saved_pdf_path = UPLOADS_DIR / f"{document_id}.pdf"
    saved_pdf_path.write_bytes(file_bytes)

    # 7. Extract text using PyMuPDF; remove saved file if extraction fails completely
    try:
        extraction = extract_text_from_pdf(saved_pdf_path)
    except PDFExtractionError as exc:
        saved_pdf_path.unlink(missing_ok=True)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc
    except Exception as exc:
        saved_pdf_path.unlink(missing_ok=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An unexpected error occurred while reading the PDF.",
        ) from exc

    record = {
        "document_id": document_id,
        "filename": safe_filename,
        "size_bytes": total_bytes,
        "page_count": extraction["page_count"],
        "has_extractable_text": extraction["has_extractable_text"],
        "ocr_required": extraction["ocr_required"],
        "message": extraction["message"],
        "extracted_text": extraction["extracted_text"],
        "pages": extraction["pages"],
        "uploaded_at": datetime.now(timezone.utc).isoformat(),
    }

    save_document_record(document_id, record)
    return record


@router.get("/document/{document_id}")
def get_document(document_id: str):
    """Retrieve a previously uploaded document's metadata and extracted text by ID."""
    if not is_valid_document_id(document_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid document ID format.",
        )

    record = get_document_record(document_id)
    if record is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found.",
        )

    return record
