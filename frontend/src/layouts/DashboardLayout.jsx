import { NavLink, Link, Outlet, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  UploadCloud,
  FileSearch,
  MessageSquareText,
  Home,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  Sparkles,
} from 'lucide-react';
import Logo from '../components/Logo';
import { useSidebar } from '../hooks/useSidebar';
import { EASE_SMOOTH } from '../components/MotionPrimitives';

const SIDEBAR_ITEMS = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Upload Document', to: '/upload', icon: UploadCloud },
  { label: 'Risk Analysis', to: '/analysis', icon: FileSearch },
  { label: 'AI Chatbot', to: '/chatbot', icon: MessageSquareText },
];

const PAGE_TITLES = {
  '/dashboard': { title: 'Dashboard', subtitle: 'Overview of your loan agreement workspace' },
  '/upload': { title: 'Upload Document', subtitle: 'Upload a PDF agreement for text extraction and AI risk analysis' },
  '/analysis': { title: 'Risk Analysis', subtitle: 'Clause-by-clause Gemini AI risk analysis of your loan agreement' },
  '/chatbot': { title: 'AI Chatbot', subtitle: 'Ask About Your Loan Agreement (Preview)' },
};

export default function DashboardLayout() {
  const { isCollapsed, isMobileOpen, toggleCollapse, toggleMobile, closeMobile } = useSidebar();
  const location = useLocation();
  const pageMeta = PAGE_TITLES[location.pathname] || PAGE_TITLES['/dashboard'];

  const renderNavLinks = (collapsed = false, onNavigate = undefined) => (
    <nav className="flex-1 space-y-1.5 px-3 py-4" aria-label="Dashboard sidebar">
      {!collapsed && (
        <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">
          Workspace
        </p>
      )}
      {SIDEBAR_ITEMS.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            title={collapsed ? item.label : undefined}
            className={({ isActive }) =>
              `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                collapsed ? 'justify-center' : ''
              } ${
                isActive
                  ? 'bg-gradient-to-r from-brand-600/90 to-indigo-600/90 text-white shadow-md shadow-brand-900/30'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  className={`h-5 w-5 shrink-0 transition-transform duration-200 group-hover:scale-105 ${
                    isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'
                  }`}
                />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-[#f5f7fc] text-navy-900">
      {/* Desktop collapsible sidebar */}
      <motion.aside
        animate={{ width: isCollapsed ? 80 : 264 }}
        transition={{ duration: 0.28, ease: EASE_SMOOTH }}
        className="sticky top-0 hidden h-screen shrink-0 flex-col border-r border-white/10 bg-navy-gradient text-white shadow-xl lg:flex"
      >
        {/* Brand header */}
        <div
          className={`flex h-16 items-center border-b border-white/10 px-4 ${
            isCollapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          <Link to="/" aria-label="Back to Landing Page">
            <Logo variant="light" collapsed={isCollapsed} />
          </Link>
        </div>

        {/* Navigation links */}
        {renderNavLinks(isCollapsed)}

        {/* Live AI status card + Home link */}
        <div className="border-t border-white/10 p-3">
          {!isCollapsed && (
            <div className="mb-3 rounded-xl border border-brand-400/25 bg-brand-500/15 p-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-violet-200">
                <Sparkles className="h-3.5 w-3.5 text-violet-300" />
                Live Gemini Analysis
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                PDF upload, PyMuPDF extraction, and Gemini AI risk analysis are active.
              </p>
            </div>
          )}

          <Link
            to="/"
            title={isCollapsed ? 'Landing Page' : undefined}
            className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white ${
              isCollapsed ? 'justify-center' : ''
            }`}
          >
            <Home className="h-4 w-4 shrink-0 text-slate-400" />
            {!isCollapsed && <span>Back to Home</span>}
          </Link>

          <button
            type="button"
            onClick={toggleCollapse}
            className={`mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium text-slate-400 transition-colors hover:bg-white/10 hover:text-white ${
              isCollapsed ? 'justify-center' : ''
            }`}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? (
              <PanelLeftOpen className="h-4 w-4 shrink-0" />
            ) : (
              <>
                <PanelLeftClose className="h-4 w-4 shrink-0" />
                <span>Collapse Sidebar</span>
              </>
            )}
          </button>
        </div>
      </motion.aside>

      {/* Mobile slide-over sidebar */}
      <AnimatePresence>
        {isMobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeMobile}
              className="fixed inset-0 bg-navy-950/60 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.28, ease: EASE_SMOOTH }}
              className="relative z-10 flex w-72 max-w-[82vw] flex-col bg-navy-gradient text-white shadow-2xl"
            >
              <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
                <Link to="/" onClick={closeMobile}>
                  <Logo variant="light" />
                </Link>
                <button
                  type="button"
                  onClick={closeMobile}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-white"
                  aria-label="Close sidebar"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {renderNavLinks(false, closeMobile)}
              <div className="border-t border-white/10 p-3">
                <Link
                  to="/"
                  onClick={closeMobile}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/10 hover:text-white"
                >
                  <Home className="h-4 w-4" />
                  Back to Home
                </Link>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main content area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={toggleMobile}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-navy-800 shadow-sm hover:bg-slate-50 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-base font-bold text-navy-900 sm:text-lg">
                {pageMeta.title}
              </h1>
              <p className="hidden truncate text-xs text-slate-500 sm:block">
                {pageMeta.subtitle}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Gemini AI Enabled
            </span>
            <Link to="/upload" className="btn-primary px-3.5 py-2 text-xs sm:px-4 sm:text-sm">
              <UploadCloud className="h-4 w-4" />
              <span className="hidden sm:inline">Upload PDF</span>
              <span className="sm:hidden">Upload</span>
            </Link>
          </div>
        </header>

        {/* Animated route content */}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
