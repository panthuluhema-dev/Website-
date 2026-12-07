import React, { useState } from 'react';
import {
  Plus,
  Search,
} from 'lucide-react';
import { useNPA } from '../../context/NPAContext';

export const NoticesProceedingsView: React.FC = () => {
  const { notices, setNewNoticeModalOpen, navigateToCase, updateNotice } = useNPA();
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');

  const filteredNotices = notices.filter((n) => {
    if (typeFilter !== 'ALL' && n.noticeType !== typeFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        n.referenceNumber.toLowerCase().includes(q) ||
        n.borrowerName.toLowerCase().includes(q) ||
        n.caseNumber.toLowerCase().includes(q) ||
        n.noticeType.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="w-full px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-semibold text-slate-700 uppercase tracking-wider">
              STATUTORY ENFORCEMENT
            </span>
            <span className="text-xs bg-rose-50 text-rose-700 border border-rose-200 px-2 py-0.5 rounded font-mono font-semibold">
              {notices.length} Statutory Actions
            </span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 mt-1">Notices & Statutory Proceedings Management</h1>
          <p className="text-xs text-slate-600 mt-1 max-w-2xl">
            Track SARFAESI Act 2002 Section 13(2) Demand Notices, Section 13(4) Possession, Section 14 DM Orders, and E-Auctions.
          </p>
        </div>

        <button
          onClick={() => setNewNoticeModalOpen(true)}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Issue Statutory Notice</span>
        </button>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-wrap items-center gap-3 bg-white p-3 rounded-xl border border-slate-200 shadow-xs text-xs">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by notice ref, borrower, case number..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 bg-slate-50 text-xs text-slate-900 rounded-lg border border-slate-300 focus:outline-none focus:border-blue-500 focus:bg-white"
          />
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-slate-600 font-medium">Notice Type:</span>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="bg-slate-50 text-slate-900 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:bg-white"
          >
            <option value="ALL">All Statutory Types</option>
            <option value="SARFAESI 13(2) Demand Notice">SARFAESI 13(2) Demand Notice</option>
            <option value="SARFAESI 13(4) Possession Notice">SARFAESI 13(4) Possession Notice</option>
            <option value="Section 14 DM/CMM Application">Section 14 DM/CMM Application</option>
            <option value="Auction Sale Notice">Auction Sale Notice</option>
          </select>
        </div>
      </div>

      {/* Notices Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[10px] font-semibold">
                <th className="py-3 px-4">Notice Reference</th>
                <th className="py-3 px-4">Borrower & Account</th>
                <th className="py-3 px-4">Service Details</th>
                <th className="py-3 px-4">60-Day / Response Deadline</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Next Statutory Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 font-sans">
              {filteredNotices.map((n) => (
                <tr key={n.id} className="hover:bg-slate-50/80">
                  <td className="py-3 px-4">
                    <span className="text-[10px] font-mono font-bold uppercase text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200 inline-block mb-1">
                      {n.noticeType}
                    </span>
                    <span className="text-xs font-mono font-semibold text-slate-900 block">
                      {n.referenceNumber}
                    </span>
                  </td>

                  <td className="py-3 px-4">
                    <button
                      onClick={() => navigateToCase(n.caseId)}
                      className="font-bold text-slate-900 hover:text-blue-600 block"
                    >
                      {n.borrowerName}
                    </button>
                    <span className="text-[10px] text-slate-500 font-mono">{n.caseNumber}</span>
                  </td>

                  <td className="py-3 px-4 text-slate-700">
                    <div className="font-mono text-slate-900">Served: {n.serviceDate}</div>
                    <div className="text-[10px] text-slate-500">{n.serviceMethod}</div>
                  </td>

                  <td className="py-3 px-4">
                    <span className="font-mono font-bold text-rose-700 text-xs bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                      {n.responseDeadline}
                    </span>
                  </td>

                  <td className="py-3 px-4">
                    <select
                      value={n.responseStatus}
                      onChange={(e) => updateNotice(n.id, { responseStatus: e.target.value as any })}
                      className="bg-slate-50 text-xs text-slate-900 border border-slate-300 rounded px-2 py-1 font-semibold focus:bg-white"
                    >
                      <option value="Pending Delivery">Pending Delivery</option>
                      <option value="Served - Awaiting Response">Served - Awaiting Response</option>
                      <option value="Response Received">Response Received</option>
                      <option value="Expired - Action Initiated">Expired - Action Initiated</option>
                    </select>
                  </td>

                  <td className="py-3 px-4 text-slate-700 text-xs max-w-xs">
                    {n.nextActionRequired}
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
