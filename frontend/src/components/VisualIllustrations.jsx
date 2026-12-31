import { motion, useReducedMotion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

/**
 * Lightweight, animated SVG neural network + AI shield accent pattern.
 * Used as a subtle fintech decorative layer inside banners and headers.
 */
export function NeuralNetworkAccent({ className = '' }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <svg
      viewBox="0 0 360 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <g stroke="url(#nn-line)" strokeWidth="1.2" opacity="0.55">
        <line x1="40" y1="45" x2="130" y2="30" />
        <line x1="40" y1="45" x2="120" y2="95" />
        <line x1="65" y1="130" x2="120" y2="95" />
        <line x1="65" y1="130" x2="175" y2="145" />
        <line x1="130" y1="30" x2="215" y2="62" />
        <line x1="120" y1="95" x2="215" y2="62" />
        <line x1="120" y1="95" x2="175" y2="145" />
        <line x1="215" y1="62" x2="305" y2="38" />
        <line x1="215" y1="62" x2="295" y2="115" />
        <line x1="175" y1="145" x2="295" y2="115" />
      </g>

      {[
        { cx: 40, cy: 45, r: 4, delay: 0 },
        { cx: 65, cy: 130, r: 3.5, delay: 0.4 },
        { cx: 130, cy: 30, r: 5, delay: 0.2 },
        { cx: 120, cy: 95, r: 5.5, delay: 0.6 },
        { cx: 175, cy: 145, r: 4, delay: 0.9 },
        { cx: 215, cy: 62, r: 6, delay: 0.3 },
        { cx: 305, cy: 38, r: 4.5, delay: 0.7 },
        { cx: 295, cy: 115, r: 5, delay: 0.5 },
      ].map((n) => (
        <motion.circle
          key={`${n.cx}-${n.cy}`}
          cx={n.cx}
          cy={n.cy}
          r={n.r}
          fill="url(#nn-node)"
          animate={prefersReducedMotion ? undefined : { opacity: [0.45, 1, 0.45], scale: [0.95, 1.15, 0.95] }}
          transition={
            prefersReducedMotion
              ? undefined
              : { duration: 3.6, repeat: Infinity, delay: n.delay, ease: 'easeInOut' }
          }
          style={{ transformOrigin: `${n.cx}px ${n.cy}px` }}
        />
      ))}

      <defs>
        <linearGradient id="nn-line" x1="0" y1="0" x2="360" y2="180" gradientUnits="userSpaceOnUse">
          <stop stopColor="#a78bfa" />
          <stop offset="0.5" stopColor="#818cf8" />
          <stop offset="1" stopColor="#38bdf8" />
        </linearGradient>
        <radialGradient id="nn-node">
          <stop stopColor="#ede9fe" />
          <stop offset="1" stopColor="#8b5cf6" />
        </radialGradient>
      </defs>
    </svg>
  );
}

/**
 * Animated financial document + AI shield badge SVG accent.
 */
export function FloatingDocumentShield({ className = '' }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      animate={prefersReducedMotion ? undefined : { y: [0, -6, 0] }}
      transition={prefersReducedMotion ? undefined : { duration: 4.4, repeat: Infinity, ease: 'easeInOut' }}
      className={`inline-flex items-center justify-center ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 120 120" fill="none" className="h-full w-full">
        <rect x="20" y="14" width="66" height="86" rx="12" fill="url(#doc-bg)" stroke="#c4b5fd" strokeWidth="2" />
        <rect x="33" y="34" width="38" height="5" rx="2.5" fill="#c4b5fd" opacity="0.9" />
        <rect x="33" y="48" width="28" height="5" rx="2.5" fill="#ddd6fe" opacity="0.85" />
        <rect x="33" y="62" width="34" height="5" rx="2.5" fill="#e2e8f0" />
        <rect x="33" y="76" width="24" height="5" rx="2.5" fill="#e2e8f0" />

        <path
          d="M84 44L104 52V68C104 82 95.5 92.5 84 97C72.5 92.5 64 82 64 68V52L84 44Z"
          fill="url(#shield-grad)"
          stroke="#ffffff"
          strokeWidth="2.5"
        />
        <path
          d="M76.5 69.5L81.5 74.5L92 63.5"
          stroke="#ffffff"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <defs>
          <linearGradient id="doc-bg" x1="20" y1="14" x2="86" y2="100" gradientUnits="userSpaceOnUse">
            <stop stopColor="#ffffff" />
            <stop offset="1" stopColor="#f5f3ff" />
          </linearGradient>
          <linearGradient id="shield-grad" x1="64" y1="44" x2="104" y2="97" gradientUnits="userSpaceOnUse">
            <stop stopColor="#7c3aed" />
            <stop offset="1" stopColor="#4f46e5" />
          </linearGradient>
        </defs>
      </svg>
    </motion.div>
  );
}

/**
 * Elegant flowing light-trail divider placed between homepage sections.
 */
export function LightTrailDivider({ dark = false }) {
  return (
    <div
      className={`relative h-[2px] w-full overflow-hidden ${
        dark ? 'bg-white/5' : 'bg-slate-200/70'
      }`}
      aria-hidden="true"
    >
      <div className="animate-light-trail absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-brand-500 to-transparent opacity-80" />
    </div>
  );
}

/**
 * Animated circular AI analysis progress indicator shown while Gemini processes a PDF.
 */
export function CircularAIProgress() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="relative flex h-28 w-28 items-center justify-center">
      {/* Ambient pulsing glow */}
      <motion.div
        animate={prefersReducedMotion ? undefined : { scale: [0.95, 1.12, 0.95], opacity: [0.35, 0.7, 0.35] }}
        transition={prefersReducedMotion ? undefined : { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute inset-0 rounded-full bg-gradient-to-tr from-brand-500/35 via-indigo-500/25 to-sky-400/35 blur-xl"
      />

      {/* Circular SVG progress ring */}
      <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
        <circle
          cx="50"
          cy="50"
          r="42"
          fill="none"
          stroke="#e2e8f0"
          strokeWidth="6"
        />
        <motion.circle
          cx="50"
          cy="50"
          r="42"
          fill="none"
          stroke="url(#ai-ring-grad)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray="264"
          animate={
            prefersReducedMotion
              ? { strokeDashoffset: 66 }
              : { strokeDashoffset: [210, 48, 210] }
          }
          transition={
            prefersReducedMotion
              ? undefined
              : { duration: 2.4, repeat: Infinity, ease: 'easeInOut' }
          }
        />
        <defs>
          <linearGradient id="ai-ring-grad" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
            <stop stopColor="#7c3aed" />
            <stop offset="0.5" stopColor="#4f46e5" />
            <stop offset="1" stopColor="#06b6d4" />
          </linearGradient>
        </defs>
      </svg>

      {/* Center icon */}
      <motion.div
        animate={prefersReducedMotion ? undefined : { rotate: 360 }}
        transition={prefersReducedMotion ? undefined : { duration: 8, repeat: Infinity, ease: 'linear' }}
        className="absolute flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-glow"
      >
        <Sparkles className="h-7 w-7" />
      </motion.div>
    </div>
  );
}
