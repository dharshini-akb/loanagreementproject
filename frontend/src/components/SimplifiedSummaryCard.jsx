import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  FileQuestion,
  Info,
  Lightbulb,
  MessageSquareText,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import RiskBadge from './RiskBadge';
import { EASE_SMOOTH } from './MotionPrimitives';
import { NOT_SPECIFIED_LABEL, shortenText } from '../utils/plainSummary';
import { NeuralNetworkAccent } from './VisualIllustrations';

function RiskBar({ label, count, total, colorClass, barColor, active, onClick }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;

  return (
    <motion.button
      type="button"
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.99 }}
      onClick={onClick}
      className={`rounded-2xl border p-3.5 text-left transition-all ${
        active
          ? 'border-navy-900 bg-white shadow-sm ring-2 ring-brand-200'
          : 'border-slate-200/80 bg-white/90 hover:border-slate-300 hover:shadow-sm'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
          {label}
        </span>
        <span className={`text-lg font-extrabold ${colorClass}`}>{count}</span>
      </div>
      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.65, ease: EASE_SMOOTH }}
          className={`h-full rounded-full ${barColor}`}
        />
      </div>
      <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
        <span>{pct}% of clauses</span>
        <span className="font-semibold text-brand-600">{active ? 'Active filter' : 'Filter'}</span>
      </div>
    </motion.button>
  );
}

/**
 * Compact 30-second plain-English summary covering Sections A through E:
 *   A. Your Loan Agreement, Simplified
 *   B. Overall Risk Summary
 *   C. Important Things You Should Know
 *   D. Missing Information
 *   E. Questions to Ask Your Bank
 *
 * Strictly grounded in actual backend data (or clearly labelled Demo Example mode).
 */
export default function SimplifiedSummaryCard({
  mode,
  realAnalysis,
  simplified,
  overallLevelUi,
  totalClauses,
  counts,
  riskFilter,
  formattedAnalyzedAt,
  onSelectRiskFilter,
  onInspectClause,
}) {
  const [showAllMissing, setShowAllMissing] = useState(false);
  const [showAllQuestions, setShowAllQuestions] = useState(false);
  const [copiedQuestions, setCopiedQuestions] = useState(false);

  const isReal = mode === 'real' && Boolean(realAnalysis);
  const visibleMissing = showAllMissing
    ? simplified.missingHighlights
    : simplified.missingHighlights.slice(0, 4);
  const visibleQuestions = showAllQuestions
    ? simplified.questions
    : simplified.questions.slice(0, 5);

  const handleCopyQuestions = async () => {
    const text = simplified.questions
      .slice(0, showAllQuestions ? simplified.questions.length : 5)
      .map((q, i) => `${i + 1}. ${q.question}`)
      .join('\n');
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedQuestions(true);
      setTimeout(() => setCopiedQuestions(false), 1800);
    } catch {
      setCopiedQuestions(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: EASE_SMOOTH }}
      className="space-y-4"
    >
      {/* A. YOUR LOAN AGREEMENT, SIMPLIFIED */}
      <section className="surface-card overflow-hidden">
        <div className="relative overflow-hidden border-b border-slate-100 bg-gradient-to-r from-navy-900 via-navy-800 to-indigo-900 px-5 py-5 text-white sm:px-6">
          <NeuralNetworkAccent className="pointer-events-none absolute -bottom-8 right-0 w-60 opacity-35" />
          <div className="relative flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold text-violet-100 backdrop-blur">
                  <Sparkles className="h-3 w-3 text-violet-300" />
                  Your Loan Agreement, Simplified
                </span>
                {isReal ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-200 ring-1 ring-emerald-300/30">
                    <CheckCircle2 className="h-3 w-3" />
                    Real Gemini Analysis
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-brand-400/25 px-2.5 py-0.5 text-[11px] font-bold text-violet-100 ring-1 ring-violet-300/30">
                    Demo Example Data
                  </span>
                )}
              </div>

              <h2 className="mt-2.5 text-lg font-extrabold tracking-tight sm:text-xl">
                {isReal ? realAnalysis.filename : 'Sample Loan Agreement (Demo Preview)'}
              </h2>
              <p className="mt-1 text-xs text-slate-300">
                {isReal
                  ? `${realAnalysis.page_count} pages • ${realAnalysis.chunks_processed} ${
                      realAnalysis.chunks_processed === 1 ? 'section' : 'sections'
                    } • ${realAnalysis.model_used}${
                      formattedAnalyzedAt ? ` • Analysed ${formattedAnalyzedAt}` : ''
                    }`
                  : 'Fictional preview samples only — switch to Uploaded Document (Gemini AI) to analyse your PDF.'}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2 rounded-2xl bg-white/10 px-4 py-2.5 backdrop-blur">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                  AI Risk Level
                </p>
                <div className="mt-1">
                  <RiskBadge level={overallLevelUi} />
                </div>
              </div>
              <div className="h-8 w-px bg-white/15" />
              <div className="text-right">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                  Clauses
                </p>
                <p className="text-xl font-extrabold leading-tight text-white">{totalClauses}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Plain-English 30-second snapshot grid */}
        <div className="grid gap-3 p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-3">
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Type of Loan Agreement
            </p>
            <p className="mt-1 text-sm font-bold text-navy-900">{simplified.agreementType}</p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <p className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <Building2 className="h-3 w-3" />
                Lender
              </p>
              {simplified.lender.pageNumber && (
                <span className="rounded bg-navy-50 px-1.5 py-0.5 text-[10px] font-bold text-navy-700">
                  p.{simplified.lender.pageNumber}
                </span>
              )}
            </div>
            <p
              className={`mt-1 text-sm font-bold ${
                simplified.lender.isMissing ? 'italic text-amber-800' : 'text-navy-900'
              }`}
            >
              {simplified.lender.value}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Key Figures Mentioned
            </p>
            <div className="mt-1 space-y-0.5 text-xs">
              <p className="text-slate-700">
                <span className="font-semibold">Amount: </span>
                <span className={simplified.loanAmount.isMissing ? 'italic text-amber-800' : 'font-semibold text-navy-900'}>
                  {shortenText(simplified.loanAmount.value, 48)}
                </span>
              </p>
              <p className="text-slate-700">
                <span className="font-semibold">Rate: </span>
                <span className={simplified.interestRate.isMissing ? 'italic text-amber-800' : 'font-semibold text-navy-900'}>
                  {shortenText(simplified.interestRate.value, 48)}
                </span>
              </p>
              <p className="text-slate-700">
                <span className="font-semibold">EMI: </span>
                <span className={simplified.emiDetails.isMissing ? 'italic text-amber-800' : 'font-semibold text-navy-900'}>
                  {shortenText(simplified.emiDetails.value, 48)}
                </span>
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              What You Generally Must Do
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-700">
              {simplified.generalRequirement}
            </p>
          </div>

          <div className="rounded-xl border border-red-200/70 bg-red-50/40 p-3.5">
            <p className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-red-700">
              <ShieldAlert className="h-3 w-3" />
              Most Important Risks
            </p>
            <p className="mt-1 text-xs leading-relaxed text-red-950">
              {simplified.mostImportantRiskSummary}
            </p>
          </div>

          <div className="rounded-xl border border-brand-200/70 bg-brand-50/45 p-3.5">
            <p className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-brand-700">
              <Lightbulb className="h-3 w-3" />
              Before You Sign
            </p>
            <p className="mt-1 text-xs leading-relaxed text-navy-900">
              {simplified.clarifyBeforeSigning}
            </p>
          </div>
        </div>

        {/* B. OVERALL RISK SUMMARY (compact animated bars) */}
        <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-4 sm:px-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Overall Risk Summary
            </h3>
            <p className="inline-flex items-center gap-1 text-[11px] text-slate-500">
              <Info className="h-3 w-3 shrink-0" />
              AI-assisted flags for borrower review — not confirmed legal findings.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <RiskBar
              label="High Risk"
              count={counts.High}
              total={totalClauses}
              colorClass="text-red-700"
              barColor="bg-red-500"
              active={riskFilter === 'High'}
              onClick={() => onSelectRiskFilter(riskFilter === 'High' ? 'All' : 'High')}
            />
            <RiskBar
              label="Medium Risk"
              count={counts.Medium}
              total={totalClauses}
              colorClass="text-amber-700"
              barColor="bg-amber-500"
              active={riskFilter === 'Medium'}
              onClick={() => onSelectRiskFilter(riskFilter === 'Medium' ? 'All' : 'Medium')}
            />
            <RiskBar
              label="Low Risk"
              count={counts.Low}
              total={totalClauses}
              colorClass="text-emerald-700"
              barColor="bg-emerald-500"
              active={riskFilter === 'Low'}
              onClick={() => onSelectRiskFilter(riskFilter === 'Low' ? 'All' : 'Low')}
            />
          </div>
        </div>
      </section>

      {/* C, D, E: Compact three-column scannable row */}
      <div className="grid gap-4 lg:grid-cols-12">
        {/* C. Important Things You Should Know */}
        <section className="surface-card glow-card flex flex-col p-5 lg:col-span-5">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600 ring-1 ring-red-100">
              <ShieldAlert className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-navy-900">
                Important Things You Should Know
              </h3>
              <p className="text-[11px] text-slate-500">
                Top {simplified.topFindings.length} plain-English findings from flagged clauses
              </p>
            </div>
          </div>

          <ul className="mt-4 space-y-2.5">
            {simplified.topFindings.length === 0 ? (
              <li className="rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
                No specific findings were extracted yet.
              </li>
            ) : (
              simplified.topFindings.map((clause) => (
                <li
                  key={`top-${clause.id}`}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 transition-colors hover:border-brand-200 hover:bg-white"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <RiskBadge level={clause.riskLevel} size="xs" />
                      <span className="text-[11px] font-bold text-navy-800">{clause.category}</span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-navy-600">
                      <BookOpen className="h-2.5 w-2.5" />
                      p.{clause.pageNumber}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                    {shortenText(clause.simpleExplanation, 155)}
                  </p>
                  <button
                    type="button"
                    onClick={() => onInspectClause(clause)}
                    className="mt-1.5 text-[11px] font-bold text-brand-600 hover:text-brand-700 hover:underline"
                  >
                    Read original clause →
                  </button>
                </li>
              ))
            )}
          </ul>
        </section>

        {/* D. Missing Information */}
        <section className="surface-card glow-card flex flex-col p-5 lg:col-span-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600 ring-1 ring-amber-100">
              <FileQuestion className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-navy-900">Missing Information</h3>
              <p className="text-[11px] text-slate-500">
                {simplified.missingHighlights.length > 0
                  ? `${simplified.missingHighlights.length} missing or unclear`
                  : 'Key terms look present'}
              </p>
            </div>
          </div>

          <div className="mt-4 flex-1 space-y-2">
            {simplified.missingHighlights.length === 0 ? (
              <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/60 p-3 text-xs text-emerald-800">
                {simplified.missingOverview}
              </div>
            ) : (
              <AnimatePresence initial={false}>
                {visibleMissing.map((item, idx) => (
                  <motion.div
                    key={`${item.item}-${idx}`}
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="rounded-xl border border-amber-200/70 bg-amber-50/45 p-3"
                  >
                    <p className="text-xs font-bold text-navy-900">{item.item}</p>
                    <p className="mt-0.5 text-[11px] font-medium italic text-amber-800">
                      {item.status || NOT_SPECIFIED_LABEL}
                    </p>
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
          </div>

          {simplified.missingHighlights.length > 4 && (
            <button
              type="button"
              onClick={() => setShowAllMissing((prev) => !prev)}
              className="mt-3 inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-navy-800 hover:bg-slate-50"
            >
              {showAllMissing ? (
                <>
                  Show less <ChevronUp className="h-3.5 w-3.5" />
                </>
              ) : (
                <>
                  Show all ({simplified.missingHighlights.length}){' '}
                  <ChevronDown className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          )}
        </section>

        {/* E. Questions to Ask Your Bank */}
        <section className="surface-card glow-card flex flex-col p-5 lg:col-span-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
                <MessageSquareText className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-navy-900">Questions to Ask Your Bank</h3>
                <p className="text-[11px] text-slate-500">
                  Take these to your lender before signing
                </p>
              </div>
            </div>

            {simplified.questions.length > 0 && (
              <button
                type="button"
                onClick={handleCopyQuestions}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
                title="Copy visible questions"
              >
                {copiedQuestions ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-600" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    Copy
                  </>
                )}
              </button>
            )}
          </div>

          <ol className="mt-4 flex-1 space-y-2">
            {visibleQuestions.length === 0 ? (
              <li className="rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
                No clarifying questions generated yet.
              </li>
            ) : (
              visibleQuestions.map((q, idx) => (
                <li
                  key={`${q.sourceLabel}-${idx}`}
                  className="flex items-start gap-2.5 rounded-xl border border-slate-200/70 bg-slate-50/60 p-2.5 text-xs leading-relaxed text-navy-900"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-600 text-[10px] font-bold text-white">
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p>{q.question}</p>
                    <p className="mt-0.5 text-[10px] font-semibold text-slate-400">
                      {q.sourceLabel}
                      {q.pageNumber ? ` • p.${q.pageNumber}` : ''}
                    </p>
                  </div>
                </li>
              ))
            )}
          </ol>

          {simplified.questions.length > 5 && (
            <button
              type="button"
              onClick={() => setShowAllQuestions((prev) => !prev)}
              className="mt-3 inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-navy-800 hover:bg-slate-50"
            >
              {showAllQuestions ? (
                <>
                  Show fewer <ChevronUp className="h-3.5 w-3.5" />
                </>
              ) : (
                <>
                  Show more ({simplified.questions.length - 5} more){' '}
                  <ChevronDown className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          )}
        </section>
      </div>
    </motion.div>
  );
}
