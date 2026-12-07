import React from 'react';
import {
  LayoutDashboard,
  Briefcase,
  Scale,
  Landmark,
  ShieldAlert,
  Clock,
  PhoneCall,
  Calendar,
  CheckSquare,
  Users,
  CreditCard,
  IndianRupee,
  Handshake,
  FolderLock,
  Gavel,
  FileSpreadsheet,
  BarChart3,
  History,
  ShieldCheck,
  Settings,
} from 'lucide-react';
import { useNPA } from '../../context/NPAContext';
import { isOverdue } from '../../utils/calculations';

interface NavGroup {
  label: string;
  items: {
    id: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number | string;
    badgeColor?: string;
  }[];
}

export const Sidebar: React.FC = () => {
  const { activeModule, navigateTo, cases, followUps, hearings } = useNPA();

  // Dynamic counts
  const totalCasesCount = cases.length;
  const drtCasesCount = cases.filter((c) => c.caseCategory === 'DRT').length;
  const ncltCasesCount = cases.filter((c) => c.caseCategory === 'NCLT').length;
  const drtSaCasesCount = cases.filter((c) => c.caseCategory === 'DRT_SA').length;
  const pendingCasesCount = cases.filter((c) => c.caseCategory === 'PENDING' || c.status === 'Pending').length;
  
  const overdueFollowUpsCount = followUps.filter((f) => !f.isCompleted && isOverdue(f.dueDate)).length;
  const upcomingHearingsCount = hearings.filter((h) => h.status === 'Scheduled').length;

  const navGroups: NavGroup[] = [
    {
      label: 'MAIN',
      items: [
        { id: 'dashboard', label: 'Main Dashboard', icon: LayoutDashboard },
      ],
    },
    {
      label: 'LEGAL PROCEEDINGS',
      items: [
        { id: 'cases-all', label: 'All Cases Register', icon: Briefcase, badge: totalCasesCount },
        { id: 'cases-drt', label: 'DRT Cases (OA/RC)', icon: Scale, badge: drtCasesCount },
        { id: 'cases-nclt', label: 'NCLT Cases (IBC)', icon: Landmark, badge: ncltCasesCount },
        { id: 'cases-drtsa', label: 'DRT SA Cases (SARFAESI)', icon: ShieldAlert, badge: drtSaCasesCount },
        { id: 'cases-pending', label: 'Pending Proceedings', icon: Clock, badge: pendingCasesCount },
      ],
    },
    {
      label: 'DAILY OPERATIONS',
      items: [
        {
          id: 'followups',
          label: 'Follow-up Management',
          icon: PhoneCall,
          badge: overdueFollowUpsCount > 0 ? `${overdueFollowUpsCount} Overdue` : undefined,
          badgeColor: 'bg-rose-100 text-rose-700 border border-rose-200 font-bold',
        },
        {
          id: 'hearings',
          label: 'Hearings & Calendar',
          icon: Calendar,
          badge: upcomingHearingsCount,
        },
        { id: 'tasks', label: 'Task Management', icon: CheckSquare },
      ],
    },
    {
      label: 'PORTFOLIO & FINANCIALS',
      items: [
        { id: 'borrowers', label: 'Borrower Master', icon: Users },
        { id: 'loans', label: 'Loan Accounts', icon: CreditCard },
        { id: 'recovery', label: 'Recovery Ledger', icon: IndianRupee },
        { id: 'settlement-ots', label: 'Settlement & OTS', icon: Handshake },
        { id: 'documents', label: 'Document Vault', icon: FolderLock },
        { id: 'advocates', label: 'Advocate Directory', icon: Gavel },
        { id: 'notices', label: 'Notices & Actions', icon: FileSpreadsheet },
      ],
    },
    {
      label: 'INTELLIGENCE & ADMIN',
      items: [
        { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
        { id: 'audit-logs', label: 'Audit Trail & Logs', icon: History },
        { id: 'users', label: 'User Management', icon: ShieldCheck },
        { id: 'settings', label: 'System Settings', icon: Settings },
      ],
    },
  ];

  return (
    <aside className="w-64 bg-slate-50 border-r border-slate-200 flex flex-col h-screen select-none shrink-0 sticky top-0 z-40">
      {/* Brand Header */}
      <div className="h-16 flex items-center gap-3 px-5 border-b border-slate-200 bg-white">
        <div className="w-9 h-9 rounded-lg bg-blue-700 flex items-center justify-center text-white shadow-xs">
          <Scale className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-slate-900 text-sm tracking-wide">NPAR-LMS</span>
            <span className="text-[10px] bg-blue-50 text-blue-700 border border-blue-200 px-1.5 py-0.2 rounded font-mono font-semibold">
              v3.0
            </span>
          </div>
          <p className="text-[10px] text-slate-500 truncate max-w-[150px] font-medium">
            NPA Recovery & Legal Suites
          </p>
        </div>
      </div>

      {/* Nav Menu */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {navGroups.map((group) => (
          <div key={group.label} className="space-y-1">
            <div className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              {group.label}
            </div>

            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = activeModule === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => navigateTo(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 text-xs font-medium rounded-lg transition-all group ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-xs font-semibold'
                      : 'text-slate-700 hover:text-slate-900 hover:bg-slate-200/60'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        isActive ? 'text-white' : 'text-slate-500 group-hover:text-slate-800'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </div>

                  {item.badge !== undefined && (
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-semibold shrink-0 ${
                        item.badgeColor
                          ? item.badgeColor
                          : isActive
                          ? 'bg-blue-700 text-white'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* Footer Info */}
      <div className="p-3.5 border-t border-slate-200 bg-white text-[11px] text-slate-600">
        <div className="flex items-center justify-between font-medium">
          <span className="text-[10px] text-slate-500 uppercase tracking-wider">Stressed Assets Portfolio</span>
          <span className="text-[10px] font-mono text-emerald-700 font-bold">32 ACCOUNTS</span>
        </div>
        <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2 overflow-hidden">
          <div className="bg-emerald-600 h-full w-[25.8%]" />
        </div>
        <div className="flex justify-between items-center text-[10px] text-slate-500 mt-1 font-mono">
          <span>Target ₹500 Cr</span>
          <span className="text-emerald-700 font-bold">₹241.4 Cr Rec.</span>
        </div>
      </div>
    </aside>
  );
};
