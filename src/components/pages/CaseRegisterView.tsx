import React, { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  Plus,
  Scale,
  Landmark,
  ShieldAlert,
  Clock,
  Eye,
  IndianRupee,
  Calendar,
  AlertTriangle,
  ChevronDown,
  ArrowUpDown,
  CheckCircle2,
  Trash2,
  ExternalLink,
} from 'lucide-react';
import { useNPA } from '../../context/NPAContext';
import { LegalCase, CaseCategory, CaseStatus, CasePriority } from '../../types';
import { formatINRCompact, formatINR } from '../../utils/calculations';

interface CaseRegisterViewProps {
  forcedCategory?: CaseCategory | 'PENDING';
  title?: string;
  description?: string;
}

export const CaseRegisterView: React.FC<CaseRegisterViewProps> = ({
  forcedCategory,
  title,
  description,
}) => {
  const {
    cases,
    navigateToCase,
    setNewCaseModalOpen,
    setNewFollowUpModalOpen,
    setRecordRecoveryModalOpen,
    deleteCase,
    currentUser,
  } = useNPA();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');
  const [bankFilter, setBankFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'outstanding' | 'recovery' | 'hearing' | 'date'>('outstanding');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  // Filter cases
  const filteredCases = useMemo(() => {
    return cases.filter((c) => {
      // Category filter
      if (forcedCategory) {
        if (forcedCategory === 'PENDING') {
          if (c.caseCategory !== 'PENDING' && c.status !== 'Pending') return false;
        } else if (c.caseCategory !== forcedCategory) {
          return false;
        }
      }

      // Status filter
      if (statusFilter !== 'ALL' && c.status !== statusFilter) {
        return false;
      }

      // Priority filter
      if (priorityFilter !== 'ALL' && c.priority !== priorityFilter) {
        return false;
      }

      // Bank filter
      if (bankFilter !== 'ALL' && c.bankName !== bankFilter) {
        return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          c.borrowerName.toLowerCase().includes(q) ||
          c.companyName.toLowerCase().includes(q) ||
          c.caseNumber.toLowerCase().includes(q) ||
          c.internalCaseId.toLowerCase().includes(q) ||
          c.accountNumber.toLowerCase().includes(q) ||
          c.tribunalName.toLowerCase().includes(q) ||
          c.advocateName.toLowerCase().includes(q);
        if (!matches) return false;
      }

      return true;
    }).sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'outstanding') {
        comparison = a.totalOutstanding - b.totalOutstanding;
      } else if (sortBy === 'recovery') {
        comparison = a.recoveryPercentage - b.recoveryPercentage;
      } else if (sortBy === 'hearing') {
        comparison = (a.nextHearingDate || '9999').localeCompare(b.nextHearingDate || '9999');
      } else {
        comparison = a.creationDate.localeCompare(b.creationDate);
      }
      return sortDirection === 'desc' ? -comparison : comparison;
    });
  }, [cases, forcedCategory, statusFilter, priorityFilter, bankFilter, searchQuery, sortBy, sortDirection]);

  // Banks list for filter
  const uniqueBanks = useMemo(() => {
    const set = new Set(cases.map((c) => c.bankName));
    return Array.from(set);
  }, [cases]);

  // Summary figures
  const totalFilteredOutstanding = filteredCases.reduce((acc, c) => acc + c.totalOutstanding, 0);
  const totalFilteredRecovered = filteredCases.reduce((acc, c) => acc + c.recoveredAmount, 0);

  const pageTitle = title || (
    forcedCategory === 'DRT'
      ? 'DRT Case Management (OA & RC)'
      : forcedCategory === 'NCLT'
      ? 'NCLT Case Management (IBC CIRP)'
      : forcedCategory === 'DRT_SA'
      ? 'DRT Securitisation Applications (SA Sec 17)'
      : forcedCategory === 'PENDING'
      ? 'Pending & Pre-Litigation Matters'
      : 'Central Case Register (32 NPA Accounts)'
  );

  const pageDesc = description || (
    forcedCategory === 'DRT'
      ? 'Original Applications (OA) before Debts Recovery Tribunals, Recovery Certificates, and Execution Petitions.'
      : forcedCategory === 'NCLT'
      ? 'Corporate Insolvency Resolution Processes (CIRP) under Section 7/9/10 of IBC, Resolution Plans, and Liquidations.'
      : forcedCategory === 'DRT_SA'
      ? 'Securitisation Applications filed by borrowers under Section 17 of SARFAESI challenging possession and auction.'
      : forcedCategory === 'PENDING'
      ? 'Accounts under preliminary review, recall notice period, or awaiting tribunal admission.'
      : 'Complete central repository of all 32 stressed asset recovery accounts and statutory legal proceedings.'
  );

  return (
    <div className="w-full px-6 lg:px-8 py-6 space-y-5">
      {/* Header bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold text-blue-700 uppercase tracking-wider">
              RECOVERY REGISTER
            </span>
            <span className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-mono font-semibold">
              {filteredCases.length} Accounts
            </span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 mt-1">{pageTitle}</h1>
          <p className="text-xs text-slate-600 mt-1 max-w-2xl">{pageDesc}</p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={() => setNewCaseModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Register Case</span>
          </button>
        </div>
      </div>

      {/* Aggregate Bar for Current Selection */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
        <div>
          <span className="text-[10px] text-slate-500 uppercase font-medium">Filtered Accounts:</span>
          <div className="font-mono font-bold text-slate-900 text-sm mt-0.5">{filteredCases.length} Accounts</div>
        </div>
        <div>
          <span className="text-[10px] text-slate-500 uppercase font-medium">Total Outstanding:</span>
          <div className="font-mono font-bold text-blue-700 text-sm mt-0.5">{formatINRCompact(totalFilteredOutstanding)}</div>
        </div>
        <div>
          <span className="text-[10px] text-slate-500 uppercase font-medium">Total Recovered:</span>
          <div className="font-mono font-bold text-emerald-700 text-sm mt-0.5">{formatINRCompact(totalFilteredRecovered)}</div>
        </div>
        <div>
          <span className="text-[10px] text-slate-500 uppercase font-medium">Recovery Rate:</span>
          <div className="font-mono font-bold text-amber-800 text-sm mt-0.5">
            {totalFilteredOutstanding > 0 ? ((totalFilteredRecovered / totalFilteredOutstanding) * 100).toFixed(2) : 0}%
          </div>
        </div>
      </div>

      {/* Search & Filter Controls */}
      <div className="flex flex-wrap items-center gap-3 bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
        {/* Search */}
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by borrower, company, case no, advocate..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 bg-slate-50 text-xs text-slate-900 placeholder-slate-400 rounded-lg border border-slate-300 focus:outline-none focus:border-blue-600 focus:bg-white"
          />
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-1.5 text-xs">
          <span className="text-slate-600 text-[11px] font-medium">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-white text-slate-800 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-blue-600"
          >
            <option value="ALL">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Pending">Pending</option>
            <option value="Hearing Scheduled">Hearing Scheduled</option>
            <option value="Notice Issued">Notice Issued</option>
            <option value="Reply Awaited">Reply Awaited</option>
            <option value="Order Passed">Order Passed</option>
            <option value="Execution Pending">Execution Pending</option>
            <option value="Recovery in Progress">Recovery in Progress</option>
            <option value="Settlement Under Discussion">Settlement Under Discussion</option>
            <option value="Settled">Settled</option>
            <option value="Closed">Closed</option>
          </select>
        </div>

        {/* Priority Filter */}
        <div className="flex items-center gap-1.5 text-xs">
          <span className="text-slate-600 text-[11px] font-medium">Priority:</span>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="bg-white text-slate-800 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-blue-600"
          >
            <option value="ALL">All Priorities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>

        {/* Bank Filter */}
        <div className="flex items-center gap-1.5 text-xs">
          <span className="text-slate-600 text-[11px] font-medium">Bank:</span>
          <select
            value={bankFilter}
            onChange={(e) => setBankFilter(e.target.value)}
            className="bg-white text-slate-800 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-blue-600 max-w-[140px] truncate"
          >
            <option value="ALL">All Banks</option>
            {uniqueBanks.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        </div>

        {/* Sort */}
        <div className="flex items-center gap-1.5 text-xs ml-auto">
          <ArrowUpDown className="w-3.5 h-3.5 text-slate-500" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-white text-slate-800 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-blue-600"
          >
            <option value="outstanding">Outstanding (High-Low)</option>
            <option value="recovery">Recovery %</option>
            <option value="hearing">Next Hearing Date</option>
            <option value="date">Date Registered</option>
          </select>
          <button
            onClick={() => setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')}
            className="p-1.5 bg-slate-100 text-slate-700 rounded border border-slate-300 hover:bg-slate-200"
            title="Toggle sort direction"
          >
            {sortDirection === 'desc' ? '↓' : '↑'}
          </button>
        </div>
      </div>

      {/* Case Register Dense Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4">Case ID / Number</th>
                <th className="py-3 px-4">Borrower & Institution</th>
                <th className="py-3 px-4">Tribunal & Bench</th>
                <th className="py-3 px-4 text-right">Outstanding (INR)</th>
                <th className="py-3 px-4 text-right">Recovered</th>
                <th className="py-3 px-4">Status & Stage</th>
                <th className="py-3 px-4">Next Hearing</th>
                <th className="py-3 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-sans">
              {filteredCases.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500 text-sm">
                    No cases match the selected filter criteria.
                  </td>
                </tr>
              ) : (
                filteredCases.map((c) => {
                  const isCritical = c.priority === 'Critical';
                  const isHigh = c.priority === 'High';

                  return (
                    <tr
                      key={c.id}
                      className="hover:bg-slate-50/80 transition-colors group cursor-pointer"
                      onClick={() => navigateToCase(c.id)}
                    >
                      {/* Case ID / Category */}
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900 font-mono flex items-center gap-1.5">
                          <span>{c.internalCaseId}</span>
                        </div>
                        <div className="text-[11px] text-blue-700 font-mono mt-0.5 font-semibold">
                          {c.caseNumber}
                        </div>
                        <div className="mt-1">
                          <span
                            className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-bold uppercase tracking-wider ${
                              c.caseCategory === 'DRT'
                                ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                : c.caseCategory === 'NCLT'
                                ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                                : c.caseCategory === 'DRT_SA'
                                ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                : 'bg-amber-50 text-amber-700 border border-amber-200'
                            }`}
                          >
                            {c.caseCategory}
                          </span>
                        </div>
                      </td>

                      {/* Borrower & Institution */}
                      <td className="py-3.5 px-4 max-w-[240px]">
                        <div className="font-bold text-slate-900 text-sm group-hover:text-blue-700 transition-colors truncate">
                          {c.borrowerName}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate mt-0.5">
                          {c.companyName}
                        </div>
                        <div className="text-[10px] text-slate-500 mt-1 flex items-center gap-1.5">
                          <span>{c.bankName}</span>
                          <span>•</span>
                          <span className="font-mono">A/C: ...{c.accountNumber.slice(-4)}</span>
                        </div>
                      </td>

                      {/* Tribunal & Bench */}
                      <td className="py-3.5 px-4 max-w-[200px]">
                        <div className="text-slate-800 font-medium truncate">
                          {c.tribunalName}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate mt-0.5">
                          {c.benchDetails}
                        </div>
                        <div className="text-[10px] text-slate-600 mt-1">
                          Advocate: <span className="text-slate-900 font-medium">{c.advocateName}</span>
                        </div>
                      </td>

                      {/* Total Outstanding */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="font-mono font-bold text-slate-900 text-sm tabular-nums">
                          {formatINRCompact(c.totalOutstanding)}
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono mt-0.5 tabular-nums">
                          Pr: {formatINRCompact(c.principalOutstanding)}
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono tabular-nums">
                          Int: {formatINRCompact(c.interestOutstanding)}
                        </div>
                      </td>

                      {/* Recovered & Remaining */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="font-mono font-bold text-emerald-700 tabular-nums">
                          {formatINRCompact(c.recoveredAmount)}
                        </div>
                        <div className="text-[10px] font-mono text-slate-500 tabular-nums mt-0.5">
                          Bal: {formatINRCompact(c.remainingOutstanding)}
                        </div>
                        <div className="w-16 bg-slate-100 h-1.5 rounded-full ml-auto mt-1 overflow-hidden">
                          <div
                            className="bg-emerald-600 h-full rounded-full"
                            style={{ width: `${Math.min(100, c.recoveryPercentage)}%` }}
                          />
                        </div>
                      </td>

                      {/* Status & Priority */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                            c.status === 'Settled' || c.status === 'Closed'
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : c.status === 'Hearing Scheduled'
                              ? 'bg-purple-50 text-purple-800 border border-purple-200'
                              : c.status === 'Order Passed' || c.status === 'Execution Pending'
                              ? 'bg-sky-50 text-sky-800 border border-sky-200'
                              : 'bg-slate-100 text-slate-700 border border-slate-200'
                          }`}
                        >
                          {c.status}
                        </span>
                        <div className="text-[10px] text-slate-500 mt-1 truncate max-w-[150px]">
                          {c.currentProceedingStage}
                        </div>
                        <div className="mt-1">
                          <span
                            className={`text-[9px] px-1.5 py-0.2 rounded font-bold uppercase ${
                              isCritical
                                ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                : isHigh
                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {c.priority}
                          </span>
                        </div>
                      </td>

                      {/* Next Hearing */}
                      <td className="py-3.5 px-4">
                        {c.nextHearingDate ? (
                          <div>
                            <div className="font-mono font-bold text-purple-900">
                              {c.nextHearingDate}
                            </div>
                            <div className="text-[10px] text-slate-600 mt-0.5 line-clamp-1">
                              {c.nextActionRequired}
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-400 text-[11px]">None scheduled</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-center" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => navigateToCase(c.id)}
                            className="p-1.5 text-slate-500 hover:text-blue-700 hover:bg-slate-100 rounded transition-colors"
                            title="Open Complete Case Profile"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setNewFollowUpModalOpen(true, c.id)}
                            className="p-1.5 text-amber-600 hover:text-amber-800 hover:bg-amber-50 rounded transition-colors"
                            title="Log Follow-up Call / Visit"
                          >
                            <AlertTriangle className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setRecordRecoveryModalOpen(true, c.id)}
                            className="p-1.5 text-emerald-600 hover:text-emerald-800 hover:bg-emerald-50 rounded transition-colors"
                            title="Record Recovery Transaction"
                          >
                            <IndianRupee className="w-3.5 h-3.5" />
                          </button>
                          {currentUser.role === 'Super Admin' && (
                            <button
                              onClick={() => {
                                if (window.confirm(`Delete case ${c.internalCaseId} (${c.borrowerName}) permanently?`)) {
                                  deleteCase(c.id);
                                }
                              }}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors"
                              title="Delete Case Record"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
