import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  Lightbulb,
  Percent,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { EASE_SMOOTH } from './MotionPrimitives';
import analysis3dShield from '../assets/analysis-3d-shield.jpg';
import { NeuralNetworkAccent } from './VisualIllustrations';

const HERO_RISK_STYLES = {
  High: {
    pill: 'bg-red-500/20 text-red-200 ring-1 ring-red-400/35',
    label: 'High Risk',
    icon: ShieldAlert,
    iconColor: 'text-rose-300',
  },
  Medium: {
    pill: 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/35',
    label: 'Medium Risk',
    icon: Shield,
    iconColor: 'text-amber-300',
  },
  Low: {
    pill: 'bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400/35',
    label: 'Low Risk',
    icon: ShieldCheck,
    iconColor: 'text-emerald-300',
  },
};

/**
 * Calm, beginner-friendly "Simple View" for Risk Analysis.
 * Presents the actual backend Gemini results in 2x2 pastel cards,
 * a 4-step repayment overview, and a clear "Before you sign" callout,
 * with a direct switch into the complete Detailed View.
 */
export default function SimpleLoanView({
  mode,
  analysis,
  simpleData,
  overallLevelUi,
  totalClauses,
  counts,
  onOpenDetailed,
}) {
  const isDemo = mode === 'demo';
  const prefersReducedMotion = useReducedMotion();
  const riskStyle = HERO_RISK_STYLES[overallLevelUi] || HERO_RISK_STYLES.Medium;
  const ShieldIcon = riskStyle.icon;

  const cards = [
    {
      key: 'amount',
      title: 'Loan Amount',
      value: simpleData.amountCard.value,
      hint: simpleData.amountCard.hint,
      icon: Wallet,
      surface: 'bg-[#eef4ff] border-[#d9e5ff]',
      iconColor: 'text-blue-600',
      onClick: () => onOpenDetailed('All', 'loan-details'),
    },
    {
      key: 'interest',
      title: 'Interest',
      value: simpleData.interestCard.value,
      hint: simpleData.interestCard.hint,
      icon: Percent,
      surface: 'bg-[#fff8ea] border-[#f4e6c5]',
      iconColor: 'text-amber-600',
      onClick: () => onOpenDetailed('All', 'loan-details'),
    },
    {
      key: 'emi',
      title: 'Monthly EMI',
      value: simpleData.emiCard.value,
      hint: simpleData.emiCard.hint,
      icon: Calendar,
      surface: 'bg-[#edf9f2] border-[#d0edd9]',
      iconColor: 'text-emerald-600',
      onClick: () => onOpenDetailed('All', 'loan-details'),
    },
    {
      key: 'risks',
      title: 'Important Risks',
      value: simpleData.riskCard.value,
      hint: simpleData.riskCard.hint,
      icon: AlertTriangle,
      surface: 'bg-[#fff0f1] border-[#f7d5d8]',
      iconColor: 'text-red-500',
      onClick: () => onOpenDetailed(simpleData.riskCard.filterTarget, 'clauses'),
    },
  ];

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.3, ease: EASE_SMOOTH }}
      className="mx-auto max-w-4xl rounded-3xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-7"
    >
      {/* Top header strip */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="text-base font-extrabold tracking-tight text-navy-900">
            LoanGuard AI
          </span>
          {!isDemo && analysis?.filename && (
            <span className="truncate text-xs text-slate-400">
              • {analysis.filename}
            </span>
          )}
        </div>
        <span
          className={`inline-flex shrink-0 items-center rounded-full px-3 py-1 text-xs font-bold ${
            isDemo
              ? 'bg-brand-50 text-brand-700 ring-1 ring-brand-200'
              : 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
          }`}
        >
          {isDemo ? 'Demo Example' : 'Gemini AI'}
        </span>
      </div>

      {/* Deep Navy Hero Banner */}
      <div className="glow-card-dark relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0b1536] via-[#0e1d4a] to-[#1a2c66] p-6 text-white shadow-md sm:p-7">
        <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-brand-500/25 blur-2xl" />
        <NeuralNetworkAccent className="pointer-events-none absolute -bottom-8 right-12 w-56 opacity-40" />
        <div className="relative flex items-center justify-between gap-4">
          <div className="space-y-3">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight sm:text-[1.7rem]">
                Understand Your Loan
              </h2>
              <p className="mt-1 text-sm text-slate-300">
                Your loan agreement explained in simple English.
              </p>
            </div>

            <div className="pt-1">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${riskStyle.pill}`}
              >
                <ShieldIcon className="h-3.5 w-3.5" />
                {riskStyle.label}
              </span>
              <p className="mt-2.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                {simpleData.heroHeadline}
              </p>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={prefersReducedMotion ? { opacity: 1, scale: 1 } : { opacity: 1, scale: 1, y: [0, -6, 0] }}
            transition={
              prefersReducedMotion
                ? { duration: 0.3 }
                : { duration: 4.8, repeat: Infinity, ease: 'easeInOut' }
            }
            className="hidden shrink-0 overflow-hidden rounded-2xl bg-white/95 p-1.5 shadow-lg shadow-navy-950/35 ring-1 ring-white/25 sm:flex"
          >
            <img
              src={analysis3dShield}
              alt="Floating 3D AI shield inspecting loan document"
              className="h-24 w-24 object-contain"
            />
          </motion.div>
        </div>
      </div>

      {/* 2x2 Pastel Summary Cards */}
      <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.button
              type="button"
              key={card.key}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.06 + idx * 0.05, ease: EASE_SMOOTH }}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.99 }}
              onClick={card.onClick}
              className={`glow-card rounded-2xl border p-5 text-left ${card.surface}`}
            >
              <Icon className={`h-5 w-5 ${card.iconColor}`} strokeWidth={2} />
              <p className="mt-3 text-sm font-bold text-navy-900">{card.title}</p>
              <p className="mt-1 text-xl font-extrabold tracking-tight text-navy-900">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-slate-600">{card.hint}</p>
            </motion.button>
          );
        })}
      </div>

      {/* How your loan works */}
      <div className="mt-5 rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6">
        <h3 className="text-base font-extrabold text-navy-900">How your loan works</h3>
        <ol className="relative mt-4 space-y-3.5">
          <div
            className="pointer-events-none absolute bottom-3 left-[11px] top-3 border-l border-dashed border-slate-200"
            aria-hidden="true"
          />
          {simpleData.steps.map((step, index) => (
            <motion.li
              key={step}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.25, delay: 0.16 + index * 0.05, ease: EASE_SMOOTH }}
              className="relative flex items-center gap-3.5 text-sm text-navy-900 sm:text-[15px]"
            >
              <span className="relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-xs font-bold text-slate-500 ring-1 ring-slate-200">
                {index + 1}
              </span>
              <span>{step}</span>
            </motion.li>
          ))}
        </ol>
      </div>

      {/* Before you sign lavender callout */}
      <div className="mt-5 rounded-2xl border border-[#e3dbfb] bg-[#f4f0ff] p-4 sm:p-5">
        <div className="flex items-center gap-2 text-navy-900">
          <Lightbulb className="h-4 w-4 text-brand-600" strokeWidth={2.2} />
          <h3 className="text-sm font-extrabold">Before you sign</h3>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-slate-700">
          {simpleData.beforeYouSignText}
        </p>
      </div>

      {/* Footer metadata & quick jump to Detailed View */}
      <div className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-500">{simpleData.footnote}</p>
        <button
          type="button"
          onClick={() => onOpenDetailed('All', 'top')}
          className="btn-primary shrink-0 px-4 py-2 text-xs"
        >
          View Detailed Analysis ({totalClauses} Clauses
          {counts.High > 0 ? ` • ${counts.High} High` : ''})
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </motion.section>
  );
}
