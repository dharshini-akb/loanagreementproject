import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FileText,
  ListChecks,
  AlertTriangle,
  AlertCircle,
  ShieldCheck,
  UploadCloud,
  ArrowRight,
  Eye,
  EyeOff,
  FileSearch,
  MessageSquareText,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { PageTransition, EASE_SMOOTH } from '../components/MotionPrimitives';
import DemoBanner from '../components/DemoBanner';
import StatCard from '../components/StatCard';
import RiskBadge from '../components/RiskBadge';
import EmptyState from '../components/EmptyState';
import {
  DEMO_SUMMARY_STATS,
  DEMO_RISK_DISTRIBUTION,
  DEMO_DOCUMENTS,
} from '../services/demoData';
import { useDemoStore } from '../hooks/useDemoStore';

export default function DashboardPage() {
  const { showDemoData, setShowDemoData, lastSelectedFile } = useDemoStore();

  const stats = showDemoData
    ? DEMO_SUMMARY_STATS
    : { totalDocuments: 0, totalClauses: 0, highRisk: 0, mediumRisk: 0, lowRisk: 0 };

  const documents = showDemoData ? DEMO_DOCUMENTS : [];
  const barChartData = showDemoData
    ? DEMO_DOCUMENTS.map((doc) => ({
        name: doc.type.replace(' Loan', ''),
        High: doc.highRisk,
        Medium: doc.mediumRisk,
        Low: doc.lowRisk,
      }))
    : [];

  return (
    <PageTransition className="space-y-6">
      {/* Welcome header */}
      <div className="relative overflow-hidden rounded-3xl bg-navy-gradient p-6 text-white shadow-card sm:p-8">
        <div className="bg-dot-grid-dark pointer-events-none absolute inset-0 opacity-25" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-violet-300">
              Loan Agreement Risk Reader
            </p>
            <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Welcome back to your Workspace
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
              Review loan agreements, monitor high-risk clauses, and inspect plain-English
              explanations in one clean dashboard.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/upload"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-navy-900 shadow-md transition-all duration-200 hover:bg-brand-50 active:scale-[0.98]"
            >
              <UploadCloud className="h-4 w-4 text-brand-600" />
              Upload Document
            </Link>
            <Link
              to="/chatbot"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur transition-all duration-200 hover:bg-white/20"
            >
              <MessageSquareText className="h-4 w-4" />
              Ask AI Chat
            </Link>
          </div>
        </div>
      </div>

      {/* Clearly labelled Demo Mode / Empty State toggle banner */}
      <DemoBanner
        message={
          showDemoData
            ? 'Showing clearly labelled EXAMPLE DEMO DATA so you can preview dashboard charts and tables. These are not real analysis results.'
            : 'Currently showing the empty workspace state. Upload and analyse a PDF on the Risk Analysis page to inspect live Gemini results.'
        }
        action={
          <button
            type="button"
            onClick={() => setShowDemoData((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-brand-200 bg-white px-3.5 py-2 text-xs font-semibold text-brand-700 shadow-sm transition-colors hover:bg-brand-50"
          >
            {showDemoData ? (
              <>
                <EyeOff className="h-3.5 w-3.5" />
                Preview Empty State
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" />
                Show Demo Data
              </>
            )}
          </button>
        }
      />

      {/* Notification if user just selected a file on the Upload page */}
      {lastSelectedFile && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/80 px-4 py-3 text-sm text-emerald-900"
        >
          <div className="flex items-center gap-2.5">
            <FileText className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>
              Last selected locally: <strong>{lastSelectedFile.name}</strong> ({lastSelectedFile.sizeLabel})
              <span className="ml-1.5 text-xs text-emerald-700">— ready for Gemini AI analysis</span>
            </span>
          </div>
          <Link
            to="/analysis"
            className="text-xs font-bold text-emerald-800 underline underline-offset-2 hover:text-emerald-950"
          >
            Open Risk Analysis
          </Link>
        </motion.div>
      )}

      {/* KPI Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard
          label="Documents Analysed"
          value={stats.totalDocuments}
          sublabel={showDemoData ? 'Example agreements' : 'No PDFs analysed yet'}
          icon={FileText}
          accent="navy"
          isDemo={showDemoData}
          delay={0.02}
        />
        <StatCard
          label="Clauses Identified"
          value={stats.totalClauses}
          sublabel={showDemoData ? 'Across example PDFs' : 'Upload to inspect'}
          icon={ListChecks}
          accent="purple"
          isDemo={showDemoData}
          delay={0.06}
        />
        <StatCard
          label="High-Risk Clauses"
          value={stats.highRisk}
          sublabel={showDemoData ? 'Need close review' : 'Zero flagged'}
          icon={AlertTriangle}
          accent="red"
          isDemo={showDemoData}
          delay={0.1}
        />
        <StatCard
          label="Medium-Risk Clauses"
          value={stats.mediumRisk}
          sublabel={showDemoData ? 'Worth clarifying' : 'Zero flagged'}
          icon={AlertCircle}
          accent="amber"
          isDemo={showDemoData}
          delay={0.14}
        />
        <StatCard
          label="Low-Risk Clauses"
          value={stats.lowRisk}
          sublabel={showDemoData ? 'Standard terms' : 'Zero flagged'}
          icon={ShieldCheck}
          accent="emerald"
          isDemo={showDemoData}
          delay={0.18}
        />
      </div>

      {/* Charts section */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Donut Risk Distribution Chart */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, delay: 0.15, ease: EASE_SMOOTH }}
          className="surface-card flex flex-col p-6 lg:col-span-5"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-navy-900">Risk Distribution</h3>
              <p className="mt-0.5 text-xs text-slate-500">
                {showDemoData
                  ? 'Example breakdown by clause severity (UI Demo)'
                  : 'Will populate after document analysis'}
              </p>
            </div>
            {showDemoData && (
              <span className="rounded-md bg-brand-50 px-2 py-0.5 text-[10px] font-bold uppercase text-brand-700">
                Demo
              </span>
            )}
          </div>

          {showDemoData ? (
            <div className="mt-4 flex flex-1 flex-col items-center justify-center">
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={DEMO_RISK_DISTRIBUTION}
                      cx="50%"
                      cy="50%"
                      innerRadius={62}
                      outerRadius={88}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {DEMO_RISK_DISTRIBUTION.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} stroke="none" />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #e2e8f0',
                        boxShadow: '0 10px 25px -5px rgba(11,21,48,0.1)',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 grid w-full grid-cols-3 gap-2">
                {DEMO_RISK_DISTRIBUTION.map((item) => (
                  <div
                    key={item.name}
                    className="rounded-xl border border-slate-100 bg-slate-50/70 p-2.5 text-center"
                  >
                    <div className="flex items-center justify-center gap-1.5">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-[11px] font-semibold text-slate-600">
                        {item.name.replace(' Risk', '')}
                      </span>
                    </div>
                    <p className="mt-1 text-lg font-extrabold text-navy-900">{item.value}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <EmptyState
              icon={FileSearch}
              title="No chart data yet"
              description="Upload and analyse a loan agreement PDF on the Risk Analysis page to inspect live risk breakdowns."
              className="mt-5 flex-1 py-8"
            />
          )}
        </motion.div>

        {/* Stacked bar chart by example loan type */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, delay: 0.22, ease: EASE_SMOOTH }}
          className="surface-card flex flex-col p-6 lg:col-span-7"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-navy-900">Clause Risk by Agreement Type</h3>
              <p className="mt-0.5 text-xs text-slate-500">
                {showDemoData
                  ? 'Illustrative comparison across sample loan categories'
                  : 'Comparison chart awaits analysed documents'}
              </p>
            </div>
            {showDemoData && (
              <span className="rounded-md bg-brand-50 px-2 py-0.5 text-[10px] font-bold uppercase text-brand-700">
                Demo
              </span>
            )}
          </div>

          {showDemoData ? (
            <div className="mt-6 h-64 w-full flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barChartData} barSize={36}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#475569', fontSize: 12, fontWeight: 500 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748b', fontSize: 12 }}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      boxShadow: '0 10px 25px -5px rgba(11,21,48,0.1)',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="Low" stackId="a" fill="#10b981" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="Medium" stackId="a" fill="#f59e0b" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="High" stackId="a" fill="#ef4444" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState
              icon={ListChecks}
              title="No agreement comparisons yet"
              description="Upload and analyse multiple agreements to compare risky clauses across Home, Personal, Auto, and Education loans."
              className="mt-5 flex-1 py-8"
            />
          )}
        </motion.div>
      </div>

      {/* Recent document analysis table */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.42, delay: 0.28, ease: EASE_SMOOTH }}
        className="surface-card overflow-hidden"
      >
        <div className="flex flex-col gap-2 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-base font-bold text-navy-900">Recent Document Analysis</h3>
            <p className="mt-0.5 text-xs text-slate-500">
              {showDemoData
                ? 'Fictional sample entries illustrating the results layout'
                : 'No documents have been analysed yet'}
            </p>
          </div>
          <Link
            to="/analysis"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-600 hover:text-brand-700"
          >
            Open Risk Analysis
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {showDemoData ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3.5">Document</th>
                  <th className="px-4 py-3.5">Loan Type</th>
                  <th className="px-4 py-3.5">Clauses</th>
                  <th className="px-4 py-3.5">Overall Risk</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {documents.map((doc) => (
                  <tr
                    key={doc.id}
                    className="transition-colors hover:bg-brand-50/35"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-navy-50 text-navy-700">
                          <FileText className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-semibold text-navy-900">{doc.name}</p>
                          <p className="text-xs text-slate-500">
                            {doc.uploadedAt} • {doc.size}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-slate-600">{doc.type}</td>
                    <td className="px-4 py-4">
                      <span className="font-semibold text-navy-900">{doc.clausesCount}</span>
                      <span className="ml-1.5 text-xs text-slate-400">
                        ({doc.highRisk}H / {doc.mediumRisk}M / {doc.lowRisk}L)
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <RiskBadge level={doc.overallRisk} size="xs" />
                    </td>
                    <td className="px-4 py-4">
                      <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                        {doc.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        to="/analysis"
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-navy-800 transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
                      >
                        Inspect
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-6">
            <EmptyState
              icon={UploadCloud}
              title="Your analysis history is empty"
              description="Upload your first loan agreement PDF to run live Gemini analysis, or toggle Demo Example UI on the Risk Analysis page."
              action={
                <Link to="/upload" className="btn-primary">
                  <UploadCloud className="h-4 w-4" />
                  Upload Document
                </Link>
              }
            />
          </div>
        )}
      </motion.div>
    </PageTransition>
  );
}
