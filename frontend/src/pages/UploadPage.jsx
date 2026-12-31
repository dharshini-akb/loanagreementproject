import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  UploadCloud,
  FileText,
  Trash2,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Shield,
  Loader2,
  FileSearch,
  BookOpen,
  Copy,
  Check,
  Search,
  Server,
} from 'lucide-react';
import { PageTransition, EASE_SMOOTH } from '../components/MotionPrimitives';
import { useDemoStore } from '../hooks/useDemoStore';
import { API_BASE_URL, checkBackendHealth, uploadLoanPdf } from '../services/api';
import upload3dDoc from '../assets/upload-3d-doc.jpg';

const MAX_FILE_SIZE_MB = 25;

function formatFileSize(bytes) {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function UploadPage() {
  const fileInputRef = useRef(null);
  const { setLastSelectedFile, lastUploadedDocument, setLastUploadedDocument } = useDemoStore();

  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('idle'); // idle | uploading | success | error
  const [statusMessage, setStatusMessage] = useState('');
  const [uploadResult, setUploadResult] = useState(lastUploadedDocument || null);
  const [activePageView, setActivePageView] = useState('all'); // 'all' | page_number
  const [textSearch, setTextSearch] = useState('');
  const [copied, setCopied] = useState(false);
  const [backendStatus, setBackendStatus] = useState('checking'); // checking | online | offline

  // Check FastAPI backend health on mount
  useEffect(() => {
    let active = true;
    const verifyHealth = async () => {
      const result = await checkBackendHealth();
      if (!active) return;
      setBackendStatus(result.ok ? 'online' : 'offline');
    };
    verifyHealth();
    return () => {
      active = false;
    };
  }, []);

  const validateAndSetFile = (file) => {
    setError('');
    setStatus('idle');
    setStatusMessage('');

    if (!file) return;

    const isPdf =
      file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      setError('Please upload a PDF file (.pdf). Other document formats are not supported.');
      return;
    }

    if (file.size === 0) {
      setError('The selected file is empty (0 bytes). Please choose a valid PDF document.');
      return;
    }

    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      setError(`File is too large. Please select a PDF smaller than ${MAX_FILE_SIZE_MB} MB.`);
      return;
    }

    const sizeLabel = formatFileSize(file.size);
    setSelectedFile({
      raw: file,
      name: file.name,
      size: file.size,
      sizeLabel,
    });
    setLastSelectedFile({ name: file.name, sizeLabel });
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    validateAndSetFile(file);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    validateAndSetFile(file);
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setError('');
    setStatus('idle');
    setStatusMessage('');
    setLastSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClearResult = () => {
    setUploadResult(null);
    setLastUploadedDocument(null);
    setActivePageView('all');
    setTextSearch('');
    setStatus('idle');
    setStatusMessage('');
  };

  const handleAnalyse = async () => {
    if (!selectedFile?.raw) return;

    setError('');
    setStatus('uploading');
    setStatusMessage('Uploading PDF to FastAPI backend and extracting text with PyMuPDF...');

    try {
      const result = await uploadLoanPdf(selectedFile.raw);
      setUploadResult(result);
      setLastUploadedDocument(result);
      setActivePageView('all');
      setTextSearch('');
      setStatus('success');
      setStatusMessage(result.message || 'PDF processed successfully.');
      setBackendStatus('online');
    } catch (err) {
      setStatus('error');
      setStatusMessage('');
      setError(err?.message || 'Failed to upload and process the PDF.');
      if (err?.message?.toLowerCase().includes('cannot reach the backend')) {
        setBackendStatus('offline');
      }
    }
  };

  const filteredPages = useMemo(() => {
    if (!uploadResult?.pages) return [];
    const basePages =
      activePageView === 'all'
        ? uploadResult.pages
        : uploadResult.pages.filter((p) => p.page_number === activePageView);

    const query = textSearch.trim().toLowerCase();
    if (!query) return basePages;

    return basePages.filter((p) => (p.text || '').toLowerCase().includes(query));
  }, [uploadResult, activePageView, textSearch]);

  const handleCopyText = async () => {
    if (!uploadResult) return;
    const textToCopy =
      activePageView === 'all'
        ? uploadResult.extracted_text
        : uploadResult.pages?.find((p) => p.page_number === activePageView)?.text || '';

    if (!textToCopy) return;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleRetryHealth = async () => {
    setBackendStatus('checking');
    const result = await checkBackendHealth();
    setBackendStatus(result.ok ? 'online' : 'offline');
  };

  return (
    <PageTransition className="space-y-6">
      {/* Live Backend Status Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-brand-200/80 bg-gradient-to-r from-brand-50 via-indigo-50/70 to-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-600 text-white shadow-sm">
            <Server className="h-4 w-4" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-md bg-brand-600/10 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-brand-700">
                Live Backend
              </span>
              <span className="text-xs font-semibold text-navy-900">
                FastAPI + PyMuPDF + Gemini AI
              </span>
            </div>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
              Selected PDFs are uploaded to your local FastAPI backend ({API_BASE_URL}) for
              page-by-page text extraction, ready for live Gemini AI risk analysis.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleRetryHealth}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 transition-colors ${
            backendStatus === 'online'
              ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
              : backendStatus === 'offline'
              ? 'bg-red-50 text-red-700 ring-red-200 hover:bg-red-100'
              : 'bg-slate-100 text-slate-600 ring-slate-200'
          }`}
          title="Click to re-check backend health"
        >
          <span
            className={`h-2 w-2 rounded-full ${
              backendStatus === 'online'
                ? 'bg-emerald-500'
                : backendStatus === 'offline'
                ? 'bg-red-500'
                : 'animate-pulse bg-slate-400'
            }`}
          />
          {backendStatus === 'online'
            ? 'Backend Online'
            : backendStatus === 'offline'
            ? 'Backend Offline (Retry)'
            : 'Checking API...'}
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Main upload card */}
        <div className="surface-card glow-card p-6 sm:p-8 lg:col-span-8">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-extrabold text-navy-900">
                Upload Your Loan Agreement
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Select a PDF loan contract to upload it to the backend and extract text with exact
                page numbers.
              </p>
            </div>
            <img
              src={upload3dDoc}
              alt="Floating 3D PDF upload folder illustration"
              className="animate-float-slow hidden h-20 w-20 shrink-0 object-contain mix-blend-multiply sm:block"
            />
          </div>

          {/* Drag-and-drop zone */}
          <motion.div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            animate={{
              scale: isDragging ? 1.015 : 1,
            }}
            transition={{ duration: 0.2, ease: EASE_SMOOTH }}
            className={`group relative cursor-pointer overflow-hidden rounded-3xl border-2 border-dashed p-10 text-center transition-all duration-200 sm:p-14 ${
              isDragging
                ? 'border-brand-500 bg-brand-50/80 shadow-glow'
                : selectedFile
                ? 'border-emerald-300 bg-emerald-50/30 hover:border-emerald-400'
                : 'border-slate-300 bg-slate-50/60 hover:border-brand-400 hover:bg-brand-50/30'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileChange}
              className="hidden"
              aria-label="Select loan agreement PDF"
            />

            <motion.div
              animate={{ y: isDragging ? -6 : [0, -5, 0] }}
              transition={
                isDragging
                  ? { duration: 0.2 }
                  : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
              }
              className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl shadow-md transition-colors ${
                isDragging
                  ? 'bg-brand-600 text-white'
                  : selectedFile
                  ? 'bg-emerald-500 text-white'
                  : 'bg-navy-900 text-violet-300 group-hover:bg-brand-600 group-hover:text-white'
              }`}
            >
              {selectedFile ? (
                <CheckCircle2 className="h-8 w-8" />
              ) : (
                <UploadCloud className="h-8 w-8" />
              )}
            </motion.div>

            <h3 className="mt-5 text-base font-bold text-navy-900 sm:text-lg">
              {isDragging
                ? 'Drop your PDF file right here'
                : selectedFile
                ? 'PDF Ready — Click to replace file'
                : 'Drag and drop your PDF agreement here'}
            </h3>
            <p className="mt-1.5 text-sm text-slate-500">
              or click anywhere inside this area to browse from your computer
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                className="btn-secondary"
              >
                <FileText className="h-4 w-4 text-brand-600" />
                {selectedFile ? 'Choose Another PDF' : 'Select PDF File'}
              </button>
            </div>

            <p className="mt-4 text-xs font-medium text-slate-400">
              Supported format: PDF only • Maximum size: {MAX_FILE_SIZE_MB} MB
            </p>
          </motion.div>

          {/* Validation / API error alert */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Selected file preview card */}
          <AnimatePresence>
            {selectedFile && (
              <motion.div
                initial={{ opacity: 0, y: 12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                transition={{ duration: 0.3, ease: EASE_SMOOTH }}
                className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-soft"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-center gap-3.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                      <FileText className="h-6 w-6" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-navy-900">
                        {selectedFile.name}
                      </p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span>{selectedFile.sizeLabel}</span>
                        <span>•</span>
                        <span className="font-semibold text-emerald-600">Valid PDF format</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={handleRemoveFile}
                      disabled={status === 'uploading'}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove File
                    </button>
                  </div>
                </div>

                {/* Live upload & extraction indicator */}
                {status === 'uploading' && (
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs font-medium text-brand-700">
                      <span className="inline-flex items-center gap-2">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        {statusMessage}
                      </span>
                      <span>Processing</span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-brand-100">
                      <motion.div
                        initial={{ x: '-100%' }}
                        animate={{ x: '100%' }}
                        transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
                        className="h-full w-1/2 rounded-full bg-brand-gradient"
                      />
                    </div>
                  </div>
                )}

                {/* Real success banner */}
                {status === 'success' && uploadResult && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`mt-4 flex flex-col gap-2 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
                      uploadResult.ocr_required
                        ? 'border-amber-200 bg-amber-50/80'
                        : 'border-emerald-200 bg-emerald-50/70'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      {uploadResult.ocr_required ? (
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                      ) : (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      )}
                      <div>
                        <p
                          className={`text-xs font-bold ${
                            uploadResult.ocr_required ? 'text-amber-900' : 'text-emerald-900'
                          }`}
                        >
                          {uploadResult.ocr_required
                            ? 'Uploaded — No Extractable Text Found'
                            : 'Upload & Text Extraction Complete'}
                        </p>
                        <p
                          className={`mt-0.5 text-xs ${
                            uploadResult.ocr_required ? 'text-amber-800' : 'text-emerald-800'
                          }`}
                        >
                          {statusMessage}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Primary Analyse button */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-6">
            <p className="text-xs text-slate-500">
              Files are saved privately on your local backend inside{' '}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-navy-800">
                backend/app/uploads/
              </code>
            </p>
            <button
              type="button"
              onClick={handleAnalyse}
              disabled={!selectedFile || status === 'uploading'}
              className="btn-primary px-6 py-3"
            >
              {status === 'uploading' ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Uploading & Extracting...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Analyse Agreement
                </>
              )}
            </button>
          </div>
        </div>

        {/* Helpful side guidance column */}
        <div className="space-y-5 lg:col-span-4">
          <div className="surface-card p-6">
            <h3 className="text-sm font-bold text-navy-900">Document Processing Pipeline</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              When you click Analyse Agreement, the backend executes:
            </p>
            <ul className="mt-4 space-y-3 text-sm text-slate-700">
              {[
                'PDF extension, MIME type & header validation',
                '25 MB size limit and empty-file protection',
                'Unique UUID assignment & private local storage',
                'PyMuPDF text extraction keeping page numbers',
                'Clear notice for scanned / image-only PDFs',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                  <span className="text-xs leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl bg-navy-gradient p-6 text-white shadow-card">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-violet-300">
              <Shield className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-sm font-bold">Private Local Storage</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              Uploaded PDFs are never exposed as public static files. Extracted text is returned
              only through authenticated-style UUID lookup endpoints.
            </p>
            <Link
              to="/analysis"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-violet-200 hover:text-white"
            >
              <FileSearch className="h-3.5 w-3.5" />
              Open Risk Analysis
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* REAL EXTRACTED DOCUMENT TEXT PANEL */}
      <AnimatePresence>
        {uploadResult && (
          <motion.section
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.35, ease: EASE_SMOOTH }}
            className="surface-card overflow-hidden"
          >
            {/* Header with real metadata */}
            <div className="flex flex-col gap-4 border-b border-slate-100 bg-slate-50/70 px-6 py-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                    <CheckCircle2 className="h-3 w-3" />
                    Real Extracted Data
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-navy-50 px-2 py-0.5 text-[11px] font-bold text-navy-700">
                    <BookOpen className="h-3 w-3" />
                    {uploadResult.page_count}{' '}
                    {uploadResult.page_count === 1 ? 'Page' : 'Pages'}
                  </span>
                  <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200">
                    {formatFileSize(uploadResult.size_bytes)}
                  </span>
                </div>
                <h3 className="mt-2 truncate text-lg font-extrabold text-navy-900">
                  {uploadResult.filename}
                </h3>
                <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                  Document ID: {uploadResult.document_id}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {uploadResult.has_extractable_text && (
                  <Link
                    to={`/analysis?documentId=${encodeURIComponent(uploadResult.document_id)}&autoAnalyze=true`}
                    className="btn-primary px-3.5 py-2 text-xs"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Run AI Risk Analysis
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
                {uploadResult.has_extractable_text && (
                  <button
                    type="button"
                    onClick={handleCopyText}
                    className="btn-secondary px-3.5 py-2 text-xs"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy Text
                      </>
                    )}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleClearResult}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100"
                >
                  Clear Output
                </button>
              </div>
            </div>

            {/* Scanned / Empty PDF Notice OR Extracted Text Viewer */}
            {uploadResult.ocr_required || !uploadResult.has_extractable_text ? (
              <div className="p-6 sm:p-8">
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-amber-300 bg-amber-50/70 px-6 py-10 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
                    <AlertTriangle className="h-6 w-6" />
                  </div>
                  <h4 className="mt-4 text-base font-bold text-amber-950">
                    No Extractable Text Found
                  </h4>
                  <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-amber-900/90">
                    {uploadResult.message}
                  </p>
                  <p className="mt-2 text-xs text-amber-800/80">
                    Document saved safely with {uploadResult.page_count}{' '}
                    {uploadResult.page_count === 1 ? 'page' : 'pages'} (ID:{' '}
                    <code className="font-mono">{uploadResult.document_id}</code>).
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-6">
                {/* Page Filter Pills & Search */}
                <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setActivePageView('all')}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                        activePageView === 'all'
                          ? 'bg-navy-900 text-white shadow-sm'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-navy-900'
                      }`}
                    >
                      All Pages ({uploadResult.page_count})
                    </button>
                    {uploadResult.pages?.map((page) => (
                      <button
                        type="button"
                        key={page.page_number}
                        onClick={() => setActivePageView(page.page_number)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                          activePageView === page.page_number
                            ? 'bg-brand-600 text-white shadow-sm'
                            : 'bg-slate-100 text-slate-600 hover:bg-brand-50 hover:text-brand-700'
                        }`}
                      >
                        Page {page.page_number}
                      </button>
                    ))}
                  </div>

                  <div className="relative w-full lg:w-72">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={textSearch}
                      onChange={(e) => setTextSearch(e.target.value)}
                      placeholder="Filter extracted text..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-navy-900 placeholder:text-slate-400 focus:border-brand-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-100"
                    />
                  </div>
                </div>

                {/* Page-by-page extracted text cards */}
                <div className="max-h-[520px] space-y-4 overflow-y-auto pr-1">
                  {filteredPages.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">
                      No pages match your search keyword “{textSearch}”.
                    </div>
                  ) : (
                    filteredPages.map((page) => (
                      <div
                        key={page.page_number}
                        className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4"
                      >
                        <div className="mb-2.5 flex items-center justify-between border-b border-slate-200/70 pb-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-navy-800">
                            <BookOpen className="h-3.5 w-3.5 text-brand-600" />
                            Page {page.page_number}
                          </span>
                          <span className="text-[11px] font-medium text-slate-400">
                            {page.char_count.toLocaleString()} characters
                          </span>
                        </div>
                        {page.text ? (
                          <pre className="whitespace-pre-wrap break-words font-sans text-sm leading-relaxed text-navy-900">
                            {page.text}
                          </pre>
                        ) : (
                          <p className="text-xs italic text-slate-400">
                            [No extractable text found on this page]
                          </p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </motion.section>
        )}
      </AnimatePresence>
    </PageTransition>
  );
}
