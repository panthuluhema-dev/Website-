import React from 'react';
import {
  Briefcase,
  Scale,
  Landmark,
  ShieldAlert,
  AlertTriangle,
  Calendar,
  IndianRupee,
  TrendingUp,
  Clock,
  CheckCircle2,
  FileText,
  Plus,
  ArrowRight,
  ExternalLink,
  Users,
  ChevronRight,
  Shield,
  Activity,
  FileCheck,
} from 'lucide-react';
import { useNPA } from '../../context/NPAContext';
import {
  computeDashboardMetrics,
  formatINR,
  formatINRCompact,
  isOverdue,
  isToday,
} from '../../utils/calculations';

export const DashboardView: React.FC = () => {
  const {
    cases,
    followUps,
    hearings,
    auditLogs,
    navigateTo,
    navigateToCase,
    setNewCaseModalOpen,
    setNewFollowUpModalOpen,
    setRecordRecoveryModalOpen,
    setNewHearingModalOpen,
  } = useNPA();

  const metrics = computeDashboardMetrics(cases, followUps, hearings);

  // Critical urgent follow-ups
  const urgentFollowUps = followUps
    .filter((f) => !f.isCompleted && (isOverdue(f.dueDate) || isToday(f.dueDate)))
    .slice(0, 5);

  // Upcoming hearings
  const nextHearings = hearings
    .filter((h) => h.status === 'Scheduled')
    .slice(0, 5);

  // Priority counts
  const criticalCount = cases.filter((c) => c.priority === 'Critical').length;
  const highCount = cases.filter((c) => c.priority === 'High').length;
  const mediumCount = cases.filter((c) => c.priority === 'Medium').length;
  const lowCount = cases.filter((c) => c.priority === 'Low').length;

  return (
    <div className="w-full px-6 lg:px-8 py-6 space-y-6">
      {/* Top Banner / Welcome & Quick Action Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs relative overflow-hidden">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="px-2.5 py-0.5 rounded text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                PORTFOLIO OVERSIGHT
              </span>
              <span className="text-xs text-slate-500 font-medium">
                Real-Time Statutory & Legal Recovery Register
              </span>
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-1.5">
              NPA Recovery & Legal Case Management
            </h1>
            <p className="text-sm text-slate-600 mt-1 max-w-2xl leading-relaxed">
              Monitoring 32 high-value NPA recovery accounts across DRT Tribunals, NCLT Insolvency benches, and Securitisation (DRT SA) proceedings.
            </p>
          </div>

          {/* Quick Action Button Strip */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setNewCaseModalOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add New Case</span>
            </button>
            <button
              onClick={() => setNewFollowUpModalOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-semibold rounded-lg border border-amber-200 transition-colors"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
              <span>Log Follow-up</span>
            </button>
            <button
              onClick={() => setRecordRecoveryModalOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs font-semibold rounded-lg border border-emerald-200 transition-colors"
            >
              <IndianRupee className="w-3.5 h-3.5 text-emerald-600" />
              <span>Record Recovery</span>
            </button>
            <button
              onClick={() => setNewHearingModalOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-purple-50 hover:bg-purple-100 text-purple-900 text-xs font-semibold rounded-lg border border-purple-200 transition-colors"
            >
              <Calendar className="w-3.5 h-3.5 text-purple-600" />
              <span>Schedule Hearing</span>
            </button>
            <button
              onClick={() => navigateTo('reports')}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg border border-slate-200 transition-colors"
            >
              <FileCheck className="w-3.5 h-3.5 text-slate-600" />
              <span>Generate Report</span>
            </button>
          </div>
        </div>
      </div>

      {/* Overdue Follow-ups Alert Strip if any */}
      {metrics.overdueFollowUps > 0 && (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-rose-100 text-rose-700 border border-rose-200 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-rose-900">
                {metrics.overdueFollowUps} Overdue Follow-ups Requiring Immediate Contact
              </h3>
              <p className="text-xs text-rose-700 mt-0.5">
                Critical advocate deadlines, OTS reminders, and tribunal order compliances are past due date.
              </p>
            </div>
          </div>
          <button
            onClick={() => navigateTo('followups')}
            className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-lg transition-colors shrink-0 shadow-xs"
          >
            Review Overdue ({metrics.overdueFollowUps})
          </button>
        </div>
      )}

      {/* Row 1: Core Financial Portfolio Metrics (All in INR Cr / Lakh) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Outstanding */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 relative overflow-hidden hover:border-slate-300 shadow-xs transition-all">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold tracking-wider uppercase">Total Outstanding</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center">
              <IndianRupee className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 font-mono mt-3 tabular-nums">
            {formatINRCompact(metrics.totalOutstanding)}
          </div>
          <div className="flex items-center justify-between text-xs text-slate-500 mt-2 pt-2 border-t border-slate-100">
            <span>Principal: <strong className="text-slate-800 font-mono">{formatINRCompact(metrics.totalPrincipal)}</strong></span>
            <span>Int.: <strong className="text-slate-800 font-mono">{formatINRCompact(metrics.totalInterest)}</strong></span>
          </div>
        </div>

        {/* Total Recovered */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 relative overflow-hidden hover:border-slate-300 shadow-xs transition-all">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold tracking-wider uppercase">Total Recovered</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-emerald-700 font-mono mt-3 tabular-nums">
            {formatINRCompact(metrics.totalRecovered)}
          </div>
          <div className="flex items-center justify-between text-xs text-slate-500 mt-2 pt-2 border-t border-slate-100">
            <span>Overall Recovery Rate:</span>
            <span className="font-bold text-emerald-700 font-mono">{metrics.recoveryPercentage}%</span>
          </div>
        </div>

        {/* Remaining Outstanding */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 relative overflow-hidden hover:border-slate-300 shadow-xs transition-all">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold tracking-wider uppercase">Remaining Balance</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-amber-800 font-mono mt-3 tabular-nums">
            {formatINRCompact(metrics.remainingOutstanding)}
          </div>
          <div className="flex items-center justify-between text-xs text-slate-500 mt-2 pt-2 border-t border-slate-100">
            <span>Unrecovered Portfolio:</span>
            <span className="font-mono text-slate-800 font-semibold">{(100 - metrics.recoveryPercentage).toFixed(2)}%</span>
          </div>
        </div>

        {/* Cases Requiring Action */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 relative overflow-hidden hover:border-slate-300 shadow-xs transition-all">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold tracking-wider uppercase">Active Legal Matters</span>
            <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center">
              <Scale className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-purple-900 font-mono mt-3 tabular-nums">
            {metrics.activeCases} <span className="text-sm font-normal text-slate-500">/ {metrics.totalCases}</span>
          </div>
          <div className="flex items-center justify-between text-xs text-slate-500 mt-2 pt-2 border-t border-slate-100">
            <span>Hearings in 7 Days:</span>
            <span className="font-bold text-purple-700 font-mono">{metrics.upcomingHearings}</span>
          </div>
        </div>
      </div>

      {/* Row 2: Tribunal & Category Breakdown Pills */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <button
          onClick={() => navigateTo('cases-drt')}
          className="p-3.5 bg-white border border-slate-200 hover:border-blue-400 rounded-xl text-left transition-all shadow-xs group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-600 uppercase">DRT (OA/RC)</span>
            <Scale className="w-3.5 h-3.5 text-blue-600" />
          </div>
          <div className="text-xl font-bold text-slate-900 mt-1.5 font-mono tabular-nums">
            {metrics.totalDRT}
          </div>
          <span className="text-[10px] text-blue-600 font-medium group-hover:underline block mt-0.5">
            View DRT register →
          </span>
        </button>

        <button
          onClick={() => navigateTo('cases-nclt')}
          className="p-3.5 bg-white border border-slate-200 hover:border-indigo-400 rounded-xl text-left transition-all shadow-xs group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-600 uppercase">NCLT (IBC)</span>
            <Landmark className="w-3.5 h-3.5 text-indigo-600" />
          </div>
          <div className="text-xl font-bold text-slate-900 mt-1.5 font-mono tabular-nums">
            {metrics.totalNCLT}
          </div>
          <span className="text-[10px] text-indigo-600 font-medium group-hover:underline block mt-0.5">
            View IBC petitions →
          </span>
        </button>

        <button
          onClick={() => navigateTo('cases-drtsa')}
          className="p-3.5 bg-white border border-slate-200 hover:border-rose-400 rounded-xl text-left transition-all shadow-xs group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-600 uppercase">DRT SA (Sec 17)</span>
            <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
          </div>
          <div className="text-xl font-bold text-slate-900 mt-1.5 font-mono tabular-nums">
            {metrics.totalDRTSA}
          </div>
          <span className="text-[10px] text-rose-600 font-medium group-hover:underline block mt-0.5">
            View SARFAESI SAs →
          </span>
        </button>

        <button
          onClick={() => navigateTo('cases-pending')}
          className="p-3.5 bg-white border border-slate-200 hover:border-amber-400 rounded-xl text-left transition-all shadow-xs group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-600 uppercase">Pending Cases</span>
            <Clock className="w-3.5 h-3.5 text-amber-600" />
          </div>
          <div className="text-xl font-bold text-slate-900 mt-1.5 font-mono tabular-nums">
            {metrics.pendingCases}
          </div>
          <span className="text-[10px] text-amber-700 font-medium group-hover:underline block mt-0.5">
            Pending filings →
          </span>
        </button>

        <button
          onClick={() => navigateTo('followups')}
          className="p-3.5 bg-white border border-slate-200 hover:border-emerald-400 rounded-xl text-left transition-all shadow-xs group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-600 uppercase">Follow-ups Today</span>
            <AlertTriangle className="w-3.5 h-3.5 text-emerald-600" />
          </div>
          <div className="text-xl font-bold text-slate-900 mt-1.5 font-mono tabular-nums">
            {metrics.followUpsToday}
          </div>
          <span className="text-[10px] text-emerald-700 font-medium group-hover:underline block mt-0.5">
            Open daily queue →
          </span>
        </button>

        <button
          onClick={() => navigateTo('cases-all')}
          className="p-3.5 bg-white border border-slate-200 hover:border-slate-400 rounded-xl text-left transition-all shadow-xs group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-600 uppercase">Closed / Settled</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />
          </div>
          <div className="text-xl font-bold text-slate-900 mt-1.5 font-mono tabular-nums">
            {metrics.closedCases}
          </div>
          <span className="text-[10px] text-teal-700 font-medium group-hover:underline block mt-0.5">
            Resolved accounts →
          </span>
        </button>
      </div>

      {/* Row 3: Recovery Progress Bar & Portfolio Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recovery Progress Visual Card */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Financial Recovery vs Outstanding Target
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Aggregate across all 32 portfolio debt accounts
              </p>
            </div>
            <span className="text-xs font-mono font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded">
              {metrics.recoveryPercentage}% RECOVERED
            </span>
          </div>

          {/* Large Multi-Segment Bar */}
          <div className="space-y-2">
            <div className="w-full bg-slate-100 h-6 rounded-lg overflow-hidden flex p-0.5 border border-slate-200">
              <div
                style={{ width: `${Math.min(100, Math.max(5, metrics.recoveryPercentage))}%` }}
                className="bg-emerald-600 h-full rounded-l transition-all duration-500 flex items-center justify-end pr-2 text-[10px] font-bold text-white font-mono"
              >
                {metrics.recoveryPercentage > 10 ? `${metrics.recoveryPercentage}%` : ''}
              </div>
              <div
                style={{ width: `${100 - Math.min(100, Math.max(5, metrics.recoveryPercentage))}%` }}
                className="bg-slate-200 h-full rounded-r transition-all duration-500"
              />
            </div>

            <div className="grid grid-cols-3 text-xs pt-2 text-slate-600 font-mono">
              <div>
                <span className="block text-[10px] uppercase text-slate-500 font-medium">Total Sanctioned / Debt</span>
                <span className="text-sm font-bold text-slate-900">{formatINR(metrics.totalOutstanding)}</span>
              </div>
              <div className="text-center">
                <span className="block text-[10px] uppercase text-slate-500 font-medium">Recovered to Date</span>
                <span className="text-sm font-bold text-emerald-700">{formatINR(metrics.totalRecovered)}</span>
              </div>
              <div className="text-right">
                <span className="block text-[10px] uppercase text-slate-500 font-medium">Net Remaining</span>
                <span className="text-sm font-bold text-amber-800">{formatINR(metrics.remainingOutstanding)}</span>
              </div>
            </div>
          </div>

          {/* Priority Distribution Chips */}
          <div className="mt-6 pt-4 border-t border-slate-100">
            <div className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
              Portfolio Priority Categorization
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200">
                <div className="text-[10px] text-rose-700 font-bold uppercase">Critical Priority</div>
                <div className="text-lg font-bold text-rose-800 font-mono mt-0.5">{criticalCount} Cases</div>
              </div>
              <div className="p-3 rounded-lg bg-amber-50 border border-amber-200">
                <div className="text-[10px] text-amber-700 font-bold uppercase">High Priority</div>
                <div className="text-lg font-bold text-amber-800 font-mono mt-0.5">{highCount} Cases</div>
              </div>
              <div className="p-3 rounded-lg bg-blue-50 border border-blue-200">
                <div className="text-[10px] text-blue-700 font-bold uppercase">Medium Priority</div>
                <div className="text-lg font-bold text-blue-800 font-mono mt-0.5">{mediumCount} Cases</div>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <div className="text-[10px] text-slate-600 font-bold uppercase">Low / Under Review</div>
                <div className="text-lg font-bold text-slate-800 font-mono mt-0.5">{lowCount} Cases</div>
              </div>
            </div>
          </div>
        </div>

        {/* Category Breakdown Donut / Stats */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-1">
              Case Tribunal Distribution
            </h2>
            <p className="text-xs text-slate-500 mb-4">
              Categorised proceedings across statutory jurisdictions
            </p>

            <div className="space-y-3.5">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-700 font-medium">DRT Original Applications</span>
                  <span className="font-mono font-bold text-slate-900">{metrics.totalDRT} ({((metrics.totalDRT / metrics.totalCases) * 100).toFixed(0)}%)</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-blue-600 h-full" style={{ width: `${(metrics.totalDRT / metrics.totalCases) * 100}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-700 font-medium">NCLT Corporate Insolvency (IBC)</span>
                  <span className="font-mono font-bold text-slate-900">{metrics.totalNCLT} ({((metrics.totalNCLT / metrics.totalCases) * 100).toFixed(0)}%)</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-indigo-600 h-full" style={{ width: `${(metrics.totalNCLT / metrics.totalCases) * 100}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-700 font-medium">DRT SA (SARFAESI Section 17)</span>
                  <span className="font-mono font-bold text-slate-900">{metrics.totalDRTSA} ({((metrics.totalDRTSA / metrics.totalCases) * 100).toFixed(0)}%)</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-rose-600 h-full" style={{ width: `${(metrics.totalDRTSA / metrics.totalCases) * 100}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-700 font-medium">Pre-Litigation / Pending Review</span>
                  <span className="font-mono font-bold text-slate-900">{metrics.pendingCases} ({((metrics.pendingCases / metrics.totalCases) * 100).toFixed(0)}%)</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-amber-500 h-full" style={{ width: `${(metrics.pendingCases / metrics.totalCases) * 100}%` }} />
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-slate-100 flex justify-between items-center text-xs">
            <span className="text-slate-500 font-medium">Total Portfolio:</span>
            <span className="font-bold text-slate-900 font-mono">{metrics.totalCases} ACCOUNTS</span>
          </div>
        </div>
      </div>

      {/* Row 4: Two Column Lists: Upcoming Hearings & Urgent Follow-up Call Sheet */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Hearings */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center">
                <Calendar className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  Upcoming Tribunal Hearings
                </h3>
                <p className="text-xs text-slate-500">Scheduled list before Presiding Officers & NCLT Benches</p>
              </div>
            </div>
            <button
              onClick={() => navigateTo('hearings')}
              className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1 font-semibold"
            >
              <span>Calendar</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {nextHearings.map((h) => (
              <div
                key={h.id}
                onClick={() => navigateToCase(h.caseId)}
                className="py-3 cursor-pointer group hover:bg-slate-50 px-2 rounded-lg transition-colors flex items-start justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900 group-hover:text-blue-600">
                      {h.borrowerName}
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-100 text-slate-700 border border-slate-200">
                      {h.caseCategory}
                    </span>
                  </div>
                  <div className="text-xs text-slate-600 mt-0.5">
                    {h.caseNumber} • <span className="text-slate-800 font-medium">{h.tribunalName.split('(')[0]}</span>
                  </div>
                  <div className="text-[11px] text-purple-700 mt-1 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-600" />
                    <span>Purpose: {h.hearingPurpose}</span>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-xs font-mono font-bold text-purple-800">
                    {h.hearingDate}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">{h.hearingTime}</div>
                  <div className="text-[10px] text-slate-600 font-medium mt-1">Adv. {h.advocateName.split(' ')[1]}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Immediate Follow-ups & Reminders */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  Urgent Follow-ups & Actions
                </h3>
                <p className="text-xs text-slate-500">Borrower communications, OTS check-ins, advocate calls</p>
              </div>
            </div>
            <button
              onClick={() => navigateTo('followups')}
              className="text-xs text-amber-700 hover:text-amber-800 flex items-center gap-1 font-semibold"
            >
              <span>All ({followUps.filter(f => !f.isCompleted).length})</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {urgentFollowUps.map((f) => {
              const overdueFlag = isOverdue(f.dueDate);
              return (
                <div
                  key={f.id}
                  onClick={() => navigateToCase(f.caseId)}
                  className="py-3 cursor-pointer group hover:bg-slate-50 px-2 rounded-lg transition-colors flex items-start justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900 group-hover:text-blue-600">
                        {f.borrowerName}
                      </span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-50 text-amber-800 border border-amber-200">
                        {f.category}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-1">
                      {f.remarks}
                    </p>
                    <div className="text-[10px] text-slate-500 mt-1">
                      Officer: <span className="text-slate-800 font-medium">{f.assignedOfficer}</span>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span
                      className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                        overdueFlag
                          ? 'bg-rose-100 text-rose-800 border border-rose-200'
                          : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      }`}
                    >
                      {overdueFlag ? `OVERDUE (${f.dueDate})` : `TODAY ${f.dueTime}`}
                    </span>
                    <span className="text-[10px] text-slate-500 block mt-1">
                      Priority: {f.priority}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Row 5: Recent Audit Trail Feed */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-slate-500" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Live Audit Trail & System Activity
            </h3>
          </div>
          <button
            onClick={() => navigateTo('audit-logs')}
            className="text-xs text-blue-600 hover:underline font-medium"
          >
            Full Audit Log ({auditLogs.length} events)
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {auditLogs.slice(0, 3).map((log) => (
            <div key={log.id} className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs">
              <div className="flex items-center justify-between text-slate-600">
                <span className="font-bold text-slate-900">{log.action}</span>
                <span className="font-mono text-[10px] text-slate-500">{log.timestamp.split(' ')[1]}</span>
              </div>
              <p className="text-slate-600 mt-1 line-clamp-2 text-[11px] leading-relaxed">
                {log.details}
              </p>
              <div className="mt-2 text-[10px] text-slate-500 flex items-center justify-between">
                <span>By: <strong className="text-slate-700">{log.user}</strong></span>
                <span className="px-1.5 py-0.2 rounded bg-slate-200 text-slate-700 font-mono font-medium">{log.module}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
