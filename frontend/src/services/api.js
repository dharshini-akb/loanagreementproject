/**
 * API Service for Loan Agreement Risk Reader (Phase 2 & 3)
 * Connects the React frontend to the FastAPI backend using the Fetch API.
 */

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'
).replace(/\/+$/, '');

export { API_BASE_URL };

async function parseJsonSafely(response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

function networkError() {
  return new Error(
    `Cannot reach the backend server at ${API_BASE_URL}. Please make sure the FastAPI server is running.`
  );
}

/**
 * GET /health
 * Check whether the FastAPI backend is reachable and whether Gemini is configured.
 */
export async function checkBackendHealth() {
  try {
    const response = await fetch(`${API_BASE_URL}/health`, {
      method: 'GET',
    });
    if (!response.ok) {
      return { ok: false, status: response.status, data: null };
    }
    const data = await parseJsonSafely(response);
    return { ok: true, status: response.status, data };
  } catch {
    return { ok: false, status: 0, data: null };
  }
}

/**
 * POST /upload
 * Upload a real PDF file using multipart/form-data and receive extracted text.
 */
export async function uploadLoanPdf(file) {
  const formData = new FormData();
  formData.append('file', file);

  let response;
  try {
    response = await fetch(`${API_BASE_URL}/upload`, {
      method: 'POST',
      body: formData,
    });
  } catch {
    throw networkError();
  }

  const data = await parseJsonSafely(response);

  if (!response.ok) {
    const detail =
      data?.detail ||
      `Upload failed with status ${response.status}. Please check the file and try again.`;
    throw new Error(detail);
  }

  return data;
}

/**
 * GET /document/{document_id}
 * Retrieve a previously uploaded document's metadata and extracted text.
 */
export async function getDocumentById(documentId) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}/document/${encodeURIComponent(documentId)}`, {
      method: 'GET',
    });
  } catch {
    throw networkError();
  }

  const data = await parseJsonSafely(response);

  if (!response.ok) {
    const detail =
      data?.detail || `Failed to load document (status ${response.status}).`;
    throw new Error(detail);
  }

  return data;
}

/**
 * GET /documents
 * List metadata for uploaded documents (no full sensitive text).
 */
export async function listUploadedDocuments() {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}/documents`, {
      method: 'GET',
    });
  } catch {
    throw networkError();
  }

  const data = await parseJsonSafely(response);

  if (!response.ok) {
    const detail =
      data?.detail || `Failed to list uploaded documents (status ${response.status}).`;
    throw new Error(detail);
  }

  return data?.documents || [];
}

/**
 * POST /analyze/{document_id}
 * Run real Google Gemini risk analysis on a previously uploaded document.
 */
export async function analyzeDocument(documentId) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}/analyze/${encodeURIComponent(documentId)}`, {
      method: 'POST',
    });
  } catch {
    throw networkError();
  }

  const data = await parseJsonSafely(response);

  if (!response.ok) {
    const detail =
      data?.detail || `Risk analysis failed (status ${response.status}). Please try again.`;
    throw new Error(detail);
  }

  return data;
}

/**
 * GET /analysis/{document_id}
 * Fetch a previously saved Gemini analysis for a document, or return null if none exists.
 */
export async function getSavedAnalysis(documentId) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}/analysis/${encodeURIComponent(documentId)}`, {
      method: 'GET',
    });
  } catch {
    throw networkError();
  }

  if (response.status === 404) {
    return null;
  }

  const data = await parseJsonSafely(response);

  if (!response.ok) {
    const detail =
      data?.detail || `Failed to fetch saved analysis (status ${response.status}).`;
    throw new Error(detail);
  }

  return data;
}
