import { Sparkles } from 'lucide-react';

/**
 * Clearly marks demonstration preview data so users never mistake example data
 * for real Gemini AI analysis results.
 */
export default function DemoBanner({ message, action }) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-brand-200/80 bg-gradient-to-r from-brand-50 via-indigo-50/70 to-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-600 text-white shadow-sm">
          <Sparkles className="h-4 w-4" />
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-brand-600/10 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-brand-700">
              UI Demo Data
            </span>
            <span className="text-xs font-semibold text-navy-900">Example Preview</span>
          </div>
          <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
            {message ||
              'Displayed numbers, clauses, and replies are fictional examples for UI demonstration only—not real loan analysis results.'}
          </p>
        </div>
      </div>
      {action && <div className="shrink-0 pl-10 sm:pl-0">{action}</div>}
    </div>
  );
}
