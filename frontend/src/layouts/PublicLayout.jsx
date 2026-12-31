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
      {/* Sticky glass navigation bar */}
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'border-b border-slate-200/70 bg-white/85 shadow-sm backdrop-blur-xl'
            : 'border-b border-white/10 bg-navy-950/35 backdrop-blur-md'
        }`}
      >
        <div className="mx-auto flex h-[70px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" aria-label="LoanGuard AI Home">
            <Logo variant={scrolled ? 'dark' : 'light'} />
          </Link>

          {/* Desktop links */}
          <nav className="hidden items-center gap-1.5 md:flex" aria-label="Primary navigation">
            {NAV_LINKS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.href)}
                className={`rounded-lg px-3.5 py-2 text-[14px] font-medium tracking-[-0.005em] transition-colors ${
                  scrolled
                    ? 'text-slate-600 hover:bg-slate-100 hover:text-navy-900'
                    : 'text-slate-200 hover:bg-white/10 hover:text-white'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Desktop actions */}
          <div className="hidden items-center gap-4 md:flex">
            <Link
              to="/dashboard"
              className={`text-[14px] font-semibold transition-colors ${
                scrolled
                  ? 'text-navy-800 hover:text-brand-600'
                  : 'text-slate-200 hover:text-white'
              }`}
            >
              Dashboard
            </Link>
            <Link to="/dashboard" className="btn-primary py-2.5 text-[14px]">
              Get Started
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className={`flex h-9 w-9 items-center justify-center rounded-lg md:hidden ${
              scrolled
                ? 'text-navy-900 hover:bg-slate-100'
                : 'text-white hover:bg-white/10'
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
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22 }}
              className="overflow-hidden border-t border-slate-200/70 bg-white md:hidden"
            >
              <div className="space-y-1 px-4 py-4">
                {NAV_LINKS.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    onClick={(e) => handleNavClick(e, item.href)}
                    className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-navy-800 hover:bg-brand-50 hover:text-brand-700"
                  >
                    {item.label}
                  </a>
                ))}
                <div className="pt-2">
                  <Link to="/dashboard" className="btn-primary w-full justify-center">
                    Get Started
                    <ArrowRight className="h-4 w-4" />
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
