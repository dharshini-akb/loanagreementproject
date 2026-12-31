import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ShieldAlert,
  Languages,
  FileSearch,
  MessageSquareText,
  UploadCloud,
  ScanText,
  CheckCircle2,
  Clock,
  Eye,
  Lock,
  BookOpen,
  Layers,
} from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import HeroIllustration from '../components/HeroIllustration';
import AbstractTechBackground from '../components/AbstractTechBackground';
import {
  FloatingDocumentShield,
  LightTrailDivider,
  NeuralNetworkAccent,
} from '../components/VisualIllustrations';
import {
  SlideUp,
  StaggerContainer,
  StaggerItem,
  EASE_SMOOTH,
} from '../components/MotionPrimitives';

const FEATURES = [
  {
    icon: ShieldAlert,
    title: 'Risky Clause Detection',
    description:
      'Automatically spotlights prepayment penalties, unilateral rate hikes, cross-default clauses, and compounding late fees.',
    accent: 'bg-red-50 text-red-600 ring-red-100',
  },
  {
    icon: Languages,
    title: 'Simple English Explanations',
    description:
      'Turns dense legal jargon into short, everyday English summaries so you actually know what you are agreeing to.',
    accent: 'bg-brand-50 text-brand-600 ring-brand-100',
  },
  {
    icon: FileSearch,
    title: 'Page-Level Clause Citations',
    description:
      'Every flagged risk points straight back to the exact original clause text and page number in your loan PDF.',
    accent: 'bg-indigo-50 text-indigo-600 ring-indigo-100',
  },
  {
    icon: MessageSquareText,
    title: 'Ask About Your Agreement',
    description:
      'Interact with a guided AI chat workspace to ask follow-up questions about EMIs, lock-in periods, and hidden charges.',
    accent: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    icon: UploadCloud,
    title: 'Upload Loan PDF',
    description:
      'Drag and drop your home, personal, education, or auto loan agreement PDF into the secure workspace.',
  },
  {
    step: '02',
    icon: ScanText,
    title: 'AI Clause Inspection',
    description:
      'Our Gemini AI pipeline reads each page, classifies risk severity (Low, Medium, High), and extracts verbatim quotes with page references.',
  },
  {
    step: '03',
    icon: CheckCircle2,
    title: 'Review With Confidence',
    description:
      'Explore simple-English breakdowns, filter risky terms, and ask clarifying questions before you sign the agreement.',
  },
];

const BENEFITS = [
  {
    icon: Clock,
    title: 'Save Hours Reading Fine Print',
    description: 'Scan 20+ page loan booklets in minutes instead of deciphering legal paragraphs manually.',
  },
  {
    icon: Eye,
    title: 'Spot Hidden Fees Early',
    description: 'Uncover processing fees, bundled insurance clauses, and bounce charges before committing.',
  },
  {
    icon: BookOpen,
    title: 'Built for Everyday Borrowers',
    description: 'No finance or law degree required—clear risk badges and plain explanations guide your review.',
  },
  {
    icon: Lock,
    title: 'Transparent & Grounded Design',
    description: 'Always shows the original contract text beside every explanation so you can double-check facts.',
  },
];

export default function LandingPage() {
  return (
    <PublicLayout>
      {/* HERO SECTION */}
      <section
        id="home"
        className="relative overflow-hidden bg-navy-gradient pb-20 pt-28 text-white sm:pb-28 sm:pt-36"
      >
        {/* Looping abstract purple-blue technology background (Landing Page only) */}
        <AbstractTechBackground />
        <div className="bg-dot-grid-dark pointer-events-none absolute inset-0 opacity-20" />
        <div className="pointer-events-none absolute -left-32 top-20 h-96 w-96 rounded-full bg-brand-600/20 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 bottom-10 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-12">
            {/* Hero text column */}
            <div className="lg:col-span-6">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: EASE_SMOOTH }}
                className="inline-flex items-center gap-2.5 rounded-full border border-violet-300/30 bg-white/10 py-1 pl-1.5 pr-4 text-[13px] font-medium text-violet-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-md"
              >
                <span className="rounded-full bg-gradient-to-r from-brand-500 to-cyan-500 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">
                  AI Fintech
                </span>
                Your intelligent loan assistant
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.08, ease: EASE_SMOOTH }}
                className="mt-6 text-[2.4rem] font-bold leading-[1.06] tracking-[-0.035em] sm:text-[3.2rem] lg:text-[3.65rem]"
              >
                Don&apos;t just sign your loan.{' '}
                <span className="bg-gradient-to-r from-violet-300 via-fuchsia-200 to-cyan-200 bg-clip-text text-transparent">
                  Understand it.
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.16, ease: EASE_SMOOTH }}
                className="mt-5 max-w-md text-[15.5px] font-normal leading-[1.7] text-slate-200/90 sm:text-[17px]"
              >
                Upload your agreement. Let AI explain the risks in simple English.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.24, ease: EASE_SMOOTH }}
                className="mt-8 flex flex-wrap items-center gap-3.5"
              >
                <Link
                  to="/upload"
                  className="group inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-brand-600 via-indigo-600 to-cyan-500 py-2 pl-6 pr-2 text-[14.5px] font-semibold text-white shadow-[0_12px_32px_-8px_rgba(124,58,237,0.7)] ring-1 ring-white/25 transition-all duration-200 hover:scale-[1.03] hover:shadow-[0_14px_38px_-8px_rgba(56,189,248,0.65)] active:scale-[0.98]"
                >
                  <span>Analyse my loan</span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-brand-700 shadow-sm transition-transform duration-200 group-hover:translate-x-0.5">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </Link>
                <Link
                  to="/dashboard"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-violet-200/30 bg-[#0d183b]/60 px-6 py-3 text-[14.5px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] backdrop-blur-xl transition-all duration-200 hover:border-cyan-300/45 hover:bg-white/15"
                >
                  Open Dashboard
                </Link>
              </motion.div>

              {/* Compact glass capability pills */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.36 }}
                className="mt-9 flex flex-wrap items-center gap-3 border-t border-white/10 pt-6"
              >
                {[
                  { label: 'PDF Reading', sub: 'Page cited' },
                  { label: 'Risk Detection', sub: 'Low • Med • High' },
                  { label: 'Simple English', sub: 'No legal jargon' },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 backdrop-blur-md transition-colors hover:border-violet-300/35 hover:bg-white/15"
                  >
                    <p className="text-[13px] font-semibold text-white">{item.label}</p>
                    <p className="mt-0.5 text-[11px] text-violet-200/85">{item.sub}</p>
                  </div>
                ))}
              </motion.div>
            </div>

            {/* Animated illustration column */}
            <div className="lg:col-span-6">
              <HeroIllustration />
            </div>
          </div>
        </div>
      </section>

      <LightTrailDivider dark />

      {/* FEATURES SECTION */}
      <section id="features" className="relative bg-[#f8f9fd] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SlideUp className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center rounded-full bg-brand-100/80 px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-700">
              Platform Features
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
              Everything you need to decode complex loan terms
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Designed like a modern fintech SaaS product to make borrower protection intuitive,
              visual, and effortless.
            </p>
          </SlideUp>

          <StaggerContainer className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <StaggerItem key={feature.title}>
                  <motion.div
                    whileHover={{ y: -5, transition: { duration: 0.2 } }}
                    className="surface-card glow-card flex h-full flex-col p-6"
                  >
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl ring-1 ${feature.accent}`}
                    >
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="mt-5 text-base font-bold text-navy-900">{feature.title}</h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                      {feature.description}
                    </p>
                  </motion.div>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        </div>
      </section>

      <LightTrailDivider />

      {/* HOW IT WORKS SECTION */}
      <section id="how-it-works" className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SlideUp className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center rounded-full bg-navy-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-navy-700">
              How It Works
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
              From dense PDF to clear insights in three steps
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Upload any extractable PDF loan agreement and inspect real page-cited AI risk analysis.
            </p>
          </SlideUp>

          <StaggerContainer className="relative mt-14 grid gap-8 md:grid-cols-3">
            {/* Decorative connector line on desktop */}
            <div className="pointer-events-none absolute left-[18%] right-[18%] top-12 hidden h-0.5 bg-gradient-to-r from-brand-200 via-indigo-300 to-brand-200 md:block" />

            {HOW_IT_WORKS_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <StaggerItem key={item.step}>
                  <div className="glow-card relative flex h-full flex-col items-center rounded-3xl border border-slate-200/80 bg-slate-50/70 p-8 text-center backdrop-blur hover:bg-white">
                    <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-2xl bg-navy-900 text-white shadow-lg shadow-navy-900/20">
                      <Icon className="h-7 w-7 text-violet-300" />
                      <span className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-brand-gradient text-[11px] font-bold text-white shadow">
                        {item.step}
                      </span>
                    </div>
                    <h3 className="mt-6 text-lg font-bold text-navy-900">{item.title}</h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        </div>
      </section>

      <LightTrailDivider />

      {/* BENEFITS SECTION */}
      <section className="bg-[#f8f9fd] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <SlideUp className="lg:col-span-5">
              <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-700 ring-1 ring-emerald-200">
                Why Borrowers Love It
              </span>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
                Make informed borrowing decisions without guesswork
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                Loan agreements often bury crucial conditions inside dozens of pages of formal
                language. Loan Agreement Risk Reader highlights what matters most so you can ask
                your lender the right questions before signing.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link to="/upload" className="btn-primary">
                  Try Upload Interface
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/chatbot" className="btn-secondary">
                  Preview AI Chat
                </Link>
              </div>
            </SlideUp>

            <StaggerContainer className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
              {BENEFITS.map((benefit) => {
                const Icon = benefit.icon;
                return (
                  <StaggerItem key={benefit.title}>
                    <div className="surface-card glow-card h-full p-6">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="mt-4 text-base font-bold text-navy-900">{benefit.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {benefit.description}
                      </p>
                    </div>
                  </StaggerItem>
                );
              })}
            </StaggerContainer>
          </div>
        </div>
      </section>

      {/* ABOUT PROJECT SECTION */}
      <section id="about" className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <SlideUp>
            <div className="glow-card-dark relative overflow-hidden rounded-3xl bg-navy-gradient p-8 text-white shadow-elevated sm:p-12">
              <div className="bg-dot-grid-dark pointer-events-none absolute inset-0 opacity-25" />
              <NeuralNetworkAccent className="pointer-events-none absolute -bottom-6 -right-8 w-64 opacity-45" />
              <div className="relative grid gap-8 md:grid-cols-12 md:items-center">
                <div className="md:col-span-8">
                  <div className="flex items-center gap-3">
                    <FloatingDocumentShield className="hidden h-12 w-12 shrink-0 sm:inline-flex" />
                    <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-violet-200">
                      <Layers className="h-3.5 w-3.5" />
                      About This Final-Year Project
                    </div>
                  </div>
                  <h2 className="mt-4 text-2xl font-extrabold sm:text-3xl">
                    Built in structured phases for real-world clarity
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                    Loan Agreement Risk Reader combines a FastAPI + PyMuPDF backend with live{' '}
                    <strong className="text-white">Google Gemini AI</strong> structured analysis to
                    inspect uploaded loan PDFs page by page, highlight risky clauses with verbatim
                    evidence quotes, and explain complex terms in simple English.
                  </p>
                </div>
                <div className="flex flex-col gap-3 md:col-span-4 md:items-end">
                  <Link
                    to="/dashboard"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-navy-900 shadow-lg transition-all duration-200 hover:bg-brand-50 md:w-auto"
                  >
                    Open Workspace
                    <ArrowRight className="h-4 w-4 text-brand-600" />
                  </Link>
                  <p className="text-center text-xs text-slate-400 md:text-right">
                    No login required to try the workspace
                  </p>
                </div>
              </div>
            </div>
          </SlideUp>
        </div>
      </section>
    </PublicLayout>
  );
}
