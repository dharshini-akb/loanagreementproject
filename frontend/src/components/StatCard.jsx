import { motion } from 'framer-motion';
import { EASE_SMOOTH } from './MotionPrimitives';

const ACCENT_MAP = {
  navy: {
    iconBg: 'bg-navy-50 text-navy-700 ring-navy-100',
    valueText: 'text-navy-900',
    bar: 'bg-navy-600',
  },
  purple: {
    iconBg: 'bg-brand-50 text-brand-600 ring-brand-100',
    valueText: 'text-navy-900',
    bar: 'bg-brand-600',
  },
  red: {
    iconBg: 'bg-red-50 text-red-600 ring-red-100',
    valueText: 'text-red-700',
    bar: 'bg-red-500',
  },
  amber: {
    iconBg: 'bg-amber-50 text-amber-600 ring-amber-100',
    valueText: 'text-amber-700',
    bar: 'bg-amber-500',
  },
  emerald: {
    iconBg: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
    valueText: 'text-emerald-700',
    bar: 'bg-emerald-500',
  },
};

export default function StatCard({
  label,
  value,
  sublabel,
  icon: Icon,
  accent = 'navy',
  isDemo = false,
  delay = 0,
}) {
  const styles = ACCENT_MAP[accent] || ACCENT_MAP.navy;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: EASE_SMOOTH }}
      whileHover={{ y: -3, transition: { duration: 0.2 } }}
      className="surface-card group relative overflow-hidden p-5 transition-shadow duration-200 hover:shadow-card"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className={`text-3xl font-extrabold tracking-tight ${styles.valueText}`}>
              {value}
            </span>
            {isDemo && (
              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-500">
                Demo
              </span>
            )}
          </div>
          {sublabel && <p className="mt-1.5 text-xs text-slate-500">{sublabel}</p>}
        </div>
        {Icon && (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 transition-transform duration-200 group-hover:scale-105 ${styles.iconBg}`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
      <div className={`mt-4 h-1 w-12 rounded-full opacity-70 transition-all duration-300 group-hover:w-20 ${styles.bar}`} />
    </motion.div>
  );
}
