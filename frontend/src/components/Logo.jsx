import { ShieldCheck } from 'lucide-react';

/**
 * Brand logo for Loan Agreement Risk Reader.
 * Supports light (for dark navy backgrounds) and dark (for white backgrounds) variants.
 */
export default function Logo({ variant = 'dark', collapsed = false, className = '' }) {
  const isLight = variant === 'light';

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-gradient shadow-md shadow-brand-600/30">
        <ShieldCheck className="h-5 w-5 text-white" strokeWidth={2.2} />
        <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-400" />
      </div>
      {!collapsed && (
        <div className="flex flex-col leading-tight">
          <span
            className={`text-[15px] font-bold tracking-tight ${
              isLight ? 'text-white' : 'text-navy-900'
            }`}
          >
            LoanGuard<span className="text-brand-500"> AI</span>
          </span>
          <span
            className={`text-[10px] font-medium tracking-wide ${
              isLight ? 'text-slate-300' : 'text-slate-500'
            }`}
          >
            Risk Reader
          </span>
        </div>
      )}
    </div>
  );
}
