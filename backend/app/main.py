"""
Loan Agreement Risk Reader — FastAPI Backend Entry Point (Phase 3).

Provides:
  - GET  /health
  - POST /upload
  - GET  /document/{document_id}
  - GET  /documents
  - POST /analyze/{document_id}
  - GET  /analysis/{document_id}

Uploaded PDFs are stored privately inside backend/app/uploads/ and are NOT
mounted as public static files. GEMINI_API_KEY is loaded exclusively from
backend/.env and never exposed to the frontend.
"""

import logging
import os
from contextlib import asynccontextmanager
from pathlib import Path
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Configure safe INFO logging so Gemini request progress & errors appear in the terminal
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)

# Always load backend/.env explicitly and override stale env vars on reload
ENV_FILE = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(dotenv_path=ENV_FILE, override=True)

from app.routes.upload import router as upload_router  # noqa: E402
from app.routes.analyze import router as analyze_router  # noqa: E402
from app.services.document_store import ensure_storage_dirs  # noqa: E402
from app.services.gemini_analyzer import DEFAULT_GEMINI_MODEL  # noqa: E402


def _get_allowed_origins() -> list[str]:
    raw = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
    return [origin.strip() for origin in raw.split(",") if origin.strip()]


@asynccontextmanager
async def lifespan(_app: FastAPI):
    ensure_storage_dirs()
    yield


app = FastAPI(
    title="Loan Agreement Risk Reader API",
    description="Phase 3 backend: PDF upload, PyMuPDF extraction, and Gemini LLM clause risk analysis.",
    version="3.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=_get_allowed_origins(),
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


@app.get("/health", tags=["Health"])
def health_check():
    """Health-check endpoint to verify the backend server and Gemini config status."""
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    gemini_configured = bool(api_key and api_key != "your_gemini_api_key_here")
    return {
        "status": "ok",
        "service": "Loan Agreement Risk Reader API",
        "phase": 3,
        "gemini_configured": gemini_configured,
        "gemini_model": os.getenv("GEMINI_MODEL", DEFAULT_GEMINI_MODEL).strip() or DEFAULT_GEMINI_MODEL,
    }


app.include_router(upload_router)
app.include_router(analyze_router)
