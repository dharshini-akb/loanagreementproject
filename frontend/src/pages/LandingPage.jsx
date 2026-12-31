import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Sparkles,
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
        {/* Subtle decorative background */}
        <div className="bg-dot-grid-dark pointer-events-none absolute inset-0 opacity-35" />
        <div className="pointer-events-none absolute -left-32 top-20 h-96 w-96 rounded-full bg-brand-600/25 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 bottom-10 h-80 w-80 rounded-full bg-indigo-500/25 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-12">
            {/* Hero text column */}
            <div className="lg:col-span-6">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: EASE_SMOOTH }}
                className="inline-flex items-center gap-2 rounded-full border border-violet-300/25 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-violet-200 backdrop-blur-md"
              >
                <Sparkles className="h-3.5 w-3.5 text-violet-300" />
                Loan Agreement Risk Reader • Gemini AI Powered
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.08, ease: EASE_SMOOTH }}
                className="mt-6 text-4xl font-extrabold leading-[1.12] tracking-tight sm:text-5xl lg:text-[3.4rem]"
              >
                Understand Your{' '}
                <span className="text-gradient-light">Loan Agreement</span> Before You Sign.
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.16, ease: EASE_SMOOTH }}
                className="mt-6 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg"
              >
                An AI-powered platform that analyses loan agreements, identifies potentially risky
                clauses and explains complex loan conditions in simple English.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.24, ease: EASE_SMOOTH }}
                className="mt-8 flex flex-wrap items-center gap-3.5"
              >
                <Link
                  to="/dashboard"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-gradient px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand-600/35 transition-all duration-200 hover:scale-[1.02] hover:brightness-110 active:scale-[0.98]"
                >
                  Open Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/analysis"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition-all duration-200 hover:bg-white/20"
                >
                  View Demo Analysis
                </Link>
              </motion.div>

              {/* Compact trust highlights */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.36 }}
                className="mt-10 grid grid-cols-3 gap-4 border-t border-white/10 pt-6 sm:max-w-lg"
              >
                <div>
                  <p className="text-xl font-bold text-white">3 Levels</p>
                  <p className="text-xs text-slate-400">Low, Med & High risk</p>
                </div>
                <div>
                  <p className="text-xl font-bold text-white">Plain English</p>
                  <p className="text-xs text-slate-400">No legal jargon</p>
                </div>
                <div>
                  <p className="text-xl font-bold text-white">Page Cited</p>
                  <p className="text-xs text-slate-400">Source text linked</p>
                </div>
              </motion.div>
            </div>

            {/* Animated illustration column */}
            <div className="lg:col-span-6">
              <HeroIllustration />
            </div>
          </div>
        </div>
      </section>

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
                    className="surface-card flex h-full flex-col p-6 transition-shadow duration-200 hover:shadow-elevated"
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
                  <div className="relative flex h-full flex-col items-center rounded-3xl border border-slate-200/80 bg-slate-50/60 p-8 text-center transition-all duration-200 hover:border-brand-200 hover:bg-white hover:shadow-card">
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
                    <div className="surface-card h-full p-6 transition-all duration-200 hover:border-brand-200 hover:shadow-card">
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
            <div className="relative overflow-hidden rounded-3xl bg-navy-gradient p-8 text-white shadow-elevated sm:p-12">
              <div className="bg-dot-grid-dark pointer-events-none absolute inset-0 opacity-25" />
              <div className="relative grid gap-8 md:grid-cols-12 md:items-center">
                <div className="md:col-span-8">
                  <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-violet-200">
                    <Layers className="h-3.5 w-3.5" />
                    About This Final-Year Project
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
