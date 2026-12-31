import { ShieldAlert, AlertCircle, ShieldCheck } from 'lucide-react';

const RISK_CONFIG = {
  High: {
    classes: 'bg-red-50 text-red-700 ring-1 ring-inset ring-red-200',
    dot: 'bg-red-500',
    icon: ShieldAlert,
    label: 'High Risk',
  },
  Medium: {
    classes: 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-200',
    dot: 'bg-amber-500',
    icon: AlertCircle,
    label: 'Medium Risk',
  },
  Low: {
    classes: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200',
    dot: 'bg-emerald-500',
    icon: ShieldCheck,
    label: 'Low Risk',
  },
};

export default function RiskBadge({ level = 'Low', showIcon = true, size = 'sm' }) {
  const cfg = RISK_CONFIG[level] || RISK_CONFIG.Low;
  const Icon = cfg.icon;
  const sizeClass = size === 'xs' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold whitespace-nowrap ${cfg.classes} ${sizeClass}`}
    >
      {showIcon ? (
        <Icon className="h-3.5 w-3.5 shrink-0" />
      ) : (
        <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
      )}
      {cfg.label}
    </span>
  );
}
