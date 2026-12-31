import { motion } from 'framer-motion';
import {
  FileText,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  Search,
} from 'lucide-react';

/**
 * Animated document / AI scanning illustration for the Landing Page hero section.
 * Uses subtle Framer Motion floating, scanning beam, and status cards.
 */
export default function HeroIllustration() {
  return (
    <div className="relative mx-auto w-full max-w-lg select-none">
      {/* Ambient purple/indigo glow */}
      <div className="pointer-events-none absolute -inset-6 rounded-full bg-gradient-to-tr from-brand-600/35 via-indigo-500/25 to-violet-400/20 blur-3xl" />

      {/* Main glass document preview card */}
      <motion.div
        initial={{ opacity: 0, y: 24, rotate: 1 }}
        animate={{ opacity: 1, y: 0, rotate: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden rounded-3xl border border-white/15 bg-white/95 p-6 shadow-2xl shadow-navy-950/60"
      >
        {/* Top scanning beam */}
        <motion.div
          animate={{ y: ['0%', '380%', '0%'] }}
          transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-14 bg-gradient-to-b from-brand-500/15 via-brand-400/10 to-transparent"
        >
          <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-brand-500 to-transparent opacity-80" />
        </motion.div>

        {/* Document header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 text-white">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-navy-900">Home_Loan_Agreement.pdf</p>
              <p className="text-xs text-slate-500">Illustrative Preview • 24 Pages</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-bold text-brand-700 ring-1 ring-brand-200">
            <Sparkles className="h-3 w-3" />
            AI Scan UI
          </span>
        </div>

        {/* Mock clause rows */}
        <div className="mt-5 space-y-3.5">
          {/* Row 1: Low risk */}
          <motion.div
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.35, duration: 0.45 }}
            className="rounded-xl border border-emerald-100 bg-emerald-50/70 p-3.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-navy-900">Section 3.1 • APR Disclosure</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                <CheckCircle2 className="h-3 w-3" />
                Low Risk
              </span>
            </div>
            <div className="mt-2 space-y-1.5">
              <div className="h-2 w-11/12 rounded-full bg-emerald-200/80" />
              <div className="h-2 w-8/12 rounded-full bg-emerald-200/60" />
            </div>
          </motion.div>

          {/* Row 2: High risk highlighted */}
          <motion.div
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.55, duration: 0.45 }}
            className="rounded-xl border border-red-200 bg-red-50/80 p-3.5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-navy-900">Section 7.4 • Prepayment Penalty</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700">
                <AlertTriangle className="h-3 w-3" />
                High Risk
              </span>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-red-800/90">
              “4.5% early repayment fee applies during the first 36 months, even on own savings.”
            </p>
          </motion.div>

          {/* Row 3: Medium risk */}
          <motion.div
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.75, duration: 0.45 }}
            className="rounded-xl border border-amber-200/80 bg-amber-50/70 p-3.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-navy-900">Section 9.2 • Late Fee Rules</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                Medium Risk
              </span>
            </div>
            <div className="mt-2 space-y-1.5">
              <div className="h-2 w-10/12 rounded-full bg-amber-200/90" />
              <div className="h-2 w-6/12 rounded-full bg-amber-200/70" />
            </div>
          </motion.div>
        </div>

        {/* Plain English summary pill inside card */}
        <div className="mt-5 flex items-center gap-2.5 rounded-xl bg-navy-900 px-4 py-3 text-white">
          <Search className="h-4 w-4 shrink-0 text-violet-300" />
          <p className="text-[11px] font-medium text-slate-200">
            Simple English translation ready for <span className="font-bold text-white">every clause</span>
          </p>
        </div>
      </motion.div>

      {/* Floating badge 1: Top-right */}
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
        className="glass-dark absolute -right-4 -top-5 hidden rounded-2xl px-4 py-3 text-white sm:flex sm:items-center sm:gap-2.5"
      >
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-300">
          <ShieldCheck className="h-4 w-4" />
        </div>
        <div>
          <p className="text-[11px] font-bold leading-tight">Borrower First</p>
          <p className="text-[10px] text-slate-300">Plain-English clarity</p>
        </div>
      </motion.div>

      {/* Floating badge 2: Bottom-left */}
      <motion.div
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
        className="glass-panel absolute -bottom-5 -left-4 hidden rounded-2xl px-4 py-3 sm:flex sm:items-center sm:gap-3"
      >
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-100 text-red-600">
          <AlertTriangle className="h-4 w-4" />
        </div>
        <div>
          <p className="text-[11px] font-bold text-navy-900">Hidden Fee Alert</p>
          <p className="text-[10px] text-slate-500">Example risk preview</p>
        </div>
      </motion.div>
    </div>
  );
}
