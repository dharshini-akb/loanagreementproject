"""
PDF text extraction service using PyMuPDF (fitz).

Extracts text page-by-page while preserving 1-based page numbers.
Handles empty PDFs, corrupted PDFs, and scanned (image-only) PDFs cleanly.
"""

from pathlib import Path
from typing import Dict, Any, List
import pymupdf


class PDFExtractionError(Exception):
    """Raised when a file cannot be opened or read as a valid PDF."""


def extract_text_from_pdf(pdf_path: Path) -> Dict[str, Any]:
    """
    Open a PDF file with PyMuPDF and return page count plus extracted text
    grouped by page number.

    Returns a dictionary containing:
      - page_count (int)
      - pages (list of {page_number, text, char_count})
      - extracted_text (str with '--- Page N ---' markers)
      - has_extractable_text (bool)
      - ocr_required (bool)
      - message (str)
    """
    try:
        doc = pymupdf.open(str(pdf_path))
    except Exception as exc:
        raise PDFExtractionError(
            "Unable to open this file as a valid PDF. The file may be corrupted or encrypted."
        ) from exc

    try:
        if doc.is_encrypted:
            raise PDFExtractionError(
                "This PDF is password-protected. Please upload an unlocked PDF document."
            )

        page_count = doc.page_count
        if page_count == 0:
            raise PDFExtractionError(
                "This PDF contains zero pages and cannot be processed."
            )

        pages: List[Dict[str, Any]] = []
        combined_sections: List[str] = []
        total_chars = 0

        for index in range(page_count):
            page = doc.load_page(index)
            page_number = index + 1
            raw_text = page.get_text("text") or ""
            cleaned_text = raw_text.strip()
            char_count = len(cleaned_text)
            total_chars += char_count

            pages.append(
                {
                    "page_number": page_number,
                    "text": cleaned_text,
                    "char_count": char_count,
                }
            )

            section_body = (
                cleaned_text
                if cleaned_text
                else "[No extractable text found on this page]"
            )
            combined_sections.append(f"--- Page {page_number} ---\n{section_body}")

        has_extractable_text = total_chars > 0
        extracted_text = "\n\n".join(combined_sections) if has_extractable_text else ""

        if has_extractable_text:
            message = (
                f"PDF uploaded and text extracted successfully across {page_count} "
                f"{'page' if page_count == 1 else 'pages'}."
            )
        else:
            message = (
                "This PDF contains no extractable text. It may be a scanned or image-only "
                "document. OCR support will be added in a later phase."
            )

        return {
            "page_count": page_count,
            "pages": pages,
            "extracted_text": extracted_text,
            "has_extractable_text": has_extractable_text,
            "ocr_required": not has_extractable_text,
            "message": message,
        }
    finally:
        doc.close()
