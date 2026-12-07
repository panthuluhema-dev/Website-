import React, { useState, useMemo } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  Plus,
  Search,
  ExternalLink,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { useNPA } from '../../context/NPAContext';
import { isOverdue, isToday } from '../../utils/calculations';

export const FollowUpView: React.FC = () => {
  const {
    followUps,
    completeFollowUp,
    rescheduleFollowUp,
    deleteFollowUp,
    setNewFollowUpModalOpen,
    navigateToCase,
    currentUser,
  } = useNPA();

  const [activeTab, setActiveTab] = useState<
    'all' | 'overdue' | 'today' | 'upcoming' | 'completed' | 'critical'
  >('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [officerFilter, setOfficerFilter] = useState<string>('ALL');

  // Modal dialog states for completion & reschedule
  const [completingId, setCompletingId] = useState<string | null>(null);
  const [outcomeText, setOutcomeText] = useState('');
  const [nextDateText, setNextDateText] = useState('');

  const [reschedulingId, setReschedulingId] = useState<string | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleTime, setRescheduleTime] = useState('11:00 AM');
  const [rescheduleReason, setRescheduleReason] = useState('');

  // Officers list for filter
  const uniqueOfficers = useMemo(() => {
    return Array.from(new Set(followUps.map((f) => f.assignedOfficer)));
  }, [followUps]);

  // Counts
  const counts = useMemo(() => {
    const overdue = followUps.filter((f) => !f.isCompleted && isOverdue(f.dueDate)).length;
    const today = followUps.filter((f) => !f.isCompleted && isToday(f.dueDate)).length;
    const upcoming = followUps.filter((f) => !f.isCompleted && !isOverdue(f.dueDate) && !isToday(f.dueDate)).length;
    const completed = followUps.filter((f) => f.isCompleted).length;
    const critical = followUps.filter((f) => !f.isCompleted && (f.priority === 'Critical' || f.priority === 'High')).length;
    return { overdue, today, upcoming, completed, critical, total: followUps.length };
  }, [followUps]);

  // Filtered list
  const filteredList = useMemo(() => {
    return followUps.filter((f) => {
      // Tab filter
      if (activeTab === 'overdue') {
        if (f.isCompleted || !isOverdue(f.dueDate)) return false;
      } else if (activeTab === 'today') {
        if (f.isCompleted || !isToday(f.dueDate)) return false;
      } else if (activeTab === 'upcoming') {
        if (f.isCompleted || isOverdue(f.dueDate) || isToday(f.dueDate)) return false;
      } else if (activeTab === 'completed') {
        if (!f.isCompleted) return false;
      } else if (activeTab === 'critical') {
        if (f.isCompleted || (f.priority !== 'Critical' && f.priority !== 'High')) return false;
      }

      // Category filter
      if (categoryFilter !== 'ALL' && f.category !== categoryFilter) return false;

      // Officer filter
      if (officerFilter !== 'ALL' && f.assignedOfficer !== officerFilter) return false;

      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          f.borrowerName.toLowerCase().includes(q) ||
          f.caseNumber.toLowerCase().includes(q) ||
          f.remarks.toLowerCase().includes(q) ||
          f.category.toLowerCase().includes(q)
        );
      }

      return true;
    }).sort((a, b) => {
      if (a.isCompleted !== b.isCompleted) return a.isCompleted ? 1 : -1;
      return a.dueDate.localeCompare(b.dueDate);
    });
  }, [followUps, activeTab, categoryFilter, officerFilter, searchQuery]);

  return (
    <div className="w-full px-6 lg:px-8 py-6 space-y-5">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-semibold text-slate-700 uppercase tracking-wider">
              RECOVERY OPERATIONS
            </span>
            {counts.overdue > 0 && (
              <span className="text-xs bg-rose-50 text-rose-700 border border-rose-200 px-2 py-0.5 rounded font-mono font-bold animate-pulse">
                {counts.overdue} OVERDUE
              </span>
            )}
          </div>
          <h1 className="text-xl font-bold text-slate-900 mt-1">Follow-up & Communication Management</h1>
          <p className="text-xs text-slate-600 mt-1 max-w-2xl">
            Track and execute structured recovery calls, advocate coordination, tribunal registry filings, and borrower visits.
          </p>
        </div>

        <button
          onClick={() => setNewFollowUpModalOpen(true)}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Log New Follow-up</span>
        </button>
      </div>

      {/* Tabs Filter Bar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-2 text-xs">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-3 py-1.5 rounded-lg font-semibold transition-colors flex items-center gap-1.5 ${
            activeTab === 'all'
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <span>All Follow-ups</span>
          <span className="font-mono text-[10px] bg-slate-100 text-slate-800 px-1.5 py-0.5 rounded">
            {counts.total}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('overdue')}
          className={`px-3 py-1.5 rounded-lg font-semibold transition-colors flex items-center gap-1.5 ${
            activeTab === 'overdue'
              ? 'bg-rose-100 text-rose-800 border border-rose-300'
              : 'text-rose-700 hover:bg-rose-50'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>Overdue Follow-ups</span>
          <span className="font-mono text-[10px] bg-rose-200 text-rose-900 px-1.5 py-0.5 rounded font-bold">
            {counts.overdue}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('today')}
          className={`px-3 py-1.5 rounded-lg font-semibold transition-colors flex items-center gap-1.5 ${
            activeTab === 'today'
              ? 'bg-amber-100 text-amber-900 border border-amber-300'
              : 'text-amber-800 hover:bg-amber-50'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>Due Today</span>
          <span className="font-mono text-[10px] bg-amber-200 text-amber-900 px-1.5 py-0.5 rounded">
            {counts.today}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('upcoming')}
          className={`px-3 py-1.5 rounded-lg font-semibold transition-colors flex items-center gap-1.5 ${
            activeTab === 'upcoming'
              ? 'bg-blue-100 text-blue-900 border border-blue-300'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>Upcoming</span>
          <span className="font-mono text-[10px] bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded">
            {counts.upcoming}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('critical')}
          className={`px-3 py-1.5 rounded-lg font-semibold transition-colors flex items-center gap-1.5 ${
            activeTab === 'critical'
              ? 'bg-purple-100 text-purple-900 border border-purple-300'
              : 'text-purple-700 hover:bg-purple-50'
          }`}
        >
          <span>High & Critical</span>
          <span className="font-mono text-[10px] bg-purple-200 text-purple-900 px-1.5 py-0.5 rounded">
            {counts.critical}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('completed')}
          className={`px-3 py-1.5 rounded-lg font-semibold transition-colors flex items-center gap-1.5 ${
            activeTab === 'completed'
              ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Completed History</span>
          <span className="font-mono text-[10px] bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded">
            {counts.completed}
          </span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3 bg-white p-3 rounded-xl border border-slate-200 shadow-xs text-xs">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search follow-ups by borrower, remarks, case no..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 bg-slate-50 text-xs text-slate-900 placeholder-slate-400 rounded-lg border border-slate-300 focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
          />
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-slate-600 text-[11px] font-medium">Category:</span>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-slate-50 text-slate-900 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:bg-white"
          >
            <option value="ALL">All Categories</option>
            <option value="Borrower Follow-up">Borrower Follow-up</option>
            <option value="Advocate Follow-up">Advocate Follow-up</option>
            <option value="Tribunal Follow-up">Tribunal Follow-up</option>
            <option value="Document Follow-up">Document Follow-up</option>
            <option value="Settlement Follow-up">Settlement Follow-up</option>
            <option value="Recovery Follow-up">Recovery Follow-up</option>
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-slate-600 text-[11px] font-medium">Officer:</span>
          <select
            value={officerFilter}
            onChange={(e) => setOfficerFilter(e.target.value)}
            className="bg-slate-50 text-slate-900 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:bg-white"
          >
            <option value="ALL">All Officers</option>
            {uniqueOfficers.map((o) => (
              <option key={o} value={o}>{o}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Follow-ups List */}
      <div className="space-y-3">
        {filteredList.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-xs bg-white rounded-xl border border-slate-200">
            No follow-ups match the selected criteria.
          </div>
        ) : (
          filteredList.map((f) => {
            const overdue = !f.isCompleted && isOverdue(f.dueDate);
            const today = !f.isCompleted && isToday(f.dueDate);

            return (
              <div
                key={f.id}
                className={`p-4 rounded-xl border transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                  f.isCompleted
                    ? 'bg-slate-50/70 border-slate-200 opacity-80'
                    : overdue
                    ? 'bg-rose-50/60 border-rose-200 hover:border-rose-300 shadow-xs'
                    : today
                    ? 'bg-amber-50/50 border-amber-200 hover:border-amber-300 shadow-xs'
                    : 'bg-white border-slate-200 hover:border-slate-300 shadow-xs'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => navigateToCase(f.caseId)}
                      className="font-bold text-slate-900 text-sm hover:text-blue-600 flex items-center gap-1 transition-colors"
                    >
                      <span>{f.borrowerName}</span>
                      <ExternalLink className="w-3 h-3 text-slate-400" />
                    </button>
                    <span className="text-xs text-blue-700 font-mono font-medium">({f.caseNumber})</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                      {f.category}
                    </span>
                    <span
                      className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-bold uppercase ${
                        f.priority === 'Critical'
                          ? 'bg-rose-100 text-rose-800 border border-rose-200'
                          : f.priority === 'High'
                          ? 'bg-amber-100 text-amber-800 border border-amber-200'
                          : 'bg-slate-100 text-slate-600 border border-slate-200'
                      }`}
                    >
                      {f.priority}
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 leading-relaxed font-sans">{f.remarks}</p>

                  {f.outcome && (
                    <div className="text-xs text-emerald-900 bg-emerald-50 p-2.5 rounded-lg border border-emerald-200 font-sans">
                      <strong>Recorded Outcome:</strong> {f.outcome}
                      {f.nextFollowUpDate && (
                        <div className="text-[10px] text-emerald-700 font-mono mt-0.5">
                          Auto Next Follow-up: {f.nextFollowUpDate}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="text-[10px] text-slate-500 flex items-center gap-3 pt-1">
                    <span>Officer: <strong className="text-slate-800">{f.assignedOfficer}</strong></span>
                    <span>•</span>
                    <span className="font-mono">Logged: {f.createdAt}</span>
                    {f.completedAt && (
                      <>
                        <span>•</span>
                        <span className="font-mono text-emerald-700 font-semibold">Done: {f.completedAt}</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Right Status & Action Buttons */}
                <div className="flex md:flex-col items-center md:items-end justify-between gap-2 shrink-0">
                  <div className="text-right">
                    <span
                      className={`inline-block text-[10px] font-mono font-bold px-2.5 py-0.5 rounded ${
                        f.isCompleted
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : overdue
                          ? 'bg-rose-100 text-rose-800 border border-rose-300 font-bold'
                          : today
                          ? 'bg-amber-100 text-amber-900 border border-amber-300'
                          : 'bg-slate-100 text-slate-700 border border-slate-200'
                      }`}
                    >
                      {f.isCompleted ? 'RESOLVED' : overdue ? `OVERDUE: ${f.dueDate}` : `DUE: ${f.dueDate} (${f.dueTime})`}
                    </span>
                  </div>

                  {!f.isCompleted && (
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          setCompletingId(f.id);
                          setOutcomeText('');
                          setNextDateText('');
                        }}
                        className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded shadow-xs transition-colors"
                      >
                        Complete
                      </button>
                      <button
                        onClick={() => {
                          setReschedulingId(f.id);
                          setRescheduleDate(f.dueDate);
                          setRescheduleTime(f.dueTime);
                          setRescheduleReason('');
                        }}
                        className="px-2.5 py-1 bg-white hover:bg-slate-50 text-slate-700 text-xs rounded transition-colors border border-slate-300 shadow-xs"
                        title="Reschedule follow-up date"
                      >
                        Reschedule
                      </button>
                      {currentUser.role === 'Super Admin' && (
                        <button
                          onClick={() => {
                            if (window.confirm('Delete this follow-up entry?')) {
                              deleteFollowUp(f.id);
                            }
                          }}
                          className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                          title="Delete entry"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Complete Dialog */}
      {completingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-5 space-y-4 shadow-xl">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Record Follow-up Outcome</span>
            </h3>
            <div>
              <label className="text-xs text-slate-600 block mb-1 font-medium">Outcome / Discussion Note *</label>
              <textarea
                rows={3}
                value={outcomeText}
                onChange={(e) => setOutcomeText(e.target.value)}
                placeholder="e.g. Discussed revised OTS terms with MD; advocate filed reply affidavit..."
                className="w-full bg-slate-50 text-xs text-slate-900 p-2.5 rounded-lg border border-slate-300 focus:outline-none focus:border-blue-500 focus:bg-white"
              />
            </div>
            <div>
              <label className="text-xs text-slate-600 block mb-1 font-medium">Auto-Schedule Next Follow-up (Optional)</label>
              <input
                type="date"
                value={nextDateText}
                onChange={(e) => setNextDateText(e.target.value)}
                className="w-full bg-slate-50 text-xs text-slate-900 p-2 rounded-lg border border-slate-300 focus:outline-none focus:border-blue-500 focus:bg-white"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setCompletingId(null)}
                className="px-3 py-1.5 bg-slate-100 text-slate-700 text-xs rounded-lg hover:bg-slate-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const outcome = outcomeText.trim() || 'Follow-up discussion concluded successfully.';
                  completeFollowUp(completingId, outcome, nextDateText || undefined);
                  setCompletingId(null);
                }}
                className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors"
              >
                Save Outcome & Complete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reschedule Dialog */}
      {reschedulingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-5 space-y-4 shadow-xl">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <RotateCcw className="w-4 h-4 text-amber-600" />
              <span>Reschedule Follow-up</span>
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-600 block mb-1 font-medium">New Date *</label>
                <input
                  type="date"
                  value={rescheduleDate}
                  onChange={(e) => setRescheduleDate(e.target.value)}
                  className="w-full bg-slate-50 text-xs text-slate-900 p-2 rounded-lg border border-slate-300 focus:outline-none focus:border-blue-500 focus:bg-white"
                />
              </div>
              <div>
                <label className="text-xs text-slate-600 block mb-1 font-medium">Time</label>
                <input
                  type="text"
                  value={rescheduleTime}
                  onChange={(e) => setRescheduleTime(e.target.value)}
                  className="w-full bg-slate-50 text-xs text-slate-900 p-2 rounded-lg border border-slate-300 focus:outline-none focus:border-blue-500 focus:bg-white"
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-slate-600 block mb-1 font-medium">Reason for Rescheduling *</label>
              <input
                type="text"
                value={rescheduleReason}
                onChange={(e) => setRescheduleReason(e.target.value)}
                placeholder="e.g. Borrower travelling; tribunal registry requested adjourned filing..."
                className="w-full bg-slate-50 text-xs text-slate-900 p-2 rounded-lg border border-slate-300 focus:outline-none focus:border-blue-500 focus:bg-white"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setReschedulingId(null)}
                className="px-3 py-1.5 bg-slate-100 text-slate-700 text-xs rounded-lg hover:bg-slate-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const targetDate = rescheduleDate || new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0];
                  const reason = rescheduleReason.trim() || 'Rescheduled per operational timeline requirements.';
                  rescheduleFollowUp(reschedulingId, targetDate, rescheduleTime || '11:30 AM', reason);
                  setReschedulingId(null);
                }}
                className="px-4 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors"
              >
                Confirm Reschedule
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
