import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Plus,
  Bell,
  Shield,
  RotateCcw,
  User as UserIcon,
  ChevronDown,
  Calendar,
  AlertTriangle,
  IndianRupee,
  FileText,
  CheckCircle,
  Clock,
  Landmark,
  Scale,
} from 'lucide-react';
import { useNPA } from '../../context/NPAContext';
import { UserRole } from '../../types';
import { formatINRCompact } from '../../utils/calculations';

export const Header: React.FC = () => {
  const {
    currentUser,
    switchUserRole,
    cases,
    notifications,
    navigateToCase,
    navigateTo,
    globalSearchQuery,
    setGlobalSearchQuery,
    setNewCaseModalOpen,
    setNewFollowUpModalOpen,
    setRecordRecoveryModalOpen,
    setNewHearingModalOpen,
    setNewTaskModalOpen,
    resetDemoData,
  } = useNPA();

  const [isRoleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const [isNotifOpen, setNotifOpen] = useState(false);
  const [isSearchFocused, setSearchFocused] = useState(false);
  const [currentTime, setCurrentTime] = useState<string>('');

  const searchRef = useRef<HTMLDivElement>(null);
  const roleRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  // Live IST Clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const formatted = now.toLocaleDateString('en-IN', {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }) + ' • ' + now.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      }) + ' IST';
      setCurrentTime(formatted);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Close menus on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setSearchFocused(false);
      }
      if (roleRef.current && !roleRef.current.contains(event.target as Node)) {
        setRoleDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter search results
  const searchResults = globalSearchQuery.trim()
    ? cases.filter((c) => {
        const q = globalSearchQuery.toLowerCase();
        return (
          c.borrowerName.toLowerCase().includes(q) ||
          c.caseNumber.toLowerCase().includes(q) ||
          c.internalCaseId.toLowerCase().includes(q) ||
          c.bankName.toLowerCase().includes(q) ||
          c.tribunalName.toLowerCase().includes(q) ||
          c.accountNumber.toLowerCase().includes(q)
        );
      }).slice(0, 6)
    : [];

  const roles: { role: UserRole; title: string; desc: string }[] = [
    { role: 'Super Admin', title: 'Director / Super Admin', desc: 'Full control, financial writes, audit oversight' },
    { role: 'Recovery Officer', title: 'Recovery Officer (SAMB)', desc: 'Borrower follow-ups, recovery entries, OTS review' },
    { role: 'Legal Officer', title: 'Legal Counsel (DRT/NCLT)', desc: 'Tribunal hearings, notices, pleadings, order uploads' },
    { role: 'Viewer', title: 'Auditor / Viewer', desc: 'Read-only access, inspection, reporting exports' },
  ];

  return (
    <header className="sticky top-0 z-30 bg-white/98 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="w-full px-6 py-2.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Left Side: Institutional Authority Title */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold shadow-xs shrink-0">
            <Scale className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold tracking-widest text-slate-500 uppercase">
                STRESSED ASSETS MANAGEMENT & RECOVERY
              </span>
              <span className="text-[9px] font-mono bg-emerald-50 text-emerald-800 border border-emerald-200 px-1.5 py-0.2 rounded font-semibold">
                SYSTEM ACTIVE
              </span>
            </div>
            <h1 className="text-base font-extrabold text-slate-900 tracking-tight leading-none mt-0.5">
              NPA Recovery & Judicial Legal Case Management
            </h1>
            <p className="text-[11px] text-slate-500 mt-0.5 hidden sm:block">
              Central Enforcement Registry • DRT / NCLT IBC / SARFAESI Multi-Tribunal Jurisdiction
            </p>
          </div>
        </div>

        {/* Right Side: Structured in 3 Clean Distinct Lines */}
        <div className="flex flex-col items-end gap-1.5 shrink-0">
          {/* LINE 1: Institutional Status, Live Clock & System Controls */}
          <div className="flex items-center gap-2.5 text-[11px] font-mono text-slate-600">
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-2.5 py-0.5 rounded-md">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-slate-700 font-semibold">32 Accounts Monitored</span>
              <span className="text-slate-300">•</span>
              <span className="text-slate-500">Live DRT/NCLT Sync</span>
            </div>

            <div className="hidden sm:flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-2.5 py-0.5 rounded-md text-slate-700">
              <Clock className="w-3 h-3 text-slate-400" />
              <span>{currentTime || 'Mon, 07 Dec 2026 • Live IST'}</span>
            </div>

            <button
              onClick={() => resetDemoData()}
              title="Reset records to default baseline"
              className="flex items-center gap-1 px-2 py-0.5 text-[10px] text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded border border-slate-200 transition-colors"
            >
              <RotateCcw className="w-2.5 h-2.5 text-slate-400" />
              <span>Reload Baseline</span>
            </button>
          </div>

          {/* LINE 2: Direct Operational Action Toolbar */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setNewCaseModalOpen(true)}
              className="flex items-center gap-1 px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-md shadow-xs transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Register Case</span>
            </button>

            <button
              onClick={() => setNewFollowUpModalOpen(true)}
              className="flex items-center gap-1 px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-md shadow-xs transition-colors"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Log Follow-up</span>
            </button>

            <button
              onClick={() => setRecordRecoveryModalOpen(true)}
              className="flex items-center gap-1 px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-md shadow-xs transition-colors"
            >
              <IndianRupee className="w-3.5 h-3.5" />
              <span>Record Recovery</span>
            </button>

            <button
              onClick={() => setNewHearingModalOpen(true)}
              className="flex items-center gap-1 px-2.5 py-1 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold rounded-md shadow-xs transition-colors"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Schedule Hearing</span>
            </button>

            <button
              onClick={() => setNewTaskModalOpen(true)}
              className="flex items-center gap-1 px-2.5 py-1 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-md shadow-xs transition-colors"
            >
              <CheckCircle className="w-3.5 h-3.5" />
              <span>Create Task</span>
            </button>
          </div>

          {/* LINE 3: Global Case Search, Alerts & Operator Profile */}
          <div className="flex items-center gap-2 w-full justify-end">
            {/* Global Search Bar */}
            <div className="relative w-72 sm:w-80" ref={searchRef}>
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search 32 cases by borrower, case no., bank..."
                value={globalSearchQuery}
                onChange={(e) => setGlobalSearchQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                className="w-full pl-8 pr-3 py-1 bg-slate-50 text-xs text-slate-900 placeholder-slate-400 rounded-lg border border-slate-300 focus:outline-none focus:border-blue-600 focus:bg-white focus:ring-1 focus:ring-blue-100 transition-all font-sans"
              />

              {/* Search Dropdown */}
              {globalSearchQuery.trim().length > 0 && (
                <div className="absolute right-0 top-full mt-1.5 w-96 bg-white rounded-xl border border-slate-200 shadow-2xl overflow-hidden z-50">
                  <div className="px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
                    <span>Matching NPA Accounts ({searchResults.length})</span>
                    <span className="text-[10px] text-slate-400">Click to view profile</span>
                  </div>

                  {searchResults.length === 0 ? (
                    <div className="p-4 text-xs text-slate-500 text-center">
                      No recovery cases matching "{globalSearchQuery}"
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                      {searchResults.map((c) => (
                        <button
                          key={c.id}
                          onClick={() => {
                            navigateToCase(c.id);
                            setGlobalSearchQuery('');
                          }}
                          className="w-full text-left p-2.5 hover:bg-slate-50 transition-colors flex items-start justify-between group"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-xs text-slate-900 group-hover:text-blue-600">
                                {c.borrowerName}
                              </span>
                              <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 border border-slate-200 text-slate-700 font-mono">
                                {c.caseCategory}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-2">
                              <span>{c.caseNumber}</span>
                              <span>•</span>
                              <span>{c.bankName}</span>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-xs font-mono font-bold text-emerald-700">
                              {formatINRCompact(c.totalOutstanding)}
                            </div>
                            <span className="text-[10px] text-slate-500 block">
                              {c.status}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Notifications Alert Center */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => setNotifOpen(!isNotifOpen)}
                className="relative p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors border border-slate-200"
                title="Urgent Alerts & Hearings"
              >
                <Bell className="w-4 h-4" />
                {notifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-600 rounded-full ring-2 ring-white" />
                )}
              </button>

              {isNotifOpen && (
                <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white border border-slate-200 rounded-xl shadow-2xl overflow-hidden z-50">
                  <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                      Tribunal Notices & Alerts ({notifications.length})
                    </span>
                    <button
                      onClick={() => {
                        navigateTo('followups');
                        setNotifOpen(false);
                      }}
                      className="text-[11px] text-blue-600 hover:underline font-medium"
                    >
                      Follow-up Queue →
                    </button>
                  </div>

                  <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-xs text-slate-500 text-center">
                        All clear. No overdue follow-ups or critical hearings pending.
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div key={n.id} className="p-3 hover:bg-slate-50 transition-colors">
                          <div className="flex items-start gap-2.5">
                            <span
                              className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                                n.type === 'urgent'
                                  ? 'bg-rose-600'
                                  : n.type === 'warning'
                                  ? 'bg-amber-500'
                                  : 'bg-blue-600'
                              }`}
                            />
                            <div className="flex-1">
                              <p className="text-xs font-semibold text-slate-900">{n.title}</p>
                              <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">{n.message}</p>
                              <span className="text-[10px] text-slate-400 mt-1 block font-mono">{n.timestamp}</span>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Operator Profile Switcher */}
            <div className="relative" ref={roleRef}>
              <button
                onClick={() => setRoleDropdownOpen(!isRoleDropdownOpen)}
                className="flex items-center gap-2 px-2.5 py-1 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg shadow-2xs transition-colors"
              >
                <div className="w-5 h-5 rounded-md bg-blue-100 text-blue-800 flex items-center justify-center font-bold text-[10px]">
                  <Shield className="w-3 h-3" />
                </div>
                <div className="text-left hidden sm:block">
                  <div className="text-[11px] font-bold text-slate-900 leading-tight">
                    {currentUser.name.split(' ')[0]}
                  </div>
                  <div className="text-[9px] uppercase font-semibold text-blue-700 leading-none">
                    {currentUser.role}
                  </div>
                </div>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {isRoleDropdownOpen && (
                <div className="absolute right-0 top-full mt-2 w-72 bg-white border border-slate-200 rounded-xl shadow-2xl py-2 z-50">
                  <div className="px-3 pb-2 mb-1 border-b border-slate-100">
                    <span className="text-[11px] uppercase tracking-wider font-semibold text-slate-500 block">
                      Active User Perspective
                    </span>
                    <span className="text-[10px] text-slate-400">
                      Switch access rights and dashboard views
                    </span>
                  </div>
                  <div className="space-y-1 px-1">
                    {roles.map((r) => {
                      const isActive = currentUser.role === r.role;
                      return (
                        <button
                          key={r.role}
                          onClick={() => {
                            switchUserRole(r.role);
                            setRoleDropdownOpen(false);
                          }}
                          className={`w-full text-left p-2 rounded-lg transition-colors flex items-start gap-2.5 ${
                            isActive ? 'bg-blue-50 border border-blue-200' : 'hover:bg-slate-50'
                          }`}
                        >
                          <Shield className={`w-4 h-4 mt-0.5 shrink-0 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                          <div>
                            <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                              <span>{r.role}</span>
                              {isActive && (
                                <span className="text-[9px] bg-blue-600 text-white px-1.5 py-0.2 rounded font-bold font-mono">
                                  ACTIVE
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{r.desc}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
