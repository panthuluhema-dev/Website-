import React, { useState } from 'react';
import {
  ArrowLeft,
  Briefcase,
  Scale,
  Landmark,
  ShieldAlert,
  IndianRupee,
  Calendar,
  AlertTriangle,
  FileText,
  CheckCircle2,
  Phone,
  Mail,
  MapPin,
  Clock,
  Plus,
  Edit,
  Trash2,
  Download,
  Building,
  User,
  ExternalLink,
  Shield,
  Handshake,
  FolderOpen,
  FileCheck,
  History,
} from 'lucide-react';
import { useNPA } from '../../context/NPAContext';
import { LegalCase, CaseStatus, CasePriority } from '../../types';
import {
  formatINR,
  formatINRCompact,
  isOverdue,
  isToday,
} from '../../utils/calculations';

export const CaseDetailView: React.FC = () => {
  const {
    cases,
    selectedCaseId,
    navigateTo,
    updateCase,
    followUps,
    hearings,
    tasks,
    recoveries,
    documents,
    notices,
    auditLogs,
    currentUser,
    setNewFollowUpModalOpen,
    setRecordRecoveryModalOpen,
    setNewHearingModalOpen,
    setNewTaskModalOpen,
    setUploadDocModalOpen,
    setNewNoticeModalOpen,
    completeFollowUp,
    updateTaskStatus,
  } = useNPA();

  const [activeTab, setActiveTab] = useState<
    | 'overview'
    | 'legal'
    | 'financials'
    | 'followups'
    | 'hearings'
    | 'tasks'
    | 'documents'
    | 'notices'
    | 'audit'
  >('overview');

  // Complete follow-up dialog state
  const [completingFollowUpId, setCompletingFollowUpId] = useState<string | null>(null);
  const [completeOutcome, setCompleteOutcome] = useState('');
  const [nextFollowUpDate, setNextFollowUpDate] = useState('');

  // Find selected case
  const currentCase = cases.find((c) => c.id === selectedCaseId) || cases[0];

  if (!currentCase) {
    return (
      <div className="p-8 text-center text-slate-500">
        <p>No case selected.</p>
        <button
          onClick={() => navigateTo('cases-all')}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-semibold shadow-xs"
        >
          Return to All Cases
        </button>
      </div>
    );
  }

  // Filter linked items
  const caseFollowUps = followUps.filter((f) => f.caseId === currentCase.id);
  const caseHearings = hearings.filter((h) => h.caseId === currentCase.id);
  const caseTasks = tasks.filter((t) => t.caseId === currentCase.id);
  const caseRecoveries = recoveries.filter((r) => r.caseId === currentCase.id);
  const caseDocuments = documents.filter((d) => d.caseId === currentCase.id);
  const caseNotices = notices.filter((n) => n.caseId === currentCase.id);
  const caseAuditLogs = auditLogs.filter((a) => a.caseId === currentCase.id);

  const tabs = [
    { id: 'overview', label: '1. Overview', count: null },
    { id: 'legal', label: '2. Legal & Tribunal', count: null },
    { id: 'financials', label: '3. Financials & OTS', count: caseRecoveries.length },
    { id: 'followups', label: '4. Follow-up Logs', count: caseFollowUps.length },
    { id: 'hearings', label: '5. Hearings & Orders', count: caseHearings.length },
    { id: 'tasks', label: '6. Officer Tasks', count: caseTasks.length },
    { id: 'documents', label: '7. Document Vault', count: caseDocuments.length },
    { id: 'notices', label: '8. Legal Notices', count: caseNotices.length },
    { id: 'audit', label: '9. Audit Timeline', count: caseAuditLogs.length },
  ];

  return (
    <div className="w-full px-6 lg:px-8 py-6 space-y-6">
      {/* Top Breadcrumb & Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          onClick={() => navigateTo('cases-all')}
          className="flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Case Register</span>
        </button>

        <div className="flex items-center gap-2">
          {/* Status Quick Updater */}
          <div className="flex items-center gap-1.5 bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-xs shadow-xs">
            <span className="text-slate-500 font-medium">Status:</span>
            <select
              value={currentCase.status}
              onChange={(e) => updateCase(currentCase.id, { status: e.target.value as CaseStatus })}
              className="bg-transparent text-slate-900 font-bold focus:outline-none cursor-pointer"
            >
              <option value="New">New</option>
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

          {/* Priority Quick Updater */}
          <div className="flex items-center gap-1.5 bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-xs shadow-xs">
            <span className="text-slate-500 font-medium">Priority:</span>
            <select
              value={currentCase.priority}
              onChange={(e) => updateCase(currentCase.id, { priority: e.target.value as CasePriority })}
              className="bg-transparent text-slate-900 font-bold focus:outline-none cursor-pointer"
            >
              <option value="Critical" className="text-rose-700">Critical</option>
              <option value="High" className="text-amber-700">High</option>
              <option value="Medium" className="text-blue-700">Medium</option>
              <option value="Low" className="text-slate-600">Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Case Header Hero Box */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="px-2.5 py-0.5 rounded text-[11px] font-mono font-bold bg-blue-50 text-blue-800 border border-blue-200">
                {currentCase.internalCaseId}
              </span>
              <span className="px-2.5 py-0.5 rounded text-[11px] font-mono font-bold bg-purple-50 text-purple-800 border border-purple-200">
                {currentCase.caseNumber}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                  currentCase.caseCategory === 'DRT'
                    ? 'bg-blue-100 text-blue-800 border border-blue-200'
                    : currentCase.caseCategory === 'NCLT'
                    ? 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                    : 'bg-rose-100 text-rose-800 border border-rose-200'
                }`}
              >
                {currentCase.caseCategory} PROCEEDING
              </span>
            </div>

            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              {currentCase.borrowerName}
            </h1>
            <p className="text-xs text-slate-600 flex items-center gap-2 font-medium">
              <span className="font-semibold text-slate-900">{currentCase.companyName}</span>
              <span>•</span>
              <span>{currentCase.bankName} ({currentCase.branchName})</span>
              <span>•</span>
              <span className="font-mono text-slate-500">A/C: {currentCase.accountNumber}</span>
            </p>
          </div>

          {/* Financial summary snapshot */}
          <div className="flex items-center gap-6 bg-slate-50 p-4 rounded-xl border border-slate-200 shrink-0">
            <div>
              <div className="text-[10px] uppercase text-slate-500 font-bold">Total Outstanding</div>
              <div className="text-lg font-mono font-extrabold text-slate-900 tabular-nums">
                {formatINRCompact(currentCase.totalOutstanding)}
              </div>
              <div className="text-[10px] text-slate-500 font-mono">
                Sanctioned: {formatINRCompact(currentCase.sanctionedAmount)}
              </div>
            </div>

            <div className="h-10 w-px bg-slate-200" />

            <div>
              <div className="text-[10px] uppercase text-slate-500 font-bold">Recovered</div>
              <div className="text-lg font-mono font-extrabold text-emerald-700 tabular-nums">
                {formatINRCompact(currentCase.recoveredAmount)}
              </div>
              <div className="text-[10px] font-mono text-emerald-700 font-bold">
                {currentCase.recoveryPercentage}% Rec.
              </div>
            </div>

            <div className="h-10 w-px bg-slate-200" />

            <div>
              <div className="text-[10px] uppercase text-slate-500 font-bold">Balance Due</div>
              <div className="text-lg font-mono font-extrabold text-amber-800 tabular-nums">
                {formatINRCompact(currentCase.remainingOutstanding)}
              </div>
              <div className="text-[10px] text-slate-500 font-mono">
                Int: {formatINRCompact(currentCase.interestOutstanding)}
              </div>
            </div>
          </div>
        </div>

        {/* Quick actions for this specific case */}
        <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-4 text-slate-600">
            <span>Tribunal: <strong className="text-slate-900">{currentCase.tribunalName.split('(')[0]}</strong></span>
            <span>Advocate: <strong className="text-slate-900">{currentCase.advocateName}</strong></span>
            <span>Next Hearing: <strong className="text-purple-800 font-mono font-bold">{currentCase.nextHearingDate || 'None'}</strong></span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setNewFollowUpModalOpen(true, currentCase.id)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 rounded-lg border border-amber-200 font-semibold transition-colors"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
              <span>Log Follow-up</span>
            </button>
            <button
              onClick={() => setRecordRecoveryModalOpen(true, currentCase.id)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 rounded-lg border border-emerald-200 font-semibold transition-colors"
            >
              <IndianRupee className="w-3.5 h-3.5 text-emerald-600" />
              <span>Record Recovery</span>
            </button>
            <button
              onClick={() => setNewHearingModalOpen(true, currentCase.id)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-900 rounded-lg border border-purple-200 font-semibold transition-colors"
            >
              <Calendar className="w-3.5 h-3.5 text-purple-600" />
              <span>Schedule Hearing</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="border-b border-slate-200 flex overflow-x-auto gap-2 text-xs font-semibold">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id as any)}
            className={`py-3 px-3.5 border-b-2 font-bold transition-all shrink-0 flex items-center gap-1.5 ${
              activeTab === t.id
                ? 'border-blue-600 text-blue-700 bg-blue-50/40'
                : 'border-transparent text-slate-500 hover:text-slate-900 hover:border-slate-300'
            }`}
          >
            <span>{t.label}</span>
            {t.count !== null && (
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-100 text-slate-700 border border-slate-200">
                {t.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Tab 1: Overview */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Borrower & Facility Information */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 mb-4 flex items-center gap-2">
                <User className="w-4 h-4 text-blue-600" />
                <span>Borrower Master & Contact Details</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-slate-500 block text-[11px] font-medium">Primary Borrower / Guarantor</span>
                  <span className="font-bold text-slate-900 text-sm">{currentCase.borrowerName}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px] font-medium">Enterprise / Entity Name</span>
                  <span className="font-bold text-slate-900 text-sm">{currentCase.companyName}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px] font-medium">Contact Telephone</span>
                  <span className="font-mono text-slate-800 flex items-center gap-1 mt-0.5 font-semibold">
                    <Phone className="w-3 h-3 text-slate-400" />
                    {currentCase.borrowerPhone}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px] font-medium">Official Email</span>
                  <span className="font-mono text-slate-800 flex items-center gap-1 mt-0.5">
                    <Mail className="w-3 h-3 text-slate-400" />
                    {currentCase.borrowerEmail}
                  </span>
                </div>
                <div className="md:col-span-2">
                  <span className="text-slate-500 block text-[11px] font-medium">Registered Address / Collateral Location</span>
                  <span className="text-slate-700 flex items-start gap-1 mt-0.5 leading-relaxed font-medium">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                    {currentCase.borrowerAddress}
                  </span>
                </div>
              </div>
            </div>

            {/* Loan Account Specifics */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 mb-4 flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-emerald-600" />
                <span>Credit Facility & NPA Classification</span>
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono">
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-sans font-medium">Loan Facility Type</span>
                  <span className="text-slate-900 font-bold">{currentCase.loanType}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-sans font-medium">A/C Opening Date</span>
                  <span className="text-slate-800">{currentCase.accountOpenDate}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-sans font-medium">NPA Classification Date</span>
                  <span className="text-rose-700 font-bold">{currentCase.npaDate}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-sans font-medium">Lending Branch</span>
                  <span className="text-slate-800 font-sans">{currentCase.branchName}</span>
                </div>
              </div>
            </div>

            {/* Internal Strategy & Case Remarks */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 mb-2 flex items-center gap-2">
                <FileText className="w-4 h-4 text-purple-600" />
                <span>Internal Recovery Strategy & Proceeding Remarks</span>
              </h3>
              <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-lg border border-slate-200 font-medium">
                {currentCase.internalRemarks}
              </p>
            </div>
          </div>

          {/* Right Column: Key Officers & Immediate Next Action */}
          <div className="space-y-6">
            {/* Immediate Action Card */}
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 shadow-xs">
              <div className="flex items-center gap-2 text-amber-800 text-xs font-bold uppercase tracking-wider">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <span>Immediate Next Action</span>
              </div>
              <p className="text-xs text-amber-950 font-bold mt-2 leading-relaxed">
                {currentCase.nextActionRequired}
              </p>
              {currentCase.nextHearingDate && (
                <div className="mt-3 pt-3 border-t border-amber-200 text-[11px] text-amber-800">
                  Target Date: <strong className="font-mono text-slate-900">{currentCase.nextHearingDate}</strong>
                </div>
              )}
            </div>

            {/* Officer Assignment */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs text-xs space-y-3">
              <h3 className="font-bold uppercase tracking-wider text-slate-800 text-[11px]">
                Assigned Case Custodians
              </h3>

              <div>
                <span className="text-slate-500 text-[10px] uppercase font-medium">Recovery Officer</span>
                <div className="font-bold text-slate-900 mt-0.5">{currentCase.assignedOfficer}</div>
                <div className="text-[11px] text-slate-500 font-mono">{currentCase.assignedOfficerEmail}</div>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <span className="text-slate-500 text-[10px] uppercase font-medium">Panel Advocate Counsel</span>
                <div className="font-bold text-slate-900 mt-0.5">{currentCase.advocateName}</div>
                <div className="text-[11px] text-slate-600 font-mono">{currentCase.advocatePhone}</div>
                <div className="text-[11px] text-slate-600 font-mono">{currentCase.advocateEmail}</div>
              </div>
            </div>

            {/* Quick Metrics */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">Total Follow-ups:</span>
                <span className="font-mono font-bold text-slate-900">{caseFollowUps.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Hearings Scheduled:</span>
                <span className="font-mono font-bold text-slate-900">{caseHearings.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Recovery Transactions:</span>
                <span className="font-mono font-bold text-emerald-700">{caseRecoveries.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Documents Vaulted:</span>
                <span className="font-mono font-bold text-blue-700">{caseDocuments.length}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Legal & Tribunal Details */}
      {activeTab === 'legal' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 mb-4 flex items-center gap-2">
              <Scale className="w-4 h-4 text-purple-600" />
              <span>Tribunal & Proceeding Formal Record</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs font-mono">
              <div>
                <span className="text-slate-500 block text-[10px] uppercase font-sans font-medium">Tribunal / Bench</span>
                <span className="text-slate-900 font-bold font-sans">{currentCase.tribunalName}</span>
                <span className="text-[11px] text-slate-500 block mt-0.5 font-sans">{currentCase.benchDetails}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] uppercase font-sans font-medium">Official Case Number</span>
                <span className="text-purple-800 font-bold text-sm">{currentCase.caseNumber}</span>
                <span className="text-[11px] text-slate-500 block mt-0.5">Filing No: {currentCase.filingNumber}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] uppercase font-sans font-medium">Filing / Reg. Date</span>
                <span className="text-slate-800">{currentCase.filingDate}</span>
                <span className="text-[11px] text-slate-500 block mt-0.5">Reg: {currentCase.registrationDate}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] uppercase font-sans font-medium">Current Proceeding Stage</span>
                <span className="text-blue-700 font-bold font-sans">{currentCase.currentProceedingStage}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5 pt-4 border-t border-slate-100 text-xs">
              <div>
                <span className="text-slate-500 block text-[10px] uppercase font-medium">Applicant Details</span>
                <div className="text-slate-800 font-medium mt-1">{currentCase.applicantDetails}</div>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] uppercase font-medium">Respondent Details</span>
                <div className="text-slate-800 font-medium mt-1">{currentCase.respondentDetails}</div>
              </div>
            </div>

            {/* Last Order Summary */}
            <div className="mt-5 pt-4 border-t border-slate-100 text-xs">
              <div className="flex items-center justify-between mb-1">
                <span className="text-slate-500 text-[10px] uppercase font-bold">Last Tribunal Order Passed</span>
                {currentCase.lastOrderDate && (
                  <span className="font-mono text-slate-600 font-semibold">Order Date: {currentCase.lastOrderDate}</span>
                )}
              </div>
              <p className="bg-slate-50 p-4 rounded-lg border border-slate-200 text-slate-700 leading-relaxed font-sans font-medium">
                {currentCase.lastOrderSummary || 'Pleadings in progress. Awaiting formal judicial orders.'}
              </p>
            </div>
          </div>

          {/* Module-Specific Deep Information (DRT vs NCLT vs DRT SA) */}
          {currentCase.drtDetails && (
            <div className="bg-white border border-blue-200 rounded-xl p-6 shadow-xs">
              <h3 className="text-xs font-bold uppercase tracking-wider text-blue-800 mb-3 flex items-center gap-2">
                <Scale className="w-4 h-4 text-blue-600" />
                <span>DRT Original Application (OA) & Recovery Certificate (RC) Provisions</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
                <div>
                  <span className="text-slate-500 block text-[10px] font-sans font-medium">OA Number</span>
                  <span className="text-slate-900 font-bold">{currentCase.drtDetails.oaNumber}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] font-sans font-medium">Recovery Certificate (RC)</span>
                  <span className="text-emerald-700 font-bold">{currentCase.drtDetails.recoveryCertificateNo || 'Pending Issuance'}</span>
                  {currentCase.drtDetails.recoveryCertificateAmount && (
                    <span className="text-[11px] text-slate-600 block">
                      Amt: {formatINR(currentCase.drtDetails.recoveryCertificateAmount)}
                    </span>
                  )}
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] font-sans font-medium">Execution Application</span>
                  <span className="text-slate-800">{currentCase.drtDetails.executionApplicationNo || 'Awaiting RC transmission'}</span>
                </div>
              </div>
            </div>
          )}

          {currentCase.ncltDetails && (
            <div className="bg-white border border-indigo-200 rounded-xl p-6 shadow-xs">
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-800 mb-3 flex items-center gap-2">
                <Landmark className="w-4 h-4 text-indigo-600" />
                <span>NCLT Corporate Insolvency Resolution (IBC) Particulars</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs font-mono">
                <div>
                  <span className="text-slate-500 block text-[10px] font-sans font-medium">Company Petition</span>
                  <span className="text-slate-900 font-bold">{currentCase.ncltDetails.companyPetitionNo}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] font-sans font-medium">IBC Section</span>
                  <span className="text-indigo-700 font-bold">{currentCase.ncltDetails.sectionIBC}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] font-sans font-medium">CIN Number</span>
                  <span className="text-slate-800">{currentCase.ncltDetails.cin}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] font-sans font-medium">Resolution Professional</span>
                  <span className="text-slate-900 font-sans font-medium">{currentCase.ncltDetails.rpName || currentCase.ncltDetails.irpName || 'Not Appointed'}</span>
                </div>
              </div>
            </div>
          )}

          {currentCase.drtSaDetails && (
            <div className="bg-white border border-rose-200 rounded-xl p-6 shadow-xs">
              <h3 className="text-xs font-bold uppercase tracking-wider text-rose-800 mb-3 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-600" />
                <span>DRT Securitisation Application (SA Sec 17 SARFAESI)</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
                <div>
                  <span className="text-slate-500 block text-[10px] font-sans font-medium">SA Number</span>
                  <span className="text-slate-900 font-bold">{currentCase.drtSaDetails.saNumber}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] font-sans font-medium">Stay Status</span>
                  <span className={`font-bold ${currentCase.drtSaDetails.stayStatus.includes('Stay') ? 'text-rose-700' : 'text-emerald-700'}`}>
                    {currentCase.drtSaDetails.stayStatus}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] font-sans font-medium">Relief Sought</span>
                  <span className="text-slate-800 font-sans">{currentCase.drtSaDetails.reliefSought}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Financials & OTS */}
      {activeTab === 'financials' && (
        <div className="space-y-6">
          {/* Detailed Ledger Breakdown */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Comprehensive Debt & Recovery Ledger
                </h3>
                <p className="text-xs text-slate-500">Strict interest and charge calculations in Indian Rupees</p>
              </div>
              <button
                onClick={() => setRecordRecoveryModalOpen(true, currentCase.id)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Record Recovery Entry</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 font-mono text-xs">
              <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200">
                <span className="text-[10px] text-slate-500 uppercase font-sans font-medium">Principal Outstanding</span>
                <div className="text-sm font-bold text-slate-900 mt-1">{formatINR(currentCase.principalOutstanding)}</div>
              </div>
              <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200">
                <span className="text-[10px] text-slate-500 uppercase font-sans font-medium">Interest Accrued</span>
                <div className="text-sm font-bold text-slate-900 mt-1">{formatINR(currentCase.interestOutstanding)}</div>
              </div>
              <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200">
                <span className="text-[10px] text-slate-500 uppercase font-sans font-medium">Penal & Legal</span>
                <div className="text-sm font-bold text-slate-700 mt-1">
                  {formatINR(currentCase.penalCharges + currentCase.otherCharges)}
                </div>
              </div>
              <div className="p-3.5 bg-blue-50 rounded-lg border border-blue-200">
                <span className="text-[10px] text-blue-700 uppercase font-sans font-bold">Total Outstanding</span>
                <div className="text-sm font-extrabold text-blue-900 mt-1">{formatINR(currentCase.totalOutstanding)}</div>
              </div>
              <div className="p-3.5 bg-emerald-50 rounded-lg border border-emerald-200">
                <span className="text-[10px] text-emerald-700 uppercase font-sans font-bold">Total Recovered</span>
                <div className="text-sm font-extrabold text-emerald-800 mt-1">{formatINR(currentCase.recoveredAmount)}</div>
              </div>
              <div className="p-3.5 bg-amber-50 rounded-lg border border-amber-200">
                <span className="text-[10px] text-amber-700 uppercase font-sans font-bold">Remaining Balance</span>
                <div className="text-sm font-extrabold text-amber-900 mt-1">{formatINR(currentCase.remainingOutstanding)}</div>
              </div>
            </div>
          </div>

          {/* OTS Settlement Card (if active or under discussion) */}
          {currentCase.settlementOtsDetails && (
            <div className="bg-white border border-amber-200 rounded-xl p-6 shadow-xs">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Handshake className="w-4 h-4 text-amber-600" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-amber-900">
                    One-Time Settlement (OTS) Agreement Status
                  </h3>
                </div>
                <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                  {currentCase.settlementOtsDetails.status}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono">
                <div>
                  <span className="text-slate-500 block text-[10px] font-sans font-medium">Approved OTS Amount</span>
                  <span className="text-slate-900 font-bold">{formatINR(currentCase.settlementOtsDetails.approvedAmount)}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] font-sans font-medium">Paid Tranches</span>
                  <span className="text-emerald-700 font-bold">{formatINR(currentCase.settlementOtsDetails.paidAmount)}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] font-sans font-medium">Remaining OTS Due</span>
                  <span className="text-amber-800 font-bold">{formatINR(currentCase.settlementOtsDetails.remainingAmount)}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] font-sans font-medium">Validity Deadline</span>
                  <span className="text-slate-800">{currentCase.settlementOtsDetails.validityDate || 'Open'}</span>
                </div>
              </div>
            </div>
          )}

          {/* Recovery Transactions Table */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 mb-3">
              Recorded Recovery Transactions ({caseRecoveries.length})
            </h3>

            {caseRecoveries.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-xs">
                No recovery payments recorded yet for this case. Use "+ Record Recovery Entry" above.
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-600 text-[10px] uppercase font-bold bg-slate-50">
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3">Amount (INR)</th>
                    <th className="py-2.5 px-3">Principal / Interest</th>
                    <th className="py-2.5 px-3">Payment Mode</th>
                    <th className="py-2.5 px-3">Reference No</th>
                    <th className="py-2.5 px-3">Recorded By</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {caseRecoveries.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 text-slate-700">{r.recoveryDate}</td>
                      <td className="py-2.5 px-3 font-bold text-emerald-700">{formatINR(r.amount)}</td>
                      <td className="py-2.5 px-3 text-slate-600 text-[11px]">
                        Pr: {formatINRCompact(r.principalPortion)} | Int: {formatINRCompact(r.interestPortion)}
                      </td>
                      <td className="py-2.5 px-3 text-slate-800 font-sans">{r.paymentMode}</td>
                      <td className="py-2.5 px-3 text-slate-600">{r.paymentReference}</td>
                      <td className="py-2.5 px-3 text-slate-700 font-sans">{r.recordedBy}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* Tab 4: Follow-up Logs */}
      {activeTab === 'followups' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Case Follow-up Activity Register ({caseFollowUps.length})
              </h3>
              <p className="text-xs text-slate-500">Scheduled reminders, borrower calls, advocate consultations</p>
            </div>
            <button
              onClick={() => setNewFollowUpModalOpen(true, currentCase.id)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-lg shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Log New Follow-up</span>
            </button>
          </div>

          <div className="space-y-3">
            {caseFollowUps.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-xs bg-white rounded-xl border border-slate-200">
                No follow-ups recorded yet for this case.
              </div>
            ) : (
              caseFollowUps.map((f) => {
                const overdue = isOverdue(f.dueDate) && !f.isCompleted;
                return (
                  <div
                    key={f.id}
                    className={`p-4 rounded-xl border transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                      f.isCompleted
                        ? 'bg-slate-50 border-slate-200 opacity-80'
                        : overdue
                        ? 'bg-rose-50 border-rose-200'
                        : 'bg-white border-slate-200 shadow-xs'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">{f.category}</span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold ${
                            f.isCompleted
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                              : overdue
                              ? 'bg-rose-100 text-rose-800 border border-rose-200'
                              : 'bg-amber-100 text-amber-800 border border-amber-200'
                          }`}
                        >
                          {f.isCompleted ? 'COMPLETED' : overdue ? 'OVERDUE' : 'SCHEDULED'}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          Due: {f.dueDate} at {f.dueTime}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 mt-1.5 leading-relaxed font-medium">{f.remarks}</p>
                      {f.outcome && (
                        <div className="mt-2 text-xs text-emerald-800 bg-emerald-50 p-2.5 rounded border border-emerald-200 font-medium">
                          <strong>Outcome:</strong> {f.outcome}
                        </div>
                      )}
                      <div className="text-[10px] text-slate-500 mt-2 font-medium">
                        Officer: {f.assignedOfficer} • Logged: {f.createdAt}
                      </div>
                    </div>

                    {!f.isCompleted && (
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => {
                            setCompletingFollowUpId(f.id);
                            setCompleteOutcome('');
                            setNextFollowUpDate('');
                          }}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg transition-colors shadow-xs"
                        >
                          Mark Completed
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Complete follow-up dialog */}
          {completingFollowUpId && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
              <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-4 shadow-xl">
                <h3 className="text-sm font-bold text-slate-900">Record Follow-up Outcome</h3>
                <div>
                  <label className="text-xs text-slate-600 font-medium block mb-1">Outcome / Response Remarks *</label>
                  <textarea
                    rows={3}
                    value={completeOutcome}
                    onChange={(e) => setCompleteOutcome(e.target.value)}
                    placeholder="e.g. Borrower agreed to submit OTS revision; Advocate confirmed WS drafted..."
                    className="w-full bg-slate-50 text-xs text-slate-900 p-2.5 rounded-lg border border-slate-300 focus:outline-none focus:border-blue-600 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-600 font-medium block mb-1">Schedule Next Follow-up Date (Optional)</label>
                  <input
                    type="date"
                    value={nextFollowUpDate}
                    onChange={(e) => setNextFollowUpDate(e.target.value)}
                    className="w-full bg-slate-50 text-xs text-slate-900 p-2 rounded-lg border border-slate-300 focus:outline-none focus:border-blue-600 focus:bg-white"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    onClick={() => setCompletingFollowUpId(null)}
                    className="px-3 py-1.5 bg-slate-100 text-slate-700 text-xs rounded-lg hover:bg-slate-200"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      const outcome = completeOutcome.trim() || 'Action items reviewed and follow-up concluded.';
                      completeFollowUp(completingFollowUpId, outcome, nextFollowUpDate || undefined);
                      setCompletingFollowUpId(null);
                    }}
                    className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-xs"
                  >
                    Save & Complete
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 5: Hearings & Orders */}
      {activeTab === 'hearings' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Tribunal Hearing Calendar & Order Log ({caseHearings.length})
              </h3>
              <p className="text-xs text-slate-500">Scheduled court appearances, bench outcomes, interim directions</p>
            </div>
            <button
              onClick={() => setNewHearingModalOpen(true, currentCase.id)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold rounded-lg shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Schedule Next Hearing</span>
            </button>
          </div>

          <div className="space-y-3">
            {caseHearings.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-xs bg-white rounded-xl border border-slate-200">
                No hearings recorded yet for this case. Use "+ Schedule Next Hearing" above.
              </div>
            ) : (
              caseHearings.map((h) => (
                <div key={h.id} className="p-5 bg-white border border-slate-200 rounded-xl space-y-2 shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm font-mono text-purple-900">
                        {h.hearingDate} ({h.hearingTime})
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded font-mono font-bold bg-purple-50 text-purple-800 border border-purple-200">
                        {h.status}
                      </span>
                    </div>
                    <div className="text-xs text-slate-600">
                      Advocate: <strong className="text-slate-900">{h.advocateName}</strong>
                    </div>
                  </div>

                  <div className="text-xs text-slate-700">
                    <strong>Tribunal:</strong> {h.tribunalName} ({h.bench})
                  </div>
                  <div className="text-xs text-slate-700">
                    <strong>Hearing Purpose:</strong> {h.hearingPurpose}
                  </div>
                  {h.remarks && (
                    <div className="text-xs text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-200 font-medium">
                      <strong>Remarks / Daily Order:</strong> {h.remarks}
                    </div>
                  )}
                  {h.nextAction && (
                    <div className="text-xs text-amber-800 font-bold">
                      <strong>Next Action Required:</strong> {h.nextAction}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab 6: Tasks */}
      {activeTab === 'tasks' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Officer Action Tasks ({caseTasks.length})
              </h3>
              <p className="text-xs text-slate-500">Action items assigned to bank recovery officers and legal counsel</p>
            </div>
            <button
              onClick={() => setNewTaskModalOpen(true, currentCase.id)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Task</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {caseTasks.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-xs bg-white rounded-xl border border-slate-200">
                No active tasks assigned for this case.
              </div>
            ) : (
              caseTasks.map((t) => (
                <div key={t.id} className="p-4 bg-white border border-slate-200 rounded-xl flex items-center justify-between gap-4 shadow-xs">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className={`font-bold text-sm ${t.status === 'Completed' ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                        {t.title}
                      </span>
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-100 text-slate-700 border border-slate-200 font-bold">
                        {t.priority}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 font-medium">{t.description}</p>
                    <div className="text-[10px] text-slate-500">
                      Assigned: {t.assignedOfficer} • Deadline: <span className="font-mono font-semibold text-slate-700">{t.deadline}</span>
                    </div>
                  </div>

                  <select
                    value={t.status}
                    onChange={(e) => updateTaskStatus(t.id, e.target.value as any)}
                    className="bg-white text-xs text-slate-800 border border-slate-300 rounded px-2.5 py-1 focus:outline-none focus:border-blue-600 font-semibold"
                  >
                    <option value="Not Started">Not Started</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Waiting">Waiting</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab 7: Document Vault */}
      {activeTab === 'documents' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Legal Document & Pleadings Vault ({caseDocuments.length})
              </h3>
              <p className="text-xs text-slate-500">Loan agreements, notices, pleadings, orders, affidavits</p>
            </div>
            <button
              onClick={() => setUploadDocModalOpen(true, currentCase.id)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Upload Document</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {caseDocuments.length === 0 ? (
              <div className="col-span-2 p-8 text-center text-slate-500 text-xs bg-white rounded-xl border border-slate-200">
                No legal documents uploaded yet.
              </div>
            ) : (
              caseDocuments.map((d) => (
                <div key={d.id} className="p-4 bg-white border border-slate-200 rounded-xl flex items-start justify-between gap-3 shadow-xs">
                  <div>
                    <span className="text-[10px] font-mono font-bold uppercase text-blue-700">{d.category}</span>
                    <h4 className="text-xs font-bold text-slate-900 mt-0.5">{d.title}</h4>
                    <p className="text-[11px] text-slate-600 mt-1 line-clamp-1">{d.description}</p>
                    <div className="text-[10px] text-slate-500 mt-2 font-mono">
                      {d.fileName} ({d.fileSize}) • {d.uploadDate}
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      const blob = new Blob([`Statutory Recovery Document: ${d.title}\nCase: ${d.caseNumber}\nBorrower: ${d.borrowerName}\nCategory: ${d.category}\nSecurity: Institutional Encrypted Archive`], { type: 'text/plain' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = d.fileName;
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                    className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg shrink-0 transition-colors"
                    title="Download document copy"
                  >
                    <Download className="w-4 h-4 text-emerald-700" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab 8: Legal Notices */}
      {activeTab === 'notices' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Statutory Notices & SARFAESI Proceedings ({caseNotices.length})
              </h3>
              <p className="text-xs text-slate-500">SARFAESI Section 13(2), 13(4), Section 14 DM petitions, and auction notices</p>
            </div>
            <button
              onClick={() => setNewNoticeModalOpen(true, currentCase.id)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-lg shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Issue Legal Notice</span>
            </button>
          </div>

          <div className="space-y-3">
            {caseNotices.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-xs bg-white rounded-xl border border-slate-200">
                No statutory notices registered yet for this case.
              </div>
            ) : (
              caseNotices.map((n) => (
                <div key={n.id} className="p-5 bg-white border border-slate-200 rounded-xl space-y-2 shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-mono font-bold uppercase text-rose-700">{n.noticeType}</span>
                      <div className="text-xs font-bold text-slate-900 mt-0.5 font-mono">Ref: {n.referenceNumber}</div>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded font-mono font-bold bg-slate-100 text-slate-800 border border-slate-200">
                      {n.responseStatus}
                    </span>
                  </div>
                  <div className="text-xs text-slate-700 grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono">
                    <div>Issued: <span className="text-slate-900 font-semibold">{n.issueDate}</span></div>
                    <div>Served: <span className="text-slate-900 font-semibold">{n.serviceDate}</span></div>
                    <div>Method: <span className="text-slate-900 font-sans">{n.serviceMethod}</span></div>
                    <div>Deadline: <span className="text-rose-700 font-bold">{n.responseDeadline}</span></div>
                  </div>
                  <div className="text-xs text-amber-800 font-bold mt-1">
                    <strong>Next Action:</strong> {n.nextActionRequired}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab 9: Audit Timeline */}
      {activeTab === 'audit' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Immutable Audit History for Case {currentCase.internalCaseId} ({caseAuditLogs.length} Events)
            </h3>
          </div>

          <div className="space-y-2">
            {caseAuditLogs.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-xs bg-white rounded-xl border border-slate-200">
                No audit events logged yet for this case.
              </div>
            ) : (
              caseAuditLogs.map((a) => (
                <div key={a.id} className="p-3.5 bg-white border border-slate-200 rounded-lg text-xs flex items-start justify-between gap-4 shadow-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900">{a.action}</span>
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-100 text-slate-700 border border-slate-200 font-medium">{a.module}</span>
                    </div>
                    <p className="text-slate-600 text-[11px] mt-1 font-medium">{a.details}</p>
                    <div className="text-[10px] text-slate-500 mt-1">
                      User: {a.user} ({a.role})
                    </div>
                  </div>
                  <span className="font-mono text-[10px] text-slate-500 shrink-0 font-semibold">{a.timestamp}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
