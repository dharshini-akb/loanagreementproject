import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ArrowRight, ShieldCheck } from 'lucide-react';
import Logo from '../components/Logo';

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'About', href: '#about' },
];

export default function PublicLayout({ children }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const handleNavClick = (e, href) => {
    if (href.startsWith('#')) {
      e.preventDefault();
      setMobileMenuOpen(false);
      const id = href.slice(1);
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  return (
    <div className="min-h-screen bg-white text-navy-900">
      {/* Floating glass pill navigation bar */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-6 sm:pt-4">
        <div
          className={`pointer-events-auto mx-auto flex h-[60px] max-w-6xl items-center justify-between gap-3 rounded-full px-4 transition-all duration-300 sm:h-[64px] sm:px-5 ${
            scrolled
              ? 'border border-slate-200/80 bg-white/85 shadow-[0_10px_35px_-12px_rgba(11,21,48,0.18)] backdrop-blur-xl'
              : 'border border-violet-300/20 bg-[#0b1530]/60 shadow-[0_12px_40px_-12px_rgba(6,12,31,0.7),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-2xl'
          }`}
        >
          <Link to="/" aria-label="LoanGuard AI Home" className="shrink-0">
            <Logo variant={scrolled ? 'dark' : 'light'} />
          </Link>

          {/* Desktop centered pill nav track */}
          <nav
            className={`hidden items-center gap-1 rounded-full p-1 md:flex ${
              scrolled
                ? 'border border-slate-200/70 bg-slate-100/80'
                : 'border border-white/10 bg-white/5'
            }`}
            aria-label="Primary navigation"
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.href)}
                className={`rounded-full px-4 py-1.5 text-[13.5px] font-medium transition-all duration-200 ${
                  scrolled
                    ? 'text-slate-600 hover:bg-white hover:text-navy-900 hover:shadow-sm'
                    : 'text-slate-200/90 hover:bg-white/10 hover:text-white'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Desktop actions */}
          <div className="hidden shrink-0 items-center gap-2 md:flex">
            <Link
              to="/dashboard"
              className={`rounded-full px-3.5 py-1.5 text-[13.5px] font-semibold transition-all duration-200 ${
                scrolled
                  ? 'text-navy-800 hover:bg-slate-100 hover:text-brand-700'
                  : 'text-slate-200 hover:bg-white/10 hover:text-white'
              }`}
            >
              Dashboard
            </Link>
            <Link
              to="/dashboard"
              className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-brand-600 via-indigo-600 to-cyan-500 py-1.5 pl-4 pr-1.5 text-[13.5px] font-semibold text-white shadow-[0_6px_22px_-6px_rgba(124,58,237,0.65)] ring-1 ring-white/25 transition-all duration-200 hover:scale-[1.03] hover:shadow-[0_8px_28px_-6px_rgba(56,189,248,0.55)] active:scale-[0.98]"
            >
              <span>Get Started</span>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-brand-700 transition-transform duration-200 group-hover:translate-x-0.5">
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          </div>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors md:hidden ${
              scrolled
                ? 'text-navy-900 hover:bg-slate-100'
                : 'border border-white/15 bg-white/10 text-white hover:bg-white/20'
            }`}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile menu dropdown */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="pointer-events-auto mx-auto mt-2 max-w-6xl overflow-hidden rounded-3xl border border-slate-200/80 bg-white/95 shadow-xl backdrop-blur-xl md:hidden"
            >
              <div className="space-y-1 p-3">
                {NAV_LINKS.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    onClick={(e) => handleNavClick(e, item.href)}
                    className="block rounded-2xl px-4 py-2.5 text-[14px] font-medium text-navy-800 hover:bg-brand-50 hover:text-brand-700"
                  >
                    {item.label}
                  </a>
                ))}
                <div className="pt-2">
                  <Link
                    to="/dashboard"
                    className="group flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-brand-600 via-indigo-600 to-cyan-500 py-2.5 text-[14px] font-semibold text-white shadow-md"
                  >
                    <span>Get Started</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main page content */}
      <main>{children}</main>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 bg-navy-950 text-slate-300">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <Logo variant="light" />
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
                Loan Agreement Risk Reader is a final-year GenAI project designed to help
                everyday borrowers spot potentially risky loan clauses and understand fine print in
                clear, simple English.
              </p>
              <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-violet-200">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                Live Gemini AI Risk Analysis
              </div>
            </div>

            <div className="md:col-span-2 md:col-start-7">
              <h4 className="text-xs font-bold uppercase tracking-wider text-white">Navigation</h4>
              <ul className="mt-4 space-y-2.5 text-sm">
                {NAV_LINKS.map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      onClick={(e) => handleNavClick(e, item.href)}
                      className="text-slate-400 transition-colors hover:text-white"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-white">Workspace</h4>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link to="/dashboard" className="text-slate-400 transition-colors hover:text-white">
                    Dashboard Overview
                  </Link>
                </li>
                <li>
                  <Link to="/upload" className="text-slate-400 transition-colors hover:text-white">
                    Upload Agreement
                  </Link>
                </li>
                <li>
                  <Link to="/analysis" className="text-slate-400 transition-colors hover:text-white">
                    Risk Analysis
                  </Link>
                </li>
                <li>
                  <Link to="/chatbot" className="text-slate-400 transition-colors hover:text-white">
                    Ask AI Assistant
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
            <p>© {new Date().getFullYear()} Loan Agreement Risk Reader. Final-Year GenAI Project.</p>
            <p className="text-center sm:text-right">
              Educational AI analysis only — not legal or financial advice.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
