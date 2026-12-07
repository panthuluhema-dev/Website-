import React, { useState } from 'react';
import {
  Settings,
  History,
  Users,
  RotateCcw,
  CheckCircle2,
  Search,
} from 'lucide-react';
import { useNPA } from '../../context/NPAContext';

interface AdminSettingsViewProps {
  initialTab?: 'users' | 'audit' | 'settings';
}

export const AdminSettingsView: React.FC<AdminSettingsViewProps> = ({ initialTab = 'settings' }) => {
  const {
    users,
    currentUser,
    switchUserRole,
    auditLogs,
    systemSettings,
    updateSystemSettings,
    resetDemoData,
  } = useNPA();

  const [activeTab, setActiveTab] = useState<'users' | 'audit' | 'settings'>(initialTab);
  const [auditSearch, setAuditSearch] = useState('');

  // Settings form state
  const [bankName, setBankName] = useState(systemSettings.defaultBankName);
  const [branch, setBranch] = useState(systemSettings.defaultBranch);
  const [escalationDays, setEscalationDays] = useState(systemSettings.escalationDaysThreshold);
  const [isSavedNotice, setIsSavedNotice] = useState(false);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSystemSettings({
      defaultBankName: bankName,
      defaultBranch: branch,
      escalationDaysThreshold: Number(escalationDays),
    });
    setIsSavedNotice(true);
    setTimeout(() => setIsSavedNotice(false), 3000);
  };

  const filteredLogs = auditLogs.filter((log) => {
    if (auditSearch.trim()) {
      const q = auditSearch.toLowerCase();
      return (
        log.action.toLowerCase().includes(q) ||
        log.details.toLowerCase().includes(q) ||
        log.user.toLowerCase().includes(q) ||
        log.module.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const [resetMessage, setResetMessage] = useState(false);

  return (
    <div className="w-full px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-semibold text-slate-700 uppercase tracking-wider">
              ADMINISTRATION & GOVERNANCE
            </span>
            <span className="text-xs bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded font-mono font-semibold">
              Active: {currentUser.role}
            </span>
            {resetMessage && (
              <span className="text-xs bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded font-medium">
                Default 32 NPA portfolio accounts restored successfully
              </span>
            )}
          </div>
          <h1 className="text-xl font-bold text-slate-900 mt-1">System Governance & Audit Trail</h1>
          <p className="text-xs text-slate-600 mt-1 max-w-2xl">
            Access control policies, statutory audit trail logs, tribunal parameters, and multi-user configurations.
          </p>
        </div>

        <button
          onClick={() => {
            resetDemoData();
            setResetMessage(true);
            setTimeout(() => setResetMessage(false), 4000);
          }}
          className="flex items-center gap-1.5 px-3 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-lg border border-slate-300 transition-colors shadow-2xs"
        >
          <RotateCcw className="w-3.5 h-3.5 text-amber-600" />
          <span>Reset 32 Demo Cases</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-2 text-xs font-medium">
        <button
          onClick={() => setActiveTab('settings')}
          className={`py-2.5 px-4 border-b-2 font-semibold transition-colors flex items-center gap-2 ${
            activeTab === 'settings'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>System Settings</span>
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`py-2.5 px-4 border-b-2 font-semibold transition-colors flex items-center gap-2 ${
            activeTab === 'users'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>User Management ({users.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('audit')}
          className={`py-2.5 px-4 border-b-2 font-semibold transition-colors flex items-center gap-2 ${
            activeTab === 'audit'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <History className="w-4 h-4" />
          <span>Audit Trail ({auditLogs.length})</span>
        </button>
      </div>

      {/* Tab: System Settings */}
      {activeTab === 'settings' && (
        <form onSubmit={handleSaveSettings} className="bg-white border border-slate-200 rounded-xl p-6 space-y-6 shadow-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Bank & Recovery System Configurations
            </h3>
            {isSavedNotice && (
              <span className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> Settings updated successfully
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="text-slate-600 font-medium block mb-1">Default Financial Institution</label>
              <input
                type="text"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                className="w-full bg-slate-50 text-slate-900 p-2.5 rounded-lg border border-slate-300 focus:outline-none focus:border-blue-500 focus:bg-white"
              />
            </div>
            <div>
              <label className="text-slate-600 font-medium block mb-1">Default Recovery Branch (SAMB / HO)</label>
              <input
                type="text"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className="w-full bg-slate-50 text-slate-900 p-2.5 rounded-lg border border-slate-300 focus:outline-none focus:border-blue-500 focus:bg-white"
              />
            </div>
            <div>
              <label className="text-slate-600 font-medium block mb-1">Overdue Escalation Days Threshold</label>
              <input
                type="number"
                value={escalationDays}
                onChange={(e) => setEscalationDays(Number(e.target.value))}
                className="w-full bg-slate-50 text-slate-900 p-2.5 rounded-lg border border-slate-300 focus:outline-none focus:border-blue-500 focus:bg-white"
              />
            </div>
            <div>
              <label className="text-slate-600 font-medium block mb-1">Currency Code</label>
              <input
                type="text"
                disabled
                value="INR (Indian Rupee - ₹)"
                className="w-full bg-slate-100 text-slate-500 p-2.5 rounded-lg border border-slate-200 cursor-not-allowed"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex justify-end">
            <button
              type="submit"
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors"
            >
              Save Configuration
            </button>
          </div>
        </form>
      )}

      {/* Tab: Users */}
      {activeTab === 'users' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 shadow-xs">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
            System Operators & Role Access Control (RBAC)
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {users.map((u) => {
              const isCurrent = currentUser.role === u.role;
              return (
                <div
                  key={u.id}
                  className={`p-4 rounded-xl border transition-all ${
                    isCurrent
                      ? 'bg-blue-50/50 border-blue-400 shadow-xs'
                      : 'bg-white border-slate-200 shadow-2xs'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">{u.name}</span>
                        {isCurrent && (
                          <span className="text-[9px] bg-blue-600 text-white px-1.5 py-0.2 rounded font-bold font-mono">
                            YOU
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-blue-700 font-semibold mt-0.5">{u.designation}</div>
                      <div className="text-[11px] text-slate-600 mt-1">{u.branch}</div>
                      <div className="text-[11px] text-slate-500 font-mono mt-0.5">{u.email} • {u.phone}</div>
                    </div>

                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                        u.role === 'Super Admin'
                          ? 'bg-purple-100 text-purple-900 border border-purple-200'
                          : u.role === 'Recovery Officer'
                          ? 'bg-emerald-100 text-emerald-900 border border-emerald-200'
                          : u.role === 'Legal Officer'
                          ? 'bg-blue-100 text-blue-900 border border-blue-200'
                          : 'bg-slate-100 text-slate-700 border border-slate-200'
                      }`}
                    >
                      {u.role}
                    </span>
                  </div>

                  <div className="mt-3 pt-3 border-t border-slate-200 flex items-center justify-between text-xs">
                    <span className="text-[10px] text-slate-500">Status: Active</span>
                    <button
                      onClick={() => switchUserRole(u.role)}
                      className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-xs transition-colors border border-slate-200"
                    >
                      Switch to this Profile
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab: Audit Logs */}
      {activeTab === 'audit' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <div className="relative max-w-sm w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Filter audit entries by action, module, user..."
                value={auditSearch}
                onChange={(e) => setAuditSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 bg-white text-xs text-slate-900 rounded-lg border border-slate-300 focus:outline-none focus:border-blue-500"
              />
            </div>
            <span className="text-xs text-slate-500 font-mono">
              Showing {filteredLogs.length} events
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[10px] font-semibold">
                  <th className="py-2.5 px-4">Timestamp</th>
                  <th className="py-2.5 px-4">Operator</th>
                  <th className="py-2.5 px-4">Role</th>
                  <th className="py-2.5 px-4">Action</th>
                  <th className="py-2.5 px-4">Module</th>
                  <th className="py-2.5 px-4">Audit Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-sans">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/80">
                    <td className="py-2.5 px-4 font-mono text-slate-500 whitespace-nowrap">{log.timestamp}</td>
                    <td className="py-2.5 px-4 font-semibold text-slate-900">{log.user}</td>
                    <td className="py-2.5 px-4">
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-100 text-slate-700 border border-slate-200">
                        {log.role}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-blue-700 font-medium">{log.action}</td>
                    <td className="py-2.5 px-4 text-slate-600">{log.module}</td>
                    <td className="py-2.5 px-4 text-slate-700">{log.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
