# Loan Agreement Risk Reader — Backend (Phase 3)

FastAPI backend providing:
- Private PDF upload & validation (Phase 2)
- Page-preserving text extraction with PyMuPDF (Phase 2)
- Google Gemini LLM clause risk analysis with Pydantic structured outputs (Phase 3)

> **Security:** Store `GEMINI_API_KEY` inside `backend/.env` only. Never expose the API key in the React frontend and never commit `.env` to Git.

## Structure

```
backend/
  app/
    main.py                  # FastAPI app, CORS, GET /health
    routes/
      upload.py              # POST /upload, GET /document/{document_id}
      analyze.py             # POST /analyze/{document_id}, GET /analysis/{document_id}, GET /documents
    schemas/
      analysis.py            # Strict Pydantic schemas for Gemini structured output
    services/
      pdf_extractor.py       # PyMuPDF extraction preserving page numbers
      document_store.py      # Private local JSON storage for extracted text & analysis
      gemini_analyzer.py     # Chunking, PII redaction, Gemini API calls & merge logic
    uploads/                 # Uploaded PDFs saved as <uuid>.pdf (private)
    data/                    # Extracted text & saved analysis JSON records
  requirements.txt
  .env.example
```

## Setup & Configure Gemini API Key

```powershell
cd e:\loanproject\backend
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

Open `backend/.env` and replace `your_gemini_api_key_here` with your real API key from Google AI Studio:

```env
GEMINI_API_KEY=AIza...your_real_key...
GEMINI_MODEL=gemini-3.8-flash
MAX_CHARS_PER_CHUNK=18000
```

## Run the Backend

```powershell
cd e:\loanproject\backend
.\.venv\Scripts\Activate.ps1
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Interactive Swagger docs: `http://127.0.0.1:8000/docs`

## API Endpoints

- `GET /health` — Server status and whether `GEMINI_API_KEY` is configured.
- `POST /upload` — Upload PDF, validate type/size, extract text page-by-page with PyMuPDF.
- `GET /document/{document_id}` — Fetch extracted metadata and text for a document UUID.
- `GET /documents` — List uploaded document metadata (no sensitive full text).
- `POST /analyze/{document_id}` — Run live Gemini analysis in page-preserving chunks and return structured JSON.
- `GET /analysis/{document_id}` — Retrieve the previously saved real Gemini analysis for a document.
