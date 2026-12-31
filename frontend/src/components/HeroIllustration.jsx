import { useRef } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  AlertTriangle,
  BadgeCheck,
  CheckCircle2,
  FileText,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

const ORBIT_PARTICLES = [
  { id: 1, x: '6%', y: '18%', size: 6, color: 'bg-violet-300', delay: 0, dur: 4.4 },
  { id: 2, x: '93%', y: '22%', size: 5, color: 'bg-cyan-300', delay: 0.6, dur: 5.0 },
  { id: 3, x: '88%', y: '80%', size: 6, color: 'bg-indigo-300', delay: 0.2, dur: 5.4 },
  { id: 4, x: '10%', y: '76%', size: 5, color: 'bg-fuchsia-300', delay: 0.9, dur: 4.7 },
  { id: 5, x: '50%', y: '3%', size: 4, color: 'bg-cyan-200', delay: 0.4, dur: 4.1 },
  { id: 6, x: '54%', y: '97%', size: 5, color: 'bg-violet-200', delay: 1.1, dur: 4.8 },
];

/**
 * Dark Glassmorphism Interactive 3D Hero Illustration for LoanGuard AI.
 * Blends seamlessly into the animated midnight-navy / purple / blue hero background
 * with zero white backdrop.
 *
 * Features:
 *   - Mouse-reactive 3D perspective tilt
 *   - Translucent dark-navy glass loan agreement card with glowing violet/blue/cyan borders
 *   - Green Low Risk, Red High Risk, and Amber Medium Risk translucent indicators
 *   - Subtle continuous scanning beam moving across the document
 *   - Rotating & gently glowing AI shield emblem with orbital tech rings
 *   - 4 floating glass labels: AI Powered, PDF Analysis, Risk Detection, Page Verified
 */
export default function HeroIllustration() {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 110, damping: 20 });
  const springY = useSpring(mouseY, { stiffness: 110, damping: 20 });
  const rotateY = useTransform(springX, [-0.5, 0.5], [-8, 8]);
  const rotateX = useTransform(springY, [-0.5, 0.5], [7, -7]);

  const handleMouseMove = (e) => {
    if (prefersReducedMotion || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ perspective: 1200 }}
      className="relative mx-auto flex w-full max-w-xl select-none items-center justify-center px-2 py-8 sm:px-6 sm:py-12"
    >
      {/* Ambient glowing purple / indigo / cyan aura */}
      <motion.div
        animate={prefersReducedMotion ? undefined : { scale: [1, 1.07, 1], opacity: [0.5, 0.78, 0.5] }}
        transition={
          prefersReducedMotion ? undefined : { duration: 6.5, repeat: Infinity, ease: 'easeInOut' }
        }
        className="pointer-events-none absolute inset-4 rounded-full bg-gradient-to-tr from-brand-600/40 via-indigo-500/30 to-cyan-400/25 blur-3xl"
      />

      {/* Subtle floating luminous particles */}
      {ORBIT_PARTICLES.map((pt) => (
        <motion.span
          key={pt.id}
          style={{ left: pt.x, top: pt.y, width: pt.size, height: pt.size }}
          animate={
            prefersReducedMotion
              ? undefined
              : { y: [0, -12, 0], x: [0, pt.id % 2 === 0 ? 7 : -7, 0], opacity: [0.35, 0.95, 0.35] }
          }
          transition={
            prefersReducedMotion
              ? undefined
              : { duration: pt.dur, repeat: Infinity, delay: pt.delay, ease: 'easeInOut' }
          }
          className={`pointer-events-none absolute rounded-full ${pt.color} shadow-[0_0_12px_rgba(167,139,250,0.9)]`}
        />
      ))}

      {/* Mouse-reactive 3D tilted stage */}
      <motion.div
        style={
          prefersReducedMotion
            ? undefined
            : { rotateX, rotateY, transformStyle: 'preserve-3d' }
        }
        className="relative w-full max-w-[400px]"
      >
        {/* Translucent depth glass sheet 2 (behind) */}
        <motion.div
          animate={prefersReducedMotion ? undefined : { y: [0, -5, 0], rotate: [-5.5, -4, -5.5] }}
          transition={
            prefersReducedMotion ? undefined : { duration: 6.2, repeat: Infinity, ease: 'easeInOut' }
          }
          className="pointer-events-none absolute inset-0 -translate-x-5 translate-y-4 rounded-3xl border border-indigo-400/25 bg-gradient-to-br from-indigo-900/35 to-brand-900/20 shadow-[0_0_30px_rgba(79,70,229,0.2)] backdrop-blur-md"
        />

        {/* Translucent depth glass sheet 1 (behind) */}
        <motion.div
          animate={prefersReducedMotion ? undefined : { y: [0, -4, 0], rotate: [3.5, 5, 3.5] }}
          transition={
            prefersReducedMotion
              ? undefined
              : { duration: 5.5, repeat: Infinity, ease: 'easeInOut', delay: 0.35 }
          }
          className="pointer-events-none absolute inset-0 translate-x-4 translate-y-2 rounded-3xl border border-cyan-300/25 bg-gradient-to-tr from-brand-800/30 to-sky-900/20 shadow-[0_0_30px_rgba(56,189,248,0.16)] backdrop-blur-md"
        />

        {/* Gradient glowing border wrapper for main dark glass document */}
        <motion.div
          animate={
            prefersReducedMotion
              ? undefined
              : { y: [0, -9, 0], rotateZ: [-0.6, 0.6, -0.6] }
          }
          transition={
            prefersReducedMotion
              ? undefined
              : { duration: 5.6, repeat: Infinity, ease: 'easeInOut' }
          }
          className="relative rounded-3xl bg-gradient-to-br from-violet-400/45 via-indigo-400/25 to-cyan-400/45 p-[1.5px] shadow-[0_24px_70px_-14px_rgba(6,12,31,0.85),0_0_42px_-12px_rgba(124,58,237,0.45)]"
        >
          {/* Main Dark Glassmorphism Document Panel */}
          <div className="relative overflow-hidden rounded-[22.5px] bg-gradient-to-br from-[#0c1738]/90 via-[#101c46]/85 to-[#1b1240]/90 p-5 backdrop-blur-2xl sm:p-6">
            {/* Subtle internal shimmer highlight */}
            <div className="pointer-events-none absolute -left-16 -top-16 h-40 w-40 rounded-full bg-violet-500/20 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-14 -right-12 h-36 w-36 rounded-full bg-cyan-400/15 blur-2xl" />

            {/* Moving document scanning beam */}
            {!prefersReducedMotion && (
              <motion.div
                animate={{ y: ['-20%', '430%', '-20%'] }}
                transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute inset-x-0 top-0 z-20 h-16 bg-gradient-to-b from-transparent via-violet-400/15 to-cyan-300/25"
              >
                <div className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-300 to-transparent shadow-[0_0_16px_3px_rgba(56,189,248,0.85)]" />
              </motion.div>
            )}

            {/* Document Header */}
            <div className="relative flex items-center justify-between gap-2 border-b border-white/10 pb-3.5">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-300/30 bg-gradient-to-br from-brand-500/40 to-indigo-600/40 text-violet-100 shadow-inner">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-white">Loan_Agreement.pdf</p>
                  <p className="text-xs text-slate-300/80">Clause Scan • Glass Preview</p>
                </div>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-cyan-300/35 bg-cyan-400/15 px-2.5 py-1 text-[11px] font-semibold text-cyan-200">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-300" />
                Scanning
              </span>
            </div>

            {/* Translucent Clause Rows */}
            <div className="relative mt-4 space-y-3">
              {/* Low Risk (Green) */}
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2, duration: 0.45 }}
                className="rounded-xl border border-emerald-400/30 bg-emerald-500/15 p-3.5 backdrop-blur-md transition-colors hover:border-emerald-300/50 hover:bg-emerald-500/20"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-emerald-50">Interest Disclosure</span>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-200">
                    <CheckCircle2 className="h-3 w-3" />
                    Low Risk
                  </span>
                </div>
                <div className="mt-2.5 space-y-1.5">
                  <div className="h-1.5 w-11/12 rounded-full bg-emerald-300/35" />
                  <div className="h-1.5 w-7/12 rounded-full bg-emerald-300/20" />
                </div>
              </motion.div>

              {/* High Risk (Red) */}
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.35, duration: 0.45 }}
                className="rounded-xl border border-rose-400/35 bg-rose-500/15 p-3.5 shadow-[0_0_24px_-10px_rgba(244,63,94,0.45)] backdrop-blur-md transition-colors hover:border-rose-300/55 hover:bg-rose-500/20"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-rose-50">Fee Revision Clause</span>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-rose-400/40 bg-rose-500/25 px-2.5 py-0.5 text-[11px] font-semibold text-rose-200">
                    <ShieldAlert className="h-3 w-3" />
                    High Risk
                  </span>
                </div>
                <div className="mt-2.5 space-y-1.5">
                  <div className="h-1.5 w-full rounded-full bg-rose-300/40" />
                  <div className="h-1.5 w-9/12 rounded-full bg-rose-300/25" />
                </div>
              </motion.div>

              {/* Medium Risk (Amber/Yellow) */}
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5, duration: 0.45 }}
                className="rounded-xl border border-amber-400/30 bg-amber-500/15 p-3.5 backdrop-blur-md transition-colors hover:border-amber-300/50 hover:bg-amber-500/20"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-amber-50">Default &amp; Notice Terms</span>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-400/35 bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200">
                    <AlertTriangle className="h-3 w-3" />
                    Medium Risk
                  </span>
                </div>
                <div className="mt-2.5 space-y-1.5">
                  <div className="h-1.5 w-10/12 rounded-full bg-amber-300/35" />
                  <div className="h-1.5 w-6/12 rounded-full bg-amber-300/20" />
                </div>
              </motion.div>
            </div>

            {/* Bottom Simple-English Translucent Summary Strip */}
            <div className="relative mt-4 flex items-center gap-2.5 rounded-xl border border-violet-300/25 bg-white/10 px-3.5 py-2.5 backdrop-blur-md">
              <Sparkles className="h-4 w-4 shrink-0 text-violet-300" />
              <p className="text-xs leading-snug text-slate-200">
                Explained in <span className="font-semibold text-white">simple English</span> with exact page refs
              </p>
            </div>
          </div>
        </motion.div>

        {/* Rotating Glowing AI Shield Emblem (top-right) */}
        <motion.div
          animate={prefersReducedMotion ? undefined : { y: [0, -7, 0] }}
          transition={
            prefersReducedMotion ? undefined : { duration: 4.5, repeat: Infinity, ease: 'easeInOut' }
          }
          className="absolute -right-5 -top-7 z-30 flex h-24 w-24 items-center justify-center sm:-right-9 sm:-top-9 sm:h-28 sm:w-28"
        >
          <div
            className={`absolute inset-0 rounded-full border-2 border-dashed border-violet-300/55 ${
              prefersReducedMotion ? '' : 'animate-orbit-slow'
            }`}
          />
          <div
            className={`absolute inset-2 rounded-full border border-cyan-300/50 border-t-transparent ${
              prefersReducedMotion ? '' : 'animate-orbit-reverse'
            }`}
          />
          <motion.div
            animate={
              prefersReducedMotion
                ? undefined
                : {
                    scale: [1, 1.07, 1],
                    rotateY: [-14, 14, -14],
                    boxShadow: [
                      '0 0 24px rgba(124, 58, 237, 0.55)',
                      '0 0 40px rgba(56, 189, 248, 0.72)',
                      '0 0 24px rgba(124, 58, 237, 0.55)',
                    ],
                  }
            }
            transition={
              prefersReducedMotion
                ? undefined
                : { duration: 4.8, repeat: Infinity, ease: 'easeInOut' }
            }
            className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-200/45 bg-gradient-to-br from-brand-500 via-indigo-600 to-navy-900 text-white sm:h-16 sm:w-16"
          >
            <ShieldCheck className="h-7 w-7 sm:h-8 sm:w-8" strokeWidth={2.2} />
          </motion.div>
        </motion.div>

        {/* Floating Label 1: AI Powered */}
        <motion.div
          animate={prefersReducedMotion ? undefined : { y: [0, -6, 0] }}
          transition={
            prefersReducedMotion ? undefined : { duration: 4.2, repeat: Infinity, ease: 'easeInOut' }
          }
          className="glow-card-dark absolute -left-8 top-9 z-30 hidden rounded-2xl border border-violet-300/30 bg-[#0d183b]/80 px-3.5 py-2.5 text-white backdrop-blur-xl sm:flex sm:items-center sm:gap-2.5"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-500/30 text-violet-200">
            <Sparkles className="h-3.5 w-3.5" />
          </div>
          <div>
            <p className="text-xs font-semibold leading-tight text-white">AI Powered</p>
            <p className="text-[11px] text-violet-200/80">Gemini Analysis</p>
          </div>
        </motion.div>

        {/* Floating Label 2: Page Verified */}
        <motion.div
          animate={prefersReducedMotion ? undefined : { y: [0, 6, 0] }}
          transition={
            prefersReducedMotion
              ? undefined
              : { duration: 4.8, repeat: Infinity, ease: 'easeInOut', delay: 0.25 }
          }
          className="glow-card-dark absolute -right-9 top-36 z-30 hidden rounded-2xl border border-emerald-300/30 bg-[#0d183b]/80 px-3.5 py-2.5 text-white backdrop-blur-xl sm:flex sm:items-center sm:gap-2.5"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/25 text-emerald-200">
            <BadgeCheck className="h-3.5 w-3.5" />
          </div>
          <div>
            <p className="text-xs font-semibold leading-tight text-white">Page Verified</p>
            <p className="text-[11px] text-emerald-200/80">Exact citations</p>
          </div>
        </motion.div>

        {/* Floating Label 3: PDF Analysis */}
        <motion.div
          animate={prefersReducedMotion ? undefined : { y: [0, 7, 0] }}
          transition={
            prefersReducedMotion
              ? undefined
              : { duration: 5.0, repeat: Infinity, ease: 'easeInOut', delay: 0.45 }
          }
          className="glow-card-dark absolute -bottom-6 -left-6 z-30 hidden rounded-2xl border border-cyan-300/30 bg-[#0d183b]/80 px-3.5 py-2.5 text-white backdrop-blur-xl sm:flex sm:items-center sm:gap-2.5"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-500/25 text-cyan-200">
            <FileText className="h-3.5 w-3.5" />
          </div>
          <div>
            <p className="text-xs font-semibold leading-tight text-white">PDF Analysis</p>
            <p className="text-[11px] text-cyan-200/80">Every page read</p>
          </div>
        </motion.div>

        {/* Floating Label 4: Risk Detection */}
        <motion.div
          animate={prefersReducedMotion ? undefined : { y: [0, -6, 0] }}
          transition={
            prefersReducedMotion
              ? undefined
              : { duration: 4.6, repeat: Infinity, ease: 'easeInOut', delay: 0.7 }
          }
          className="glow-card-dark absolute -bottom-6 -right-5 z-30 hidden rounded-2xl border border-rose-300/30 bg-[#0d183b]/80 px-3.5 py-2.5 text-white backdrop-blur-xl sm:flex sm:items-center sm:gap-2.5"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-500/25 text-rose-200">
            <ShieldAlert className="h-3.5 w-3.5" />
          </div>
          <div>
            <p className="text-xs font-semibold leading-tight text-white">Risk Detection</p>
            <p className="text-[11px] text-rose-200/80">Low • Med • High</p>
          </div>
        </motion.div>
      </motion.div>

      {/* Mobile-friendly floating label pills below card */}
      <div className="mt-8 grid w-full grid-cols-2 gap-2 sm:hidden">
        {[
          { label: 'AI Powered', icon: Sparkles, color: 'text-violet-200 border-violet-300/30' },
          { label: 'PDF Analysis', icon: FileText, color: 'text-cyan-200 border-cyan-300/30' },
          { label: 'Risk Detection', icon: ShieldAlert, color: 'text-rose-200 border-rose-300/30' },
          { label: 'Page Verified', icon: BadgeCheck, color: 'text-emerald-200 border-emerald-300/30' },
        ].map((chip) => {
          const Icon = chip.icon;
          return (
            <div
              key={chip.label}
              className={`flex items-center justify-center gap-1.5 rounded-xl border bg-[#0d183b]/75 px-3 py-2 text-xs font-semibold backdrop-blur-md ${chip.color}`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span>{chip.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
