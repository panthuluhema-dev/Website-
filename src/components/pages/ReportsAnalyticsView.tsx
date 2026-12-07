import React, { useState, useMemo } from 'react';
import {
  Printer,
} from 'lucide-react';
import { useNPA } from '../../context/NPAContext';
import {
  computeDashboardMetrics,
  formatINR,
  formatINRCompact,
} from '../../utils/calculations';

export const ReportsAnalyticsView: React.FC = () => {
  const { cases, followUps, hearings, recoveries, advocates } = useNPA();
  const [activeReport, setActiveReport] = useState<
    'portfolio' | 'tribunal' | 'recovery' | 'advocates'
  >('portfolio');

  const metrics = computeDashboardMetrics(cases, followUps, hearings);

  // Advocate caseload data
  const advocateReport = useMemo(() => {
    return advocates.map((a) => {
      const assignedCases = cases.filter(
        (c) => c.advocateName.toLowerCase().includes(a.name.toLowerCase().split(' ')[1] || a.name.toLowerCase())
      );
      const totalOutstanding = assignedCases.reduce((acc, c) => acc + c.totalOutstanding, 0);
      const totalRecovered = assignedCases.reduce((acc, c) => acc + c.recoveredAmount, 0);
      return {
        advocate: a,
        casesCount: assignedCases.length,
        totalOutstanding,
        totalRecovered,
        recoveryRate: totalOutstanding > 0 ? ((totalRecovered / totalOutstanding) * 100).toFixed(1) : '0',
      };
    });
  }, [advocates, cases]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="w-full px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-xs no-print">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-semibold text-slate-700 uppercase tracking-wider">
              EXECUTIVE INTELLIGENCE
            </span>
            <span className="text-xs bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded font-mono font-semibold">
              Statutory MIS Reports
            </span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 mt-1">Recovery Analytics & Regulatory Reports</h1>
          <p className="text-xs text-slate-600 mt-1 max-w-2xl">
            Audit-grade performance reporting, tribunal recovery baselines, and advocate performance statements.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {/* Report Selector Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-2 text-xs no-print">
        <button
          onClick={() => setActiveReport('portfolio')}
          className={`px-3.5 py-2 rounded-lg font-semibold transition-colors ${
            activeReport === 'portfolio' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          1. Portfolio Performance & Status Report
        </button>
        <button
          onClick={() => setActiveReport('tribunal')}
          className={`px-3.5 py-2 rounded-lg font-semibold transition-colors ${
            activeReport === 'tribunal' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          2. Tribunal Jurisdiction Breakdown (DRT / NCLT / SA)
        </button>
        <button
          onClick={() => setActiveReport('recovery')}
          className={`px-3.5 py-2 rounded-lg font-semibold transition-colors ${
            activeReport === 'recovery' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          3. Recovery Realization Ledger Statement
        </button>
        <button
          onClick={() => setActiveReport('advocates')}
          className={`px-3.5 py-2 rounded-lg font-semibold transition-colors ${
            activeReport === 'advocates' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          4. Advocate Caseload & Recovery Efficiency
        </button>
      </div>

      {/* Report Content Container */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-6 shadow-xs">
        {/* Report Header for Print */}
        <div className="border-b border-slate-200 pb-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900 uppercase tracking-wider">
                {activeReport === 'portfolio' && 'NPA Portfolio Recovery & Stage Report'}
                {activeReport === 'tribunal' && 'Statutory Tribunal & Judicial Benchmark Analysis'}
                {activeReport === 'recovery' && 'Realized Cash Recovery Audit Statement'}
                {activeReport === 'advocates' && 'Empanelled Legal Counsel Performance Statement'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Baseline Portfolio: 32 Accounts • Reporting Date: {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}
              </p>
            </div>
            <div className="text-right text-xs font-mono text-slate-500">
              <div>CONFIDENTIAL • BANK INTERNAL</div>
              <div className="text-emerald-700 font-bold">{metrics.recoveryPercentage}% Recovery Rate</div>
            </div>
          </div>
        </div>

        {/* Executive Summary Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs font-mono">
          <div>
            <span className="text-[10px] text-slate-500 uppercase font-sans font-medium">Total Sanctioned / Debt</span>
            <div className="text-sm font-bold text-slate-900 mt-0.5">{formatINR(metrics.totalOutstanding)}</div>
          </div>
          <div>
            <span className="text-[10px] text-slate-500 uppercase font-sans font-medium">Principal Outstanding</span>
            <div className="text-sm font-bold text-blue-700 mt-0.5">{formatINR(metrics.totalPrincipal)}</div>
          </div>
          <div>
            <span className="text-[10px] text-slate-500 uppercase font-sans font-medium">Total Cash Realized</span>
            <div className="text-sm font-bold text-emerald-700 mt-0.5">{formatINR(metrics.totalRecovered)}</div>
          </div>
          <div>
            <span className="text-[10px] text-slate-500 uppercase font-sans font-medium">Remaining Portfolio</span>
            <div className="text-sm font-bold text-amber-800 mt-0.5">{formatINR(metrics.remainingOutstanding)}</div>
          </div>
        </div>

        {/* Report 1: Portfolio Performance Table */}
        {activeReport === 'portfolio' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase text-[10px] font-semibold">
                  <th className="py-2.5 px-3">Case ID</th>
                  <th className="py-2.5 px-3">Borrower & Institution</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3 text-right">Outstanding (INR)</th>
                  <th className="py-2.5 px-3 text-right">Recovered (INR)</th>
                  <th className="py-2.5 px-3 text-right">Recovery %</th>
                  <th className="py-2.5 px-3">Current Status</th>
                  <th className="py-2.5 px-3">Priority</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-sans">
                {cases.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/80">
                    <td className="py-2.5 px-3 font-mono font-semibold text-slate-900">{c.internalCaseId}</td>
                    <td className="py-2.5 px-3">
                      <div className="font-bold text-slate-900">{c.borrowerName}</div>
                      <div className="text-[10px] text-slate-500">{c.bankName}</div>
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                        {c.caseCategory}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                      {formatINRCompact(c.totalOutstanding)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-semibold text-emerald-700">
                      {formatINRCompact(c.recoveredAmount)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-700">
                      {c.recoveryPercentage}%
                    </td>
                    <td className="py-2.5 px-3 text-slate-700">{c.status}</td>
                    <td className="py-2.5 px-3">
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-100 text-slate-700 border border-slate-200">
                        {c.priority}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Report 2: Tribunal Jurisdiction Breakdown */}
        {activeReport === 'tribunal' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2 shadow-2xs">
                <span className="text-xs font-bold text-blue-700 uppercase">DRT Original Applications</span>
                <div className="text-2xl font-bold font-mono text-slate-900">{metrics.totalDRT} Accounts</div>
                <p className="text-xs text-slate-600">Claims filed under RDDBFI Act for recovery certificate and warrants.</p>
              </div>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2 shadow-2xs">
                <span className="text-xs font-bold text-purple-700 uppercase">NCLT Insolvency (IBC)</span>
                <div className="text-2xl font-bold font-mono text-slate-900">{metrics.totalNCLT} Petitions</div>
                <p className="text-xs text-slate-600">Section 7/9 CIRP proceedings and CoC resolution plans.</p>
              </div>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2 shadow-2xs">
                <span className="text-xs font-bold text-rose-700 uppercase">DRT SA (SARFAESI Sec 17)</span>
                <div className="text-2xl font-bold font-mono text-slate-900">{metrics.totalDRTSA} Applications</div>
                <p className="text-xs text-slate-600">Borrower challenges to physical possession and auction sale notices.</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase text-[10px] font-semibold">
                    <th className="py-2 px-3">Tribunal / Bench</th>
                    <th className="py-2 px-3">Case Number</th>
                    <th className="py-2 px-3">Borrower Name</th>
                    <th className="py-2 px-3">Proceeding Stage</th>
                    <th className="py-2 px-3 text-right">Debt Amount</th>
                    <th className="py-2 px-3">Next Hearing</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 font-sans">
                  {cases.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50/80">
                      <td className="py-2.5 px-3 text-slate-800">{c.tribunalName.split('(')[0]}</td>
                      <td className="py-2.5 px-3 font-mono text-blue-700 font-semibold">{c.caseNumber}</td>
                      <td className="py-2.5 px-3 font-semibold text-slate-900">{c.borrowerName}</td>
                      <td className="py-2.5 px-3 text-slate-600">{c.currentProceedingStage}</td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">{formatINRCompact(c.totalOutstanding)}</td>
                      <td className="py-2.5 px-3 font-mono text-blue-700">{c.nextHearingDate || 'Awaiting List'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Report 3: Recovery Realization Statement */}
        {activeReport === 'recovery' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase text-[10px] font-semibold">
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Case & Borrower</th>
                  <th className="py-2.5 px-3 text-right">Amount (INR)</th>
                  <th className="py-2.5 px-3 text-right">Principal</th>
                  <th className="py-2.5 px-3 text-right">Interest</th>
                  <th className="py-2.5 px-3">Mode</th>
                  <th className="py-2.5 px-3">Reference No</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-mono">
                {recoveries.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/80">
                    <td className="py-2.5 px-3 text-slate-600">{r.recoveryDate}</td>
                    <td className="py-2.5 px-3 font-sans">
                      <div className="font-bold text-slate-900">{r.borrowerName}</div>
                      <div className="text-[10px] text-slate-500">{r.caseNumber}</div>
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold text-emerald-700 text-sm">
                      {formatINR(r.amount)}
                    </td>
                    <td className="py-2.5 px-3 text-right text-slate-700">{formatINR(r.principalPortion)}</td>
                    <td className="py-2.5 px-3 text-right text-slate-700">{formatINR(r.interestPortion)}</td>
                    <td className="py-2.5 px-3 text-slate-800 font-sans">{r.paymentMode}</td>
                    <td className="py-2.5 px-3 text-slate-500">{r.paymentReference}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Report 4: Advocates Performance Statement */}
        {activeReport === 'advocates' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase text-[10px] font-semibold">
                  <th className="py-2.5 px-3">Counsel Name</th>
                  <th className="py-2.5 px-3">Bar Registration</th>
                  <th className="py-2.5 px-3">City / Bench</th>
                  <th className="py-2.5 px-3 text-center">Assigned Cases</th>
                  <th className="py-2.5 px-3 text-right">Total Debt Portfolio</th>
                  <th className="py-2.5 px-3 text-right">Recovered Under Counsel</th>
                  <th className="py-2.5 px-3 text-right">Recovery Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-sans">
                {advocateReport.map((ar) => (
                  <tr key={ar.advocate.id} className="hover:bg-slate-50/80">
                    <td className="py-2.5 px-3 font-bold text-slate-900">{ar.advocate.name}</td>
                    <td className="py-2.5 px-3 font-mono text-blue-700">{ar.advocate.barRegistrationNumber}</td>
                    <td className="py-2.5 px-3 text-slate-700">{ar.advocate.city}</td>
                    <td className="py-2.5 px-3 text-center font-mono font-bold text-slate-900">{ar.casesCount}</td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">{formatINR(ar.totalOutstanding)}</td>
                    <td className="py-2.5 px-3 text-right font-mono text-emerald-700 font-bold">{formatINR(ar.totalRecovered)}</td>
                    <td className="py-2.5 px-3 text-right font-mono text-emerald-700 font-bold">{ar.recoveryRate}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
