import React from 'react';
import { NPAProvider, useNPA } from './context/NPAContext';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { ActionModals } from './components/modals/ActionModals';

// Page Views
import { DashboardView } from './components/pages/DashboardView';
import { CaseRegisterView } from './components/pages/CaseRegisterView';
import { CaseDetailView } from './components/pages/CaseDetailView';
import { FollowUpView } from './components/pages/FollowUpView';
import { CalendarView } from './components/pages/CalendarView';
import { TaskBoardView } from './components/pages/TaskBoardView';
import { BorrowersMasterView } from './components/pages/BorrowersMasterView';
import { RecoveryLedgerView } from './components/pages/RecoveryLedgerView';
import { DocumentVaultView } from './components/pages/DocumentVaultView';
import { AdvocateDirectoryView } from './components/pages/AdvocateDirectoryView';
import { NoticesProceedingsView } from './components/pages/NoticesProceedingsView';
import { ReportsAnalyticsView } from './components/pages/ReportsAnalyticsView';
import { AdminSettingsView } from './components/pages/AdminSettingsView';

const AppContent: React.FC = () => {
  const { activeModule } = useNPA();

  const renderActiveView = () => {
    switch (activeModule) {
      case 'dashboard':
        return <DashboardView />;
      case 'cases-all':
        return <CaseRegisterView />;
      case 'cases-drt':
        return <CaseRegisterView forcedCategory="DRT" />;
      case 'cases-nclt':
        return <CaseRegisterView forcedCategory="NCLT" />;
      case 'cases-drtsa':
        return <CaseRegisterView forcedCategory="DRT_SA" />;
      case 'cases-pending':
        return <CaseRegisterView forcedCategory="PENDING" />;
      case 'case-detail':
        return <CaseDetailView />;
      case 'followups':
        return <FollowUpView />;
      case 'hearings':
        return <CalendarView />;
      case 'tasks':
        return <TaskBoardView />;
      case 'borrowers':
      case 'loans':
        return <BorrowersMasterView />;
      case 'recovery':
      case 'settlement-ots':
        return <RecoveryLedgerView />;
      case 'documents':
        return <DocumentVaultView />;
      case 'advocates':
        return <AdvocateDirectoryView />;
      case 'notices':
        return <NoticesProceedingsView />;
      case 'reports':
        return <ReportsAnalyticsView />;
      case 'audit-logs':
        return <AdminSettingsView initialTab="audit" />;
      case 'users':
        return <AdminSettingsView initialTab="users" />;
      case 'settings':
        return <AdminSettingsView initialTab="settings" />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="min-h-screen flex bg-[#f8fafc] text-slate-900 font-sans selection:bg-blue-600 selection:text-white">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto">
          {renderActiveView()}
        </main>
      </div>

      {/* Quick Action Modal Dialogs */}
      <ActionModals />
    </div>
  );
};

export default function App() {
  return (
    <NPAProvider>
      <AppContent />
    </NPAProvider>
  );
}
