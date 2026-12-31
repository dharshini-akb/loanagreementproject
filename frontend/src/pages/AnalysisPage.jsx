import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  CheckCircle2,
  FileText,
  BookOpen,
  SlidersHorizontal,
  Sparkles,
  Expand,
  RotateCcw,
  Loader2,
  UploadCloud,
  HelpCircle,
  Building2,
  Eye,
  Server,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  ListChecks,
} from 'lucide-react';
import { PageTransition, EASE_SMOOTH } from '../components/MotionPrimitives';
import DemoBanner from '../components/DemoBanner';
import RiskBadge from '../components/RiskBadge';
import Modal from '../components/Modal';
import EmptyState from '../components/EmptyState';
import SimpleLoanView from '../components/SimpleLoanView';
import SimplifiedSummaryCard from '../components/SimplifiedSummaryCard';
import { CircularAIProgress } from '../components/VisualIllustrations';
import { DEMO_RISK_CLAUSES } from '../services/demoData';
import { buildSimpleViewData, buildSimplifiedSummary, shortenText } from '../utils/plainSummary';
import {
  analyzeDocument,
  checkBackendHealth,
  getSavedAnalysis,
  listUploadedDocuments,
} from '../services/api';
import { useDemoStore } from '../hooks/useDemoStore';

const RISK_FILTERS = ['All', 'High', 'Medium', 'Low'];

const LOAN_DETAIL_LABELS = [
  { key: 'lender_name', label: 'Bank / Lender Name' },
  { key: 'loan_amount', label: 'Loan Amount' },
  { key: 'interest_rate', label: 'Interest Rate' },
  { key: 'repayment_conditions', label: 'Repayment Conditions' },
  { key: 'emi_details', label: 'EMI Details' },
  { key: 'late_payment_penalties', label: 'Late Payment Penalties' },
  { key: 'processing_fees', label: 'Processing Fees' },
  { key: 'hidden_or_additional_charges', label: 'Hidden / Additional Charges' },
  { key: 'foreclosure_and_prepayment_conditions', label: 'Foreclosure & Prepayment' },
  { key: 'default_conditions', label: 'Default Conditions' },
  { key: 'bank_rights_and_borrower_obligations', label: 'Bank Rights & Borrower Obligations' },
];

function normalizeRiskLevel(level) {
  const upper = String(level || '').toUpperCase();
  if (upper.includes('HIGH')) return 'High';
  if (upper.includes('MEDIUM') || upper.includes('MODERATE')) return 'Medium';
  return 'Low';
}

function isNotSpecified(value) {
  if (!value) return true;
  return String(value).trim().toLowerCase().startsWith('not specified');
}

function formatAnalyzedAt(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function mapDemoClauseToUi(clause) {
  return {
    id: clause.id,
    title: clause.title,
    category: clause.category,
    riskLevel: clause.riskLevel,
    pageNumber: clause.pageNumber,
    documentName: clause.documentName,
    originalText: clause.originalText,
    riskReason: 'Example UI preview reason (not generated from a real PDF).',
    simpleExplanation: clause.simpleExplanation,
    possibleImpact: 'Example impact placeholder shown only in Demo UI mode.',
    suggestedQuestion: clause.whatToCheck,
  };
}

function mapRealClauseToUi(clause, idx, filename) {
  return {
    id: `real-clause-${clause.page_number}-${idx}`,
    title: clause.clause_category || 'Identified Clause',
    category: clause.clause_category || 'General Terms',
    riskLevel: normalizeRiskLevel(clause.risk_level),
    pageNumber: clause.page_number,
    documentName: filename,
    originalText: clause.original_clause_text,
    riskReason: clause.risk_reason,
    simpleExplanation: clause.simple_english_explanation,
    possibleImpact: clause.possible_impact,
    suggestedQuestion: clause.suggested_question,
  };
}

export default function AnalysisPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { lastUploadedDocument, lastAnalysis, setLastAnalysis } = useDemoStore();

  const urlDocId = searchParams.get('documentId');
  const autoAnalyze = searchParams.get('autoAnalyze') === 'true';

  const [mode, setMode] = useState('real'); // 'real' | 'demo'
  const [documents, setDocuments] = useState([]);
  const [selectedDocId, setSelectedDocId] = useState(
    urlDocId || lastAnalysis?.document_id || lastUploadedDocument?.document_id || ''
  );
  const [realAnalysis, setRealAnalysis] = useState(
    lastAnalysis && (!urlDocId || lastAnalysis.document_id === urlDocId) ? lastAnalysis : null
  );
  const [isLoadingDocs, setIsLoadingDocs] = useState(true);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isLoadingSaved, setIsLoadingSaved] = useState(false);
  const [error, setError] = useState('');
  const [backendHealth, setBackendHealth] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [selectedClause, setSelectedClause] = useState(null);
  const [viewLevel, setViewLevel] = useState('simple'); // 'simple' | 'detailed'
  const [isLoanDetailsOpen, setIsLoanDetailsOpen] = useState(false);
  const [isMissingDetailsOpen, setIsMissingDetailsOpen] = useState(false);
  const [expandedClauseIds, setExpandedClauseIds] = useState(() => new Set());

  const autoTriggeredRef = useRef('');
  const justAnalyzedDocIdRef = useRef('');
  const detailedSectionRef = useRef(null);
  const clausesSectionRef = useRef(null);

  const runAnalysis = useCallback(
    async (docId) => {
      if (!docId) return;
      setMode('real');
      setError('');
      setSelectedClause(null);
      setIsAnalyzing(true);
      try {
        const result = await analyzeDocument(docId);
        justAnalyzedDocIdRef.current = docId;
        setRealAnalysis(result);
        setLastAnalysis(result);
        setRiskFilter('All');
        setCategoryFilter('All');
        setSearchQuery('');
        setDocuments((prev) =>
          prev.map((d) => (d.document_id === docId ? { ...d, has_analysis: true } : d))
        );
      } catch (err) {
        setError(err?.message || 'Failed to analyse document with Gemini.');
      } finally {
        setIsAnalyzing(false);
      }
    },
    [setLastAnalysis]
  );

  // Load backend health + list of uploaded documents
  useEffect(() => {
    let active = true;
    const init = async () => {
      setIsLoadingDocs(true);
      const [healthRes] = await Promise.all([checkBackendHealth()]);
      if (!active) return;
      setBackendHealth(healthRes.ok ? healthRes.data : null);

      try {
        const docs = await listUploadedDocuments();
        if (!active) return;
        setDocuments(docs);

        const initialDocId =
          urlDocId ||
          lastUploadedDocument?.document_id ||
          lastAnalysis?.document_id ||
          docs.find((d) => d.has_extractable_text)?.document_id ||
          '';

        if (initialDocId) {
          setSelectedDocId(initialDocId);
        }
      } catch {
        // Keep UI usable even if backend is offline
      } finally {
        if (active) setIsLoadingDocs(false);
      }
    };
    init();
    return () => {
      active = false;
    };
  }, [urlDocId, lastUploadedDocument?.document_id, lastAnalysis?.document_id]);

  // Fetch saved analysis when selectedDocId changes (or auto-trigger when coming from Upload)
  useEffect(() => {
    if (mode !== 'real' || !selectedDocId) return;

    if (autoAnalyze && autoTriggeredRef.current !== selectedDocId) {
      autoTriggeredRef.current = selectedDocId;
      // Strip autoAnalyze from URL so refreshing does not re-bill API calls accidentally
      setSearchParams({ documentId: selectedDocId }, { replace: true });
      runAnalysis(selectedDocId);
      return;
    }

    if (justAnalyzedDocIdRef.current === selectedDocId && realAnalysis?.document_id === selectedDocId) {
      justAnalyzedDocIdRef.current = '';
      return;
    }

    let active = true;
    const loadSaved = async () => {
      setIsLoadingSaved(true);
      setError('');
      try {
        const saved = await getSavedAnalysis(selectedDocId);
        if (!active) return;
        setRealAnalysis(saved);
        setLastAnalysis(saved || null);
      } catch (err) {
        if (!active) return;
        setRealAnalysis(null);
        setError(err?.message || 'Unable to load saved analysis.');
      } finally {
        if (active) setIsLoadingSaved(false);
      }
    };
    loadSaved();
    return () => {
      active = false;
    };
  }, [mode, selectedDocId, autoAnalyze, runAnalysis, setLastAnalysis, setSearchParams]);

  const activeDocSummary = useMemo(
    () => documents.find((d) => d.document_id === selectedDocId) || null,
    [documents, selectedDocId]
  );

  // Determine clauses shown (NEVER mixes demo data into real workflow)
  const uiClauses = useMemo(() => {
    if (mode === 'demo') {
      return DEMO_RISK_CLAUSES.map(mapDemoClauseToUi);
    }
    if (!realAnalysis?.clauses) return [];
    return realAnalysis.clauses.map((c, idx) => mapRealClauseToUi(c, idx, realAnalysis.filename));
  }, [mode, realAnalysis]);

  // Always derive High / Medium / Low counts directly from the displayed clauses array
  // so total, breakdown cards, and rendered clause cards can never drift out of sync.
  const counts = useMemo(() => {
    return uiClauses.reduce(
      (acc, clause) => {
        acc[clause.riskLevel] = (acc[clause.riskLevel] || 0) + 1;
        return acc;
      },
      { High: 0, Medium: 0, Low: 0 }
    );
  }, [uiClauses]);

  const totalClauses = uiClauses.length;
  const formattedAnalyzedAt = useMemo(
    () => (mode === 'real' && realAnalysis?.analyzed_at ? formatAnalyzedAt(realAnalysis.analyzed_at) : ''),
    [mode, realAnalysis?.analyzed_at]
  );

  const simplified = useMemo(
    () =>
      buildSimplifiedSummary({
        analysis: mode === 'real' ? realAnalysis : null,
        clauses: uiClauses,
        counts,
        mode,
      }),
    [mode, realAnalysis, uiClauses, counts]
  );

  const overallLevelUi =
    mode === 'real' && realAnalysis
      ? normalizeRiskLevel(realAnalysis.overall_risk_level)
      : 'Medium';

  const simpleData = useMemo(
    () =>
      buildSimpleViewData({
        analysis: mode === 'real' ? realAnalysis : null,
        simplified,
        counts,
        totalClauses,
        overallLevelUi,
        mode,
      }),
    [mode, realAnalysis, simplified, counts, totalClauses, overallLevelUi]
  );

  const loanDetailsFoundCount = useMemo(() => {
    if (mode !== 'real' || !realAnalysis?.loan_details) return 0;
    return LOAN_DETAIL_LABELS.filter(
      ({ key }) => !isNotSpecified(realAnalysis.loan_details[key]?.value)
    ).length;
  }, [mode, realAnalysis]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(uiClauses.map((c) => c.category)));
    return ['All', ...unique];
  }, [uiClauses]);

  const filteredClauses = useMemo(() => {
    return uiClauses.filter((clause) => {
      const matchesRisk = riskFilter === 'All' || clause.riskLevel === riskFilter;
      const matchesCategory = categoryFilter === 'All' || clause.category === categoryFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        clause.title.toLowerCase().includes(q) ||
        clause.originalText.toLowerCase().includes(q) ||
        clause.simpleExplanation.toLowerCase().includes(q) ||
        (clause.riskReason || '').toLowerCase().includes(q) ||
        (clause.documentName || '').toLowerCase().includes(q) ||
        `page ${clause.pageNumber}`.includes(q);
      return matchesRisk && matchesCategory && matchesQuery;
    });
  }, [uiClauses, searchQuery, riskFilter, categoryFilter]);

  const resetFilters = () => {
    setSearchQuery('');
    setRiskFilter('All');
    setCategoryFilter('All');
  };

  const handleSelectRiskFilterFromSummary = (level) => {
    setRiskFilter(level);
    detailedSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleOpenDetailed = (targetRisk = 'All', targetSection = 'top') => {
    setRiskFilter(targetRisk);
    setViewLevel('detailed');
    if (targetSection === 'loan-details') {
      setIsLoanDetailsOpen(true);
      setTimeout(() => {
        detailedSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    } else if (targetSection === 'clauses') {
      setTimeout(() => {
        clausesSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    }
  };

  const toggleClauseExpanded = (clauseId) => {
    setExpandedClauseIds((prev) => {
      const next = new Set(prev);
      if (next.has(clauseId)) {
        next.delete(clauseId);
      } else {
        next.add(clauseId);
      }
      return next;
    });
  };

  const allFilteredExpanded =
    filteredClauses.length > 0 && filteredClauses.every((c) => expandedClauseIds.has(c.id));

  const toggleExpandAllFiltered = () => {
    setExpandedClauseIds((prev) => {
      const next = new Set(prev);
      if (allFilteredExpanded) {
        filteredClauses.forEach((c) => next.delete(c.id));
      } else {
        filteredClauses.forEach((c) => next.add(c.id));
      }
      return next;
    });
  };

  const hasContentToShow = mode === 'demo' || Boolean(realAnalysis);

  const handleSelectDoc = (docId) => {
    justAnalyzedDocIdRef.current = '';
    setSelectedDocId(docId);
    setSelectedClause(null);
    setRealAnalysis(null);
    setExpandedClauseIds(new Set());
    setIsLoanDetailsOpen(false);
    setIsMissingDetailsOpen(false);
    setError('');
    resetFilters();
    if (docId) {
      setSearchParams({ documentId: docId }, { replace: true });
    }
  };

  return (
    <PageTransition className="space-y-6">
      {/* Mode Switcher & Uploaded Document Selector Bar */}
      <div className="surface-card flex flex-col gap-4 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
            <button
              type="button"
              onClick={() => {
                setMode('real');
                resetFilters();
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all ${
                mode === 'real'
                  ? 'bg-navy-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Uploaded Document (Gemini AI)
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('demo');
                setError('');
                resetFilters();
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all ${
                mode === 'demo'
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              Demo Example UI
            </button>
          </div>

          {backendHealth && mode === 'real' && (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold ring-1 ${
                backendHealth.gemini_configured
                  ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                  : 'bg-amber-50 text-amber-800 ring-amber-200'
              }`}
            >
              <Server className="h-3 w-3" />
              {backendHealth.gemini_configured
                ? `Gemini Ready (${backendHealth.gemini_model})`
                : 'GEMINI_API_KEY not set in backend/.env'}
            </span>
          )}
        </div>

        {mode === 'real' && (
          <div className="flex flex-wrap items-center gap-2.5">
            {documents.length > 0 && (
              <select
                value={selectedDocId}
                onChange={(e) => handleSelectDoc(e.target.value)}
                className="max-w-xs rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-navy-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
                aria-label="Select uploaded loan agreement"
              >
                {documents.map((doc) => (
                  <option key={doc.document_id} value={doc.document_id}>
                    {doc.filename} ({doc.page_count}p){doc.has_analysis ? ' ✓' : ''}
                  </option>
                ))}
              </select>
            )}

            <button
              type="button"
              onClick={() => runAnalysis(selectedDocId)}
              disabled={!selectedDocId || isAnalyzing}
              className="btn-primary px-4 py-2 text-xs"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Analysing...
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  {realAnalysis ? 'Re-analyse with Gemini' : 'Analyse Agreement'}
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Explicit Demo Banner ONLY in Demo Mode */}
      {mode === 'demo' && (
        <DemoBanner message="DEMO EXAMPLE ONLY: The risk summary and clauses below are fictional sample data for preview purposes. Switch to 'Uploaded Document (Gemini AI)' to view real Gemini analysis of your PDFs." />
      )}

      {/* Error Alert */}
      <AnimatePresence>
        {error && mode === 'real' && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
              <div>
                <p className="font-bold">Analysis could not be completed</p>
                <p className="mt-0.5 text-xs leading-relaxed text-red-700">{error}</p>
              </div>
            </div>
            {selectedDocId && (
              <button
                type="button"
                onClick={() => runAnalysis(selectedDocId)}
                disabled={isAnalyzing}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-red-300 bg-white px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Retry Analysis
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Loading State while Gemini analyses */}
      {mode === 'real' && isAnalyzing && (
        <div className="surface-card glow-card flex flex-col items-center justify-center px-6 py-16 text-center">
          <CircularAIProgress />
          <h3 className="mt-6 text-lg font-extrabold text-navy-900">
            Analysing Your Loan Agreement with Gemini AI...
          </h3>
          <p className="mt-2 max-w-lg text-sm leading-relaxed text-slate-500">
            Inspecting every page in manageable sections while preserving exact page numbers and
            original quotes. Longer PDFs may take 15–45 seconds.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-[11px] font-semibold text-brand-700">
            <span className="rounded-full bg-brand-50 px-3 py-1 ring-1 ring-brand-200">
              Reading pages
            </span>
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-indigo-700 ring-1 ring-indigo-200">
              Detecting risks
            </span>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-700 ring-1 ring-emerald-200">
              Simplifying terms
            </span>
          </div>
        </div>
      )}

      {/* Empty States for Real Workflow (never shows fake hardcoded clauses!) */}
      {mode === 'real' && !isAnalyzing && !isLoadingSaved && !realAnalysis && (
        <>
          {isLoadingDocs ? (
            <div className="surface-card flex items-center justify-center gap-3 p-12 text-sm text-slate-500">
              <Loader2 className="h-5 w-5 animate-spin text-brand-600" />
              Loading uploaded documents...
            </div>
          ) : documents.length === 0 ? (
            <EmptyState
              icon={UploadCloud}
              title="No uploaded loan agreements yet"
              description="Upload a real PDF agreement first so Gemini can extract and classify its clauses with exact page references."
              action={
                <Link to="/upload" className="btn-primary">
                  <UploadCloud className="h-4 w-4" />
                  Go to Upload Page
                </Link>
              }
            />
          ) : (
            <EmptyState
              icon={Sparkles}
              title="Ready to analyse your uploaded agreement"
              description={`Selected file: ${activeDocSummary?.filename || 'PDF Document'} (${
                activeDocSummary?.page_count || '?'
              } pages). Click below to send the extracted text to Gemini for real clause risk analysis.`}
              action={
                <button
                  type="button"
                  onClick={() => runAnalysis(selectedDocId)}
                  disabled={!selectedDocId}
                  className="btn-primary"
                >
                  <Sparkles className="h-4 w-4" />
                  Analyse Agreement with Gemini
                </button>
              }
            />
          )}
        </>
      )}

      {/* MAIN ANALYSIS CONTENT (Real OR explicitly toggled Demo UI) */}
      {!isAnalyzing && hasContentToShow && (
        <>
          {/* Two-Level View Switcher: Simple View vs Detailed View */}
          <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-sm sm:flex-row">
            <div className="text-center sm:text-left">
              <p className="text-xs font-bold text-navy-900">
                {viewLevel === 'simple'
                  ? 'Simple View — easy overview for everyday borrowers'
                  : 'Detailed View — complete Gemini risk clauses, quotes & page references'}
              </p>
            </div>
            <div
              className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1"
              role="tablist"
              aria-label="Analysis view level"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewLevel === 'simple'}
                onClick={() => setViewLevel('simple')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  viewLevel === 'simple'
                    ? 'bg-navy-900 text-white shadow-sm'
                    : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Simple View
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewLevel === 'detailed'}
                onClick={() => setViewLevel('detailed')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  viewLevel === 'detailed'
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                <ListChecks className="h-3.5 w-3.5" />
                Detailed View ({totalClauses})
              </button>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {viewLevel === 'simple' ? (
              <SimpleLoanView
                key={`simple-${mode}-${realAnalysis?.document_id || 'demo'}`}
                mode={mode}
                analysis={realAnalysis}
                simpleData={simpleData}
                overallLevelUi={overallLevelUi}
                totalClauses={totalClauses}
                counts={counts}
                onOpenDetailed={handleOpenDetailed}
              />
            ) : (
              <motion.div
                key={`detailed-${mode}-${realAnalysis?.document_id || 'demo'}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: EASE_SMOOTH }}
                className="space-y-6"
              >
                {/* A–E: Compact 30-second plain-English summary */}
                <SimplifiedSummaryCard
                  mode={mode}
                  realAnalysis={realAnalysis}
                  simplified={simplified}
                  overallLevelUi={overallLevelUi}
                  totalClauses={totalClauses}
                  counts={counts}
                  riskFilter={riskFilter}
                  formattedAnalyzedAt={formattedAnalyzedAt}
                  onSelectRiskFilter={handleSelectRiskFilterFromSummary}
                  onInspectClause={(clause) => setSelectedClause(clause)}
                />

                {/* F. DETAILED RISK ANALYSIS */}
                <div ref={detailedSectionRef} className="space-y-4 scroll-mt-20 pt-2">
            <div className="flex flex-col gap-1 border-b border-slate-200/80 pb-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-lg font-extrabold text-navy-900">Detailed Risk Analysis</h2>
                <p className="text-xs text-slate-500">
                  {mode === 'real' && realAnalysis
                    ? 'Expand extracted loan details, missing terms, or individual agreement clauses below.'
                    : `Showing ${uiClauses.length} fictional example clauses for layout preview only.`}
                </p>
              </div>
              {mode === 'real' && realAnalysis?.disclaimer && (
                <p className="max-w-md text-[11px] leading-snug text-slate-400 sm:text-right">
                  {realAnalysis.disclaimer}
                </p>
              )}
            </div>

            {/* Collapsible Extracted Loan Details Grid (REAL GEMINI MODE) */}
            {mode === 'real' && realAnalysis?.loan_details && (
              <section className="surface-card overflow-hidden">
                <button
                  type="button"
                  onClick={() => setIsLoanDetailsOpen((prev) => !prev)}
                  className="flex w-full items-center justify-between gap-4 bg-slate-50/70 px-5 py-4 text-left transition-colors hover:bg-slate-100/70 sm:px-6"
                  aria-expanded={isLoanDetailsOpen}
                >
                  <div className="flex items-center gap-2.5">
                    <Building2 className="h-5 w-5 shrink-0 text-brand-600" />
                    <div>
                      <h3 className="text-sm font-bold text-navy-900 sm:text-base">
                        Extracted Loan Details
                      </h3>
                      <p className="text-xs text-slate-500">
                        {loanDetailsFoundCount} of {LOAN_DETAIL_LABELS.length} terms found in the
                        PDF • missing items labelled &ldquo;Not specified in the agreement&rdquo;
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-navy-800">
                    {isLoanDetailsOpen ? (
                      <>
                        Hide <ChevronUp className="h-3.5 w-3.5" />
                      </>
                    ) : (
                      <>
                        Expand <ChevronDown className="h-3.5 w-3.5" />
                      </>
                    )}
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {isLoanDetailsOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.25, ease: EASE_SMOOTH }}
                      className="overflow-hidden border-t border-slate-100"
                    >
                      {realAnalysis.overall_risk_summary && (
                        <div className="border-b border-slate-100 bg-white px-5 py-3.5 text-xs leading-relaxed text-slate-600 sm:px-6">
                          <span className="font-bold uppercase tracking-wider text-navy-800">
                            Full AI Document Summary:{' '}
                          </span>
                          {realAnalysis.overall_risk_summary}
                        </div>
                      )}
                      <div className="grid gap-3 p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-3">
                        {LOAN_DETAIL_LABELS.map(({ key, label }) => {
                          const detail = realAnalysis.loan_details[key];
                          const value = detail?.value || 'Not specified in the agreement';
                          const missing = isNotSpecified(value);
                          return (
                            <div
                              key={key}
                              className={`rounded-2xl border p-4 ${
                                missing
                                  ? 'border-amber-200/80 bg-amber-50/40'
                                  : 'border-slate-200/80 bg-slate-50/60'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                  {label}
                                </p>
                                {detail?.page_number && (
                                  <span className="inline-flex items-center gap-1 rounded bg-navy-50 px-1.5 py-0.5 text-[10px] font-bold text-navy-700">
                                    <BookOpen className="h-2.5 w-2.5" />p.{detail.page_number}
                                  </span>
                                )}
                              </div>
                              <p
                                className={`mt-2 text-sm leading-relaxed ${
                                  missing
                                    ? 'font-medium italic text-amber-800'
                                    : 'font-semibold text-navy-900'
                                }`}
                              >
                                {value}
                              </p>
                              {detail?.evidence_quote && !missing && (
                                <p className="mt-2 line-clamp-3 border-t border-slate-200/70 pt-2 text-[11px] italic text-slate-500">
                                  “{detail.evidence_quote}”
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </section>
            )}

            {/* Collapsible Missing or Unclear Information Details (REAL GEMINI MODE) */}
            {mode === 'real' && realAnalysis?.missing_or_unclear?.length > 0 && (
              <section className="surface-card overflow-hidden border-amber-200/80">
                <button
                  type="button"
                  onClick={() => setIsMissingDetailsOpen((prev) => !prev)}
                  className="flex w-full items-center justify-between gap-4 bg-amber-50/60 px-5 py-4 text-left transition-colors hover:bg-amber-50 sm:px-6"
                  aria-expanded={isMissingDetailsOpen}
                >
                  <div className="flex items-center gap-2.5">
                    <HelpCircle className="h-5 w-5 shrink-0 text-amber-600" />
                    <div>
                      <h3 className="text-sm font-bold text-amber-950 sm:text-base">
                        Missing or Unclear Information Details ({realAnalysis.missing_or_unclear.length})
                      </h3>
                      <p className="text-xs text-amber-800/80">
                        Why each blank or unclear term matters and what to ask the lender.
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-amber-200 bg-white px-2.5 py-1 text-xs font-semibold text-amber-900">
                    {isMissingDetailsOpen ? (
                      <>
                        Hide <ChevronUp className="h-3.5 w-3.5" />
                      </>
                    ) : (
                      <>
                        Expand <ChevronDown className="h-3.5 w-3.5" />
                      </>
                    )}
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {isMissingDetailsOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.25, ease: EASE_SMOOTH }}
                      className="overflow-hidden border-t border-amber-100"
                    >
                      <div className="grid gap-3 p-5 md:grid-cols-2 sm:p-6">
                        {realAnalysis.missing_or_unclear.map((item, idx) => (
                          <div
                            key={`${item.item}-${idx}`}
                            className="rounded-2xl border border-amber-200/70 bg-white p-4 shadow-sm"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <h4 className="text-sm font-bold text-navy-900">{item.item}</h4>
                              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">
                                {item.status}
                              </span>
                            </div>
                            <p className="mt-2 text-xs leading-relaxed text-slate-600">
                              {item.why_it_matters}
                            </p>
                            <p className="mt-2.5 rounded-xl bg-slate-50 px-3 py-2 text-xs text-navy-800">
                              <span className="font-bold text-brand-700">Ask the lender: </span>
                              {item.suggested_question}
                            </p>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </section>
            )}

            {/* G. ORIGINAL AGREEMENT CLAUSES */}
            <div ref={clausesSectionRef} className="space-y-3 scroll-mt-20 pt-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-extrabold text-navy-900">
                    Original Agreement Clauses
                  </h3>
                  <p className="text-xs text-slate-500">
                    Click any clause to expand the verbatim agreement quote, risk reason, impact, and
                    question to ask.
                  </p>
                </div>
              </div>

              {/* Search & Filter Toolbar */}
              <div className="surface-card flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search clause category, quote, risk reason, or page number..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-4 text-sm text-navy-900 placeholder:text-slate-400 focus:border-brand-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-100"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1">
                    {RISK_FILTERS.map((level) => (
                      <button
                        type="button"
                        key={level}
                        onClick={() => setRiskFilter(level)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                          riskFilter === level
                            ? 'bg-navy-900 text-white shadow-sm'
                            : 'text-slate-600 hover:text-navy-900'
                        }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>

                  <div className="relative inline-flex items-center">
                    <SlidersHorizontal className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-slate-400" />
                    <select
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                      className="rounded-xl border border-slate-200 bg-white py-2 pl-8 pr-8 text-xs font-semibold text-navy-800 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
                      aria-label="Filter by clause category"
                    >
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat === 'All' ? 'All Categories' : cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  {(searchQuery || riskFilter !== 'All' || categoryFilter !== 'All') && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <p>
                  Showing <strong className="text-navy-900">{filteredClauses.length}</strong> of{' '}
                  {uiClauses.length} {mode === 'demo' ? 'example' : 'identified'} clauses
                </p>
                {filteredClauses.length > 0 && (
                  <button
                    type="button"
                    onClick={toggleExpandAllFiltered}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-navy-800 transition-colors hover:bg-slate-50"
                  >
                    {allFilteredExpanded ? (
                      <>
                        Collapse All <ChevronUp className="h-3.5 w-3.5" />
                      </>
                    ) : (
                      <>
                        Expand All <ChevronDown className="h-3.5 w-3.5" />
                      </>
                    )}
                  </button>
                )}
              </div>

              {/* Clause Accordion Cards */}
              {filteredClauses.length === 0 ? (
                <EmptyState
                  icon={Search}
                  title="No matching clauses found"
                  description="Try clearing your search keyword or switching the risk level filter back to All."
                  action={
                    <button type="button" onClick={resetFilters} className="btn-secondary">
                      Reset Filters
                    </button>
                  }
                />
              ) : (
                <div className="space-y-3">
                  {filteredClauses.map((clause, index) => {
                    const isExpanded = expandedClauseIds.has(clause.id);
                    return (
                      <motion.article
                        key={clause.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.26,
                          delay: Math.min(index * 0.02, 0.2),
                          ease: EASE_SMOOTH,
                        }}
                        className="surface-card overflow-hidden transition-shadow duration-200 hover:shadow-card"
                      >
                        <div className="flex flex-col gap-3 bg-slate-50/50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                          <button
                            type="button"
                            onClick={() => toggleClauseExpanded(clause.id)}
                            className="min-w-0 flex-1 text-left"
                            aria-expanded={isExpanded}
                          >
                            <div className="flex flex-wrap items-center gap-2">
                              <RiskBadge level={clause.riskLevel} size="xs" />
                              <span className="inline-flex items-center rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200">
                                {clause.category}
                              </span>
                              <span className="inline-flex items-center gap-1 rounded-md bg-navy-50 px-2 py-0.5 text-[11px] font-bold text-navy-700">
                                <BookOpen className="h-3 w-3" />
                                Page {clause.pageNumber}
                              </span>
                            </div>
                            <p className="mt-2 text-sm font-semibold leading-snug text-navy-900">
                              {isExpanded
                                ? clause.title
                                : shortenText(clause.simpleExplanation, 165)}
                            </p>
                            <p className="mt-1 inline-flex items-center gap-1.5 text-[11px] text-slate-500">
                              <FileText className="h-3 w-3 text-slate-400" />
                              {clause.documentName}
                              {mode === 'demo' ? ' (Example)' : ''}
                            </p>
                          </button>

                          <div className="flex shrink-0 items-center gap-2">
                            <button
                              type="button"
                              onClick={() => toggleClauseExpanded(clause.id)}
                              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-navy-800 transition-colors hover:bg-slate-50"
                            >
                              {isExpanded ? (
                                <>
                                  Collapse <ChevronUp className="h-3.5 w-3.5" />
                                </>
                              ) : (
                                <>
                                  Expand <ChevronDown className="h-3.5 w-3.5" />
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => setSelectedClause(clause)}
                              className="btn-secondary shrink-0 px-3 py-1.5 text-xs"
                              title="Open full clause modal"
                            >
                              <Expand className="h-3.5 w-3.5" />
                              <span className="hidden sm:inline">Full Details</span>
                            </button>
                          </div>
                        </div>

                        <AnimatePresence initial={false}>
                          {isExpanded && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.24, ease: EASE_SMOOTH }}
                              className="overflow-hidden border-t border-slate-100"
                            >
                              <div className="space-y-3 p-5">
                                <div className="grid gap-3 lg:grid-cols-2">
                                  <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
                                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                      Original Clause Text
                                    </p>
                                    <p className="mt-2 text-sm italic leading-relaxed text-slate-700">
                                      “{clause.originalText}”
                                    </p>
                                  </div>

                                  <div className="rounded-2xl border border-brand-100 bg-brand-50/50 p-4">
                                    <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-700">
                                      <Sparkles className="h-3.5 w-3.5" />
                                      Simple-English Explanation
                                    </p>
                                    <p className="mt-2 text-sm leading-relaxed text-navy-900">
                                      {clause.simpleExplanation}
                                    </p>
                                  </div>
                                </div>

                                <div className="grid gap-3 md:grid-cols-2">
                                  <div className="rounded-2xl border border-slate-200/70 bg-white px-4 py-3 text-xs leading-relaxed text-slate-700">
                                    <span className="font-bold uppercase tracking-wider text-navy-800">
                                      Why this risk level:{' '}
                                    </span>
                                    {clause.riskReason}
                                  </div>

                                  {clause.possibleImpact && (
                                    <div className="rounded-2xl border border-amber-200/70 bg-amber-50/50 px-4 py-3 text-xs leading-relaxed text-amber-950">
                                      <span className="font-bold uppercase tracking-wider text-amber-800">
                                        Possible impact:{' '}
                                      </span>
                                      {clause.possibleImpact}
                                    </div>
                                  )}
                                </div>

                                {clause.suggestedQuestion && (
                                  <div className="rounded-2xl border border-emerald-200/70 bg-emerald-50/50 px-4 py-3 text-xs leading-relaxed text-emerald-950">
                                    <span className="font-bold uppercase tracking-wider text-emerald-800">
                                      Question to ask your bank:{' '}
                                    </span>
                                    {clause.suggestedQuestion}
                                  </div>
                                )}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.article>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}

      {/* Detailed Clause Modal */}
      <Modal
        isOpen={Boolean(selectedClause)}
        onClose={() => setSelectedClause(null)}
        title={selectedClause?.title || ''}
        subtitle={
          selectedClause
            ? `${selectedClause.documentName} • Page ${selectedClause.pageNumber}${
                mode === 'demo' ? ' • Example Demo Data' : ''
              }`
            : ''
        }
      >
        {selectedClause && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <RiskBadge level={selectedClause.riskLevel} />
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                {selectedClause.category}
              </span>
              <span className="rounded-full bg-navy-50 px-3 py-1 text-xs font-semibold text-navy-700">
                Page {selectedClause.pageNumber}
              </span>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Original Clause Text
              </h4>
              <blockquote className="mt-2 rounded-2xl border-l-4 border-navy-700 bg-slate-50 p-4 text-sm italic leading-relaxed text-slate-700">
                “{selectedClause.originalText}”
              </blockquote>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-navy-800">
                Reason for Risk Classification
              </h4>
              <p className="mt-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-sm leading-relaxed text-navy-900">
                {selectedClause.riskReason}
              </p>
            </div>

            <div>
              <h4 className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-700">
                <Sparkles className="h-3.5 w-3.5" />
                Simple-English Explanation
              </h4>
              <p className="mt-2 rounded-2xl border border-brand-100 bg-brand-50/60 p-4 text-sm leading-relaxed text-navy-900">
                {selectedClause.simpleExplanation}
              </p>
            </div>

            {selectedClause.possibleImpact && (
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-amber-700">
                  Possible Impact on Borrower
                </h4>
                <p className="mt-2 rounded-2xl border border-amber-200/70 bg-amber-50/60 p-4 text-sm leading-relaxed text-amber-950">
                  {selectedClause.possibleImpact}
                </p>
              </div>
            )}

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Suggested Question to Ask the Bank
              </h4>
              <p className="mt-2 rounded-2xl border border-emerald-200/70 bg-emerald-50/60 p-4 text-sm leading-relaxed text-emerald-950">
                {selectedClause.suggestedQuestion}
              </p>
            </div>

            <div className="flex justify-end border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setSelectedClause(null)}
                className="btn-primary px-5 py-2 text-xs"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </PageTransition>
  );
}
