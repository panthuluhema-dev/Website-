import React, { useState, useMemo } from 'react';
import {
  IndianRupee,
  Plus,
  Search,
  Handshake,
  TrendingUp,
  Clock,
} from 'lucide-react';
import { useNPA } from '../../context/NPAContext';
import { formatINR, formatINRCompact } from '../../utils/calculations';

export const RecoveryLedgerView: React.FC = () => {
  const {
    recoveries,
    cases,
    setRecordRecoveryModalOpen,
    navigateToCase,
  } = useNPA();

  const [searchQuery, setSearchQuery] = useState('');
  const [modeFilter, setModeFilter] = useState('ALL');

  // Total metrics
  const totalRecoveredAmount = recoveries.reduce((acc, r) => acc + r.amount, 0);
  const totalPrincipalPortion = recoveries.reduce((acc, r) => acc + r.principalPortion, 0);
  const totalInterestPortion = recoveries.reduce((acc, r) => acc + r.interestPortion, 0);

  // Filtered
  const filteredRecoveries = useMemo(() => {
    return recoveries.filter((r) => {
      if (modeFilter !== 'ALL' && r.paymentMode !== modeFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          r.borrowerName.toLowerCase().includes(q) ||
          r.caseNumber.toLowerCase().includes(q) ||
          r.paymentReference.toLowerCase().includes(q) ||
          r.notes.toLowerCase().includes(q)
        );
      }
      return true;
    }).sort((a, b) => b.recoveryDate.localeCompare(a.recoveryDate));
  }, [recoveries, modeFilter, searchQuery]);

  // Active OTS Cases
  const otsCases = cases.filter(
    (c) => c.settlementOtsDetails && c.settlementOtsDetails.status !== 'Not Applicable'
  );

  return (
    <div className="w-full px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-semibold text-slate-700 uppercase tracking-wider">
              FINANCIAL TRANSACTIONS
            </span>
            <span className="text-xs bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded font-mono font-semibold">
              {formatINRCompact(totalRecoveredAmount)} Realized
            </span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 mt-1">Recovery Ledger & OTS Settlement Management</h1>
          <p className="text-xs text-slate-600 mt-1 max-w-2xl">
            Real-time audit ledger for all debt payments, RTGS tranches, and negotiated One-Time Settlement plans.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={() => setRecordRecoveryModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Record Recovery</span>
          </button>
        </div>
      </div>

      {/* Top 3 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Realized Recovery</span>
            <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-700 mt-2">
            {formatINR(totalRecoveredAmount)}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Across {recoveries.length} verified banking transactions
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Principal Reduction</span>
            <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <IndianRupee className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold font-mono text-blue-700 mt-2">
            {formatINR(totalPrincipalPortion)}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Directly credited towards sanctioned book principal
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Interest & Charges Realized</span>
            <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold font-mono text-amber-700 mt-2">
            {formatINR(totalInterestPortion)}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Interest income and cost recovery
          </div>
        </div>
      </div>

      {/* OTS Settlement Section */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 shadow-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Handshake className="w-4 h-4 text-amber-600" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              One-Time Settlement (OTS) Pipeline ({otsCases.length} Accounts)
            </h3>
          </div>
          <span className="text-[11px] text-slate-500">
            Regulated compromise settlements approved by competent authority
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {otsCases.map((c) => {
            const ots = c.settlementOtsDetails!;
            const paidPct = ots.approvedAmount > 0 ? ((ots.paidAmount / ots.approvedAmount) * 100).toFixed(0) : '0';

            return (
              <div
                key={c.id}
                onClick={() => navigateToCase(c.id)}
                className="p-4 bg-slate-50 border border-slate-200 hover:border-blue-400 rounded-xl transition-all cursor-pointer space-y-2.5 shadow-2xs"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 hover:text-blue-600 transition-colors">
                      {c.borrowerName}
                    </h4>
                    <span className="text-[10px] text-slate-500 font-mono">{c.caseNumber}</span>
                  </div>
                  <span className="text-[9px] font-mono px-2 py-0.5 rounded font-bold bg-amber-100 text-amber-900 border border-amber-200">
                    {ots.status}
                  </span>
                </div>

                <div className="space-y-1 font-mono text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Approved OTS:</span>
                    <span className="text-slate-900 font-bold">{formatINRCompact(ots.approvedAmount)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Tranches Paid:</span>
                    <span className="text-emerald-700 font-bold">{formatINRCompact(ots.paidAmount)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Remaining Due:</span>
                    <span className="text-amber-800 font-bold">{formatINRCompact(ots.remainingAmount)}</span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden mt-1">
                  <div className="bg-emerald-600 h-full rounded-full" style={{ width: `${paidPct}%` }} />
                </div>
                <div className="flex justify-between text-[10px] text-slate-500">
                  <span>Validity: {ots.validityDate || 'Open'}</span>
                  <span className="font-semibold text-slate-700">{paidPct}% Paid</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recovery Ledger Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="p-4 bg-slate-50/70 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search transactions by borrower, reference, case no..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-white text-xs text-slate-900 rounded-lg border border-slate-300 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-slate-600 font-medium">Payment Mode:</span>
            <select
              value={modeFilter}
              onChange={(e) => setModeFilter(e.target.value)}
              className="bg-white text-slate-900 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none"
            >
              <option value="ALL">All Modes</option>
              <option value="RTGS">RTGS</option>
              <option value="NEFT">NEFT</option>
              <option value="Demand Draft">Demand Draft</option>
              <option value="OTS Tranche">OTS Tranche</option>
              <option value="Cheque">Cheque</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[10px] font-semibold">
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Borrower & Case</th>
                <th className="py-3 px-4 text-right">Amount (INR)</th>
                <th className="py-3 px-4 text-right">Principal Split</th>
                <th className="py-3 px-4 text-right">Interest Split</th>
                <th className="py-3 px-4">Mode & Reference</th>
                <th className="py-3 px-4">Recorded By</th>
                <th className="py-3 px-4">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 font-sans">
              {filteredRecoveries.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/80">
                  <td className="py-3 px-4 font-mono text-slate-600">{r.recoveryDate}</td>
                  <td className="py-3 px-4">
                    <button
                      onClick={() => navigateToCase(r.caseId)}
                      className="font-bold text-slate-900 hover:text-blue-600"
                    >
                      {r.borrowerName}
                    </button>
                    <div className="text-[10px] text-slate-500 font-mono">{r.caseNumber}</div>
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-emerald-700 text-sm">
                    {formatINR(r.amount)}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-slate-700">
                    {formatINR(r.principalPortion)}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-slate-700">
                    {formatINR(r.interestPortion)}
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-semibold text-slate-800">{r.paymentMode}</span>
                    <div className="text-[10px] text-slate-500 font-mono mt-0.5">{r.paymentReference}</div>
                  </td>
                  <td className="py-3 px-4 text-slate-700">{r.recordedBy}</td>
                  <td className="py-3 px-4 text-slate-600 text-[11px] max-w-[200px] truncate">
                    {r.notes}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
