import React, { useState } from 'react';
import {
  X,
  FileText,
  AlertTriangle,
  IndianRupee,
  Calendar,
  CheckCircle2,
  FolderOpen,
  FileSpreadsheet,
} from 'lucide-react';
import { useNPA } from '../../context/NPAContext';
import { CaseCategory, CasePriority, FollowUpCategory, DocumentCategory } from '../../types';

export const ActionModals: React.FC = () => {
  const {
    cases,
    isNewCaseModalOpen,
    isNewFollowUpModalOpen,
    isNewHearingModalOpen,
    isRecordRecoveryModalOpen,
    isNewTaskModalOpen,
    isUploadDocModalOpen,
    isNewNoticeModalOpen,
    modalTargetCaseId,
    setNewCaseModalOpen,
    setNewFollowUpModalOpen,
    setNewHearingModalOpen,
    setRecordRecoveryModalOpen,
    setNewTaskModalOpen,
    setUploadDocModalOpen,
    setNewNoticeModalOpen,
    addCase,
    addFollowUp,
    addRecoveryTransaction,
    addHearing,
    addTask,
    addDocument,
    addNotice,
    currentUser,
    systemSettings,
  } = useNPA();

  // 1. New Case State
  const [borrowerName, setBorrowerName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [bankName, setBankName] = useState(systemSettings.defaultBankName);
  const [branchName, setBranchName] = useState(systemSettings.defaultBranch);
  const [caseCategory, setCaseCategory] = useState<CaseCategory>('DRT');
  const [caseNumber, setCaseNumber] = useState('');
  const [tribunalName, setTribunalName] = useState('Debts Recovery Tribunal (DRT-I) Mumbai');
  const [principalOut, setPrincipalOut] = useState('50000000');
  const [interestOut, setInterestOut] = useState('12500000');
  const [priority, setPriority] = useState<CasePriority>('High');

  // 2. New Follow-up State
  const [fuCaseId, setFuCaseId] = useState(modalTargetCaseId || (cases[0]?.id || ''));
  const [fuCategory, setFuCategory] = useState<FollowUpCategory>('Borrower Follow-up');
  const [fuDate, setFuDate] = useState(new Date().toISOString().split('T')[0]);
  const [fuTime, setFuTime] = useState('11:00 AM');
  const [fuPriority, setFuPriority] = useState<CasePriority>('High');
  const [fuRemarks, setFuRemarks] = useState('');

  // 3. Record Recovery State
  const [recCaseId, setRecCaseId] = useState(modalTargetCaseId || (cases[0]?.id || ''));
  const [recAmount, setRecAmount] = useState('5000000');
  const [recPrincipal, setRecPrincipal] = useState('4000000');
  const [recInterest, setRecInterest] = useState('1000000');
  const [recMode, setRecMode] = useState<'RTGS' | 'NEFT' | 'Demand Draft' | 'Cheque' | 'OTS Tranche'>('RTGS');
  const [recRef, setRecRef] = useState(`UTR${Date.now().toString().slice(-8)}`);
  const [recNotes, setRecNotes] = useState('Debt recovery tranche credited to bank collection escrow.');

  // 4. Schedule Hearing State
  const [hrCaseId, setHrCaseId] = useState(modalTargetCaseId || (cases[0]?.id || ''));
  const [hrDate, setHrDate] = useState('2025-05-20');
  const [hrTime, setHrTime] = useState('11:30 AM');
  const [hrTribunal, setHrTribunal] = useState('Debts Recovery Tribunal (DRT-I) Mumbai');
  const [hrBench, setHrBench] = useState('Court Room 1, Presiding Officer Bench');
  const [hrAdvocate, setHrAdvocate] = useState('Adv. Rajeshwar Rao');
  const [hrPurpose, setHrPurpose] = useState('Filing of Written Statement & Preliminary Objections');
  const [hrNextAction, setHrNextAction] = useState('Advocate to serve advance copy on bank counsel');

  // 5. New Task State
  const [taskCaseId, setTaskCaseId] = useState(modalTargetCaseId || (cases[0]?.id || ''));
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskDeadline, setTaskDeadline] = useState('2025-05-25');
  const [taskPriority, setTaskPriority] = useState<CasePriority>('High');

  // 6. Upload Doc State
  const [docCaseId, setDocCaseId] = useState(modalTargetCaseId || (cases[0]?.id || ''));
  const [docTitle, setDocTitle] = useState('');
  const [docCategory, setDocCategory] = useState<DocumentCategory>('Written Statements');
  const [docFileName, setDocFileName] = useState('WS_affidavit_scanned.pdf');
  const [docDesc, setDocDesc] = useState('Counter statement filed before the Tribunal.');

  // 7. New Notice State
  const [notCaseId, setNotCaseId] = useState(modalTargetCaseId || (cases[0]?.id || ''));
  const [notType, setNotType] = useState<any>('SARFAESI 13(2) Demand Notice');
  const [notRef, setNotRef] = useState(`SAMB/SARF/2025/${Math.floor(100 + Math.random() * 900)}`);
  const [notServiceDate, setNotServiceDate] = useState(new Date().toISOString().split('T')[0]);
  const [notDeadline, setNotDeadline] = useState('2025-07-15');
  const [notMethod, setNotMethod] = useState<any>('Speed Post with AD');
  const [notNextAction, setNotNextAction] = useState('Physical possession notice under Section 13(4) upon expiry of 60 days');

  // Handlers
  const handleCreateCase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!borrowerName.trim()) return;
    const p = Number(principalOut) || 0;
    const i = Number(interestOut) || 0;
    addCase({
      borrowerName,
      companyName: companyName || borrowerName,
      bankName,
      branchName,
      caseCategory,
      caseNumber: caseNumber || `OA/${Math.floor(100 + Math.random() * 900)}/2025`,
      tribunalName,
      principalOutstanding: p,
      interestOutstanding: i,
      totalOutstanding: p + i,
      sanctionedAmount: p * 1.2,
      recoveredAmount: 0,
      priority,
      status: 'Active',
    });
    setNewCaseModalOpen(false);
    setBorrowerName('');
  };

  const handleCreateFollowUp = (e: React.FormEvent) => {
    e.preventDefault();
    const targetCase = cases.find((c) => c.id === (modalTargetCaseId || fuCaseId)) || cases[0];
    const remarks = fuRemarks.trim() || 'Follow-up logged for case proceedings review.';
    addFollowUp({
      caseId: targetCase.id,
      caseNumber: targetCase.caseNumber,
      borrowerName: targetCase.borrowerName,
      category: fuCategory,
      dueDate: fuDate,
      dueTime: fuTime,
      priority: fuPriority,
      assignedOfficer: currentUser.name,
      remarks: fuRemarks,
      isCompleted: false,
    });
    setNewFollowUpModalOpen(false);
    setFuRemarks('');
  };

  const handleRecordRecovery = (e: React.FormEvent) => {
    e.preventDefault();
    const targetCase = cases.find((c) => c.id === (modalTargetCaseId || recCaseId)) || cases[0];
    const amt = Number(recAmount) || 0;
    if (amt <= 0) return;
    addRecoveryTransaction({
      caseId: targetCase.id,
      caseNumber: targetCase.caseNumber,
      borrowerName: targetCase.borrowerName,
      loanAccountId: targetCase.loanAccountId,
      amount: amt,
      principalPortion: Number(recPrincipal) || amt * 0.8,
      interestPortion: Number(recInterest) || amt * 0.2,
      recoveryDate: new Date().toISOString().split('T')[0],
      paymentMode: recMode,
      paymentReference: recRef,
      notes: recNotes,
      recordedBy: currentUser.name,
    });
    setRecordRecoveryModalOpen(false);
  };

  const handleScheduleHearing = (e: React.FormEvent) => {
    e.preventDefault();
    const targetCase = cases.find((c) => c.id === (modalTargetCaseId || hrCaseId)) || cases[0];
    addHearing({
      caseId: targetCase.id,
      caseNumber: targetCase.caseNumber,
      caseCategory: targetCase.caseCategory,
      borrowerName: targetCase.borrowerName,
      tribunalName: hrTribunal,
      bench: hrBench,
      hearingDate: hrDate,
      hearingTime: hrTime,
      advocateName: hrAdvocate,
      hearingPurpose: hrPurpose,
      remarks: 'Scheduled tribunal hearing date.',
      nextAction: hrNextAction,
      status: 'Scheduled',
    });
    setNewHearingModalOpen(false);
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    const targetCase = cases.find((c) => c.id === (modalTargetCaseId || taskCaseId)) || cases[0];
    const title = taskTitle.trim() || 'Case Compliance Task';
    addTask({
      title,
      description: taskDesc || 'Task assigned for case compliance.',
      caseId: targetCase.id,
      caseNumber: targetCase.caseNumber,
      borrowerName: targetCase.borrowerName,
      assignedOfficer: currentUser.name,
      startDate: new Date().toISOString().split('T')[0],
      deadline: taskDeadline,
      priority: taskPriority,
      status: 'In Progress',
    });
    setNewTaskModalOpen(false);
    setTaskTitle('');
  };

  const handleUploadDoc = (e: React.FormEvent) => {
    e.preventDefault();
    const targetCase = cases.find((c) => c.id === (modalTargetCaseId || docCaseId)) || cases[0];
    const title = docTitle.trim() || 'Statutory Recovery Document';
    addDocument({
      title,
      category: docCategory,
      fileName: docFileName,
      fileSize: '3.4 MB',
      fileType: 'PDF Document',
      uploadedBy: currentUser.name,
      caseId: targetCase.id,
      caseNumber: targetCase.caseNumber,
      borrowerName: targetCase.borrowerName,
      description: docDesc,
      version: 'v1.0',
      isArchived: false,
    });
    setUploadDocModalOpen(false);
    setDocTitle('');
  };

  const handleIssueNotice = (e: React.FormEvent) => {
    e.preventDefault();
    const targetCase = cases.find((c) => c.id === (modalTargetCaseId || notCaseId)) || cases[0];
    addNotice({
      noticeType: notType,
      referenceNumber: notRef,
      caseId: targetCase.id,
      caseNumber: targetCase.caseNumber,
      borrowerName: targetCase.borrowerName,
      loanAccountId: targetCase.loanAccountId,
      issueDate: new Date().toISOString().split('T')[0],
      serviceDate: notServiceDate,
      serviceMethod: notMethod,
      responseDeadline: notDeadline,
      responseStatus: 'Served - Awaiting Response',
      nextActionRequired: notNextAction,
      remarks: 'Issued under statutory recovery authority.',
    });
    setNewNoticeModalOpen(false);
  };

  return (
    <>
      {/* 1. Modal: Register New Case */}
      {isNewCaseModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 overflow-y-auto">
          <form
            onSubmit={handleCreateCase}
            className="bg-white border border-slate-200 rounded-xl max-w-xl w-full p-6 space-y-4 shadow-xl my-8 text-slate-900"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" />
                <h3 className="text-base font-bold text-slate-900">Register New NPA Recovery Case</h3>
              </div>
              <button
                type="button"
                onClick={() => setNewCaseModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-slate-600 font-medium block mb-1">Borrower Individual / Entity *</label>
                <input
                  type="text"
                  required
                  value={borrowerName}
                  onChange={(e) => setBorrowerName(e.target.value)}
                  placeholder="e.g. Sterling Motors Ltd."
                  className="w-full bg-slate-50 text-slate-900 p-2.5 rounded-lg border border-slate-300 focus:outline-none focus:border-blue-500 focus:bg-white"
                />
              </div>
              <div>
                <label className="text-slate-600 font-medium block mb-1">Company / Trade Name</label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. Sterling Auto Group"
                  className="w-full bg-slate-50 text-slate-900 p-2.5 rounded-lg border border-slate-300 focus:outline-none focus:border-blue-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="text-slate-600 font-medium block mb-1">Bank / Financial Institution</label>
                <input
                  type="text"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full bg-slate-50 text-slate-900 p-2.5 rounded-lg border border-slate-300 focus:outline-none focus:border-blue-500 focus:bg-white"
                />
              </div>
              <div>
                <label className="text-slate-600 font-medium block mb-1">Branch Name</label>
                <input
                  type="text"
                  value={branchName}
                  onChange={(e) => setBranchName(e.target.value)}
                  className="w-full bg-slate-50 text-slate-900 p-2.5 rounded-lg border border-slate-300 focus:outline-none focus:border-blue-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="text-slate-600 font-medium block mb-1">Case Category</label>
                <select
                  value={caseCategory}
                  onChange={(e) => setCaseCategory(e.target.value as any)}
                  className="w-full bg-slate-50 text-slate-900 p-2.5 rounded-lg border border-slate-300 focus:outline-none focus:border-blue-500 focus:bg-white"
                >
                  <option value="DRT">DRT Original Application (OA)</option>
                  <option value="NCLT">NCLT Corporate Insolvency (IBC)</option>
                  <option value="DRT_SA">DRT SA (SARFAESI Sec 17)</option>
                  <option value="PENDING">Pending / Pre-Litigation Review</option>
                </select>
              </div>
              <div>
                <label className="text-slate-600 font-medium block mb-1">Tribunal Case Number</label>
                <input
                  type="text"
                  value={caseNumber}
                  onChange={(e) => setCaseNumber(e.target.value)}
                  placeholder="e.g. OA/412/2025"
                  className="w-full bg-slate-50 text-slate-900 p-2.5 rounded-lg border border-slate-300 focus:outline-none focus:border-blue-500 font-mono focus:bg-white"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-slate-600 font-medium block mb-1">Tribunal / Bench Location</label>
                <input
                  type="text"
                  value={tribunalName}
                  onChange={(e) => setTribunalName(e.target.value)}
                  className="w-full bg-slate-50 text-slate-900 p-2.5 rounded-lg border border-slate-300 focus:outline-none focus:border-blue-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="text-slate-600 font-medium block mb-1">Outstanding Principal (INR) *</label>
                <input
                  type="number"
                  required
                  value={principalOut}
                  onChange={(e) => setPrincipalOut(e.target.value)}
                  className="w-full bg-slate-50 text-slate-900 p-2.5 rounded-lg border border-slate-300 focus:outline-none focus:border-blue-500 font-mono focus:bg-white"
                />
              </div>
              <div>
                <label className="text-slate-600 font-medium block mb-1">Outstanding Interest (INR)</label>
                <input
                  type="number"
                  value={interestOut}
                  onChange={(e) => setInterestOut(e.target.value)}
                  className="w-full bg-slate-50 text-slate-900 p-2.5 rounded-lg border border-slate-300 focus:outline-none focus:border-blue-500 font-mono focus:bg-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setNewCaseModalOpen(false)}
                className="px-4 py-2 bg-slate-100 text-slate-700 text-xs rounded-lg hover:bg-slate-200 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors"
              >
                Create NPA Case
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 2. Modal: Log Follow-up */}
      {isNewFollowUpModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <form
            onSubmit={handleCreateFollowUp}
            className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-4 shadow-xl text-slate-900"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-600" />
                <h3 className="text-sm font-bold text-slate-900">Log Follow-up Call / Visit</h3>
              </div>
              <button
                type="button"
                onClick={() => setNewFollowUpModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-600 font-medium block mb-1">Select NPA Case Account *</label>
                <select
                  value={modalTargetCaseId || fuCaseId}
                  onChange={(e) => setFuCaseId(e.target.value)}
                  className="w-full bg-slate-50 text-slate-900 p-2.5 rounded-lg border border-slate-300 focus:bg-white"
                >
                  {cases.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.borrowerName} ({c.caseNumber})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-slate-600 font-medium block mb-1">Follow-up Category</label>
                <select
                  value={fuCategory}
                  onChange={(e) => setFuCategory(e.target.value as any)}
                  className="w-full bg-slate-50 text-slate-900 p-2.5 rounded-lg border border-slate-300 focus:bg-white"
                >
                  <option value="Borrower Follow-up">Borrower Follow-up</option>
                  <option value="Advocate Follow-up">Advocate Follow-up</option>
                  <option value="Tribunal Follow-up">Tribunal Follow-up</option>
                  <option value="Document Follow-up">Document Follow-up</option>
                  <option value="Settlement Follow-up">Settlement Follow-up</option>
                  <option value="Recovery Follow-up">Recovery Follow-up</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-slate-600 font-medium block mb-1">Due Date *</label>
                  <input
                    type="date"
                    required
                    value={fuDate}
                    onChange={(e) => setFuDate(e.target.value)}
                    className="w-full bg-slate-50 text-slate-900 p-2 rounded-lg border border-slate-300 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="text-slate-600 font-medium block mb-1">Due Time</label>
                  <input
                    type="text"
                    value={fuTime}
                    onChange={(e) => setFuTime(e.target.value)}
                    className="w-full bg-slate-50 text-slate-900 p-2 rounded-lg border border-slate-300 font-mono focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-600 font-medium block mb-1">Remarks & Action Required *</label>
                <textarea
                  rows={3}
                  required
                  value={fuRemarks}
                  onChange={(e) => setFuRemarks(e.target.value)}
                  placeholder="e.g. Call borrower to follow up on OTS upfront deposit tranche..."
                  className="w-full bg-slate-50 text-slate-900 p-2.5 rounded-lg border border-slate-300 focus:outline-none focus:border-amber-500 focus:bg-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setNewFollowUpModalOpen(false)}
                className="px-3.5 py-1.5 bg-slate-100 text-slate-700 text-xs rounded-lg hover:bg-slate-200 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors"
              >
                Schedule Follow-up
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 3. Modal: Record Recovery Payment */}
      {isRecordRecoveryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <form
            onSubmit={handleRecordRecovery}
            className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-4 shadow-xl text-slate-900"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <IndianRupee className="w-5 h-5 text-emerald-600" />
                <h3 className="text-sm font-bold text-slate-900">Record Recovery Payment Entry</h3>
              </div>
              <button
                type="button"
                onClick={() => setRecordRecoveryModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-600 font-medium block mb-1">Target NPA Account *</label>
                <select
                  value={modalTargetCaseId || recCaseId}
                  onChange={(e) => setRecCaseId(e.target.value)}
                  className="w-full bg-slate-50 text-slate-900 p-2.5 rounded-lg border border-slate-300 focus:bg-white"
                >
                  {cases.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.borrowerName} ({c.caseNumber})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-slate-600 font-medium block mb-1">Recovery Amount (INR) *</label>
                <input
                  type="number"
                  required
                  value={recAmount}
                  onChange={(e) => {
                    const val = Number(e.target.value) || 0;
                    setRecAmount(e.target.value);
                    setRecPrincipal(String(Math.floor(val * 0.8)));
                    setRecInterest(String(Math.floor(val * 0.2)));
                  }}
                  className="w-full bg-slate-50 text-slate-900 p-2.5 rounded-lg border border-slate-300 font-mono text-base font-bold text-emerald-700 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 font-mono">
                <div>
                  <label className="text-slate-600 font-medium block mb-1 font-sans">Principal Portion</label>
                  <input
                    type="number"
                    value={recPrincipal}
                    onChange={(e) => setRecPrincipal(e.target.value)}
                    className="w-full bg-slate-50 text-slate-900 p-2 rounded-lg border border-slate-300 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="text-slate-600 font-medium block mb-1 font-sans">Interest Portion</label>
                  <input
                    type="number"
                    value={recInterest}
                    onChange={(e) => setRecInterest(e.target.value)}
                    className="w-full bg-slate-50 text-slate-900 p-2 rounded-lg border border-slate-300 focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-slate-600 font-medium block mb-1">Payment Mode</label>
                  <select
                    value={recMode}
                    onChange={(e) => setRecMode(e.target.value as any)}
                    className="w-full bg-slate-50 text-slate-900 p-2 rounded-lg border border-slate-300 focus:bg-white"
                  >
                    <option value="RTGS">RTGS</option>
                    <option value="NEFT">NEFT</option>
                    <option value="Demand Draft">Demand Draft</option>
                    <option value="OTS Tranche">OTS Tranche</option>
                    <option value="Cheque">Cheque</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-600 font-medium block mb-1">Reference / UTR No.</label>
                  <input
                    type="text"
                    value={recRef}
                    onChange={(e) => setRecRef(e.target.value)}
                    className="w-full bg-slate-50 text-slate-900 p-2 rounded-lg border border-slate-300 font-mono focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-600 font-medium block mb-1">Internal Notes</label>
                <input
                  type="text"
                  value={recNotes}
                  onChange={(e) => setRecNotes(e.target.value)}
                  className="w-full bg-slate-50 text-slate-900 p-2 rounded-lg border border-slate-300 focus:bg-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setRecordRecoveryModalOpen(false)}
                className="px-3.5 py-1.5 bg-slate-100 text-slate-700 text-xs rounded-lg hover:bg-slate-200 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors"
              >
                Save & Update Ledger
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 4. Modal: Schedule Hearing */}
      {isNewHearingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <form
            onSubmit={handleScheduleHearing}
            className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-4 shadow-xl text-slate-900"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-600" />
                <h3 className="text-sm font-bold text-slate-900">Schedule Tribunal Hearing</h3>
              </div>
              <button
                type="button"
                onClick={() => setNewHearingModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-600 font-medium block mb-1">Target NPA Case *</label>
                <select
                  value={modalTargetCaseId || hrCaseId}
                  onChange={(e) => setHrCaseId(e.target.value)}
                  className="w-full bg-slate-50 text-slate-900 p-2.5 rounded-lg border border-slate-300 focus:bg-white"
                >
                  {cases.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.borrowerName} ({c.caseNumber})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-slate-600 font-medium block mb-1">Hearing Date *</label>
                  <input
                    type="date"
                    required
                    value={hrDate}
                    onChange={(e) => setHrDate(e.target.value)}
                    className="w-full bg-slate-50 text-slate-900 p-2 rounded-lg border border-slate-300 font-mono focus:bg-white"
                  />
                </div>
                <div>
                  <label className="text-slate-600 font-medium block mb-1">Time</label>
                  <input
                    type="text"
                    value={hrTime}
                    onChange={(e) => setHrTime(e.target.value)}
                    className="w-full bg-slate-50 text-slate-900 p-2 rounded-lg border border-slate-300 font-mono focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-600 font-medium block mb-1">Hearing Purpose *</label>
                <input
                  type="text"
                  required
                  value={hrPurpose}
                  onChange={(e) => setHrPurpose(e.target.value)}
                  className="w-full bg-slate-50 text-slate-900 p-2 rounded-lg border border-slate-300 focus:bg-white"
                />
              </div>

              <div>
                <label className="text-slate-600 font-medium block mb-1">Next Action Required</label>
                <input
                  type="text"
                  value={hrNextAction}
                  onChange={(e) => setHrNextAction(e.target.value)}
                  className="w-full bg-slate-50 text-slate-900 p-2 rounded-lg border border-slate-300 focus:bg-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setNewHearingModalOpen(false)}
                className="px-3.5 py-1.5 bg-slate-100 text-slate-700 text-xs rounded-lg hover:bg-slate-200 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors"
              >
                Schedule Hearing
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 5. Modal: Create Officer Task */}
      {isNewTaskModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <form
            onSubmit={handleCreateTask}
            className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-4 shadow-xl text-slate-900"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-blue-600" />
                <h3 className="text-sm font-bold text-slate-900">Create Recovery Officer Task</h3>
              </div>
              <button
                type="button"
                onClick={() => setNewTaskModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-600 font-medium block mb-1">Target NPA Case *</label>
                <select
                  value={modalTargetCaseId || taskCaseId}
                  onChange={(e) => setTaskCaseId(e.target.value)}
                  className="w-full bg-slate-50 text-slate-900 p-2.5 rounded-lg border border-slate-300 focus:bg-white"
                >
                  {cases.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.borrowerName} ({c.caseNumber})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-slate-600 font-medium block mb-1">Task Title *</label>
                <input
                  type="text"
                  required
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="e.g. Conduct physical collateral inspection at plant"
                  className="w-full bg-slate-50 text-slate-900 p-2 rounded-lg border border-slate-300 focus:bg-white"
                />
              </div>

              <div>
                <label className="text-slate-600 font-medium block mb-1">Deadline Date</label>
                <input
                  type="date"
                  value={taskDeadline}
                  onChange={(e) => setTaskDeadline(e.target.value)}
                  className="w-full bg-slate-50 text-slate-900 p-2 rounded-lg border border-slate-300 font-mono focus:bg-white"
                />
              </div>

              <div>
                <label className="text-slate-600 font-medium block mb-1">Task Description</label>
                <textarea
                  rows={2}
                  value={taskDesc}
                  onChange={(e) => setTaskDesc(e.target.value)}
                  className="w-full bg-slate-50 text-slate-900 p-2 rounded-lg border border-slate-300 focus:bg-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setNewTaskModalOpen(false)}
                className="px-3.5 py-1.5 bg-slate-100 text-slate-700 text-xs rounded-lg hover:bg-slate-200 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors"
              >
                Create Task
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 6. Modal: Upload Document */}
      {isUploadDocModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <form
            onSubmit={handleUploadDoc}
            className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-4 shadow-xl text-slate-900"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <FolderOpen className="w-5 h-5 text-blue-600" />
                <h3 className="text-sm font-bold text-slate-900">Upload Legal Document</h3>
              </div>
              <button
                type="button"
                onClick={() => setUploadDocModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-600 font-medium block mb-1">Target NPA Case *</label>
                <select
                  value={modalTargetCaseId || docCaseId}
                  onChange={(e) => setDocCaseId(e.target.value)}
                  className="w-full bg-slate-50 text-slate-900 p-2.5 rounded-lg border border-slate-300 focus:bg-white"
                >
                  {cases.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.borrowerName} ({c.caseNumber})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-slate-600 font-medium block mb-1">Document Title *</label>
                <input
                  type="text"
                  required
                  value={docTitle}
                  onChange={(e) => setDocTitle(e.target.value)}
                  placeholder="e.g. Valuation Report of Industrial Plot"
                  className="w-full bg-slate-50 text-slate-900 p-2 rounded-lg border border-slate-300 focus:bg-white"
                />
              </div>

              <div>
                <label className="text-slate-600 font-medium block mb-1">Category</label>
                <select
                  value={docCategory}
                  onChange={(e) => setDocCategory(e.target.value as any)}
                  className="w-full bg-slate-50 text-slate-900 p-2 rounded-lg border border-slate-300 focus:bg-white"
                >
                  <option value="Written Statements">Written Statements / Pleadings</option>
                  <option value="Tribunal Orders">Tribunal Orders</option>
                  <option value="SARFAESI Notices">SARFAESI Notices</option>
                  <option value="Settlement Documents">Settlement / OTS Documents</option>
                  <option value="Payment Receipts">Payment Receipts</option>
                  <option value="Loan Agreements">Loan Agreements</option>
                </select>
              </div>

              <div>
                <label className="text-slate-600 font-medium block mb-1">Simulated File Name</label>
                <input
                  type="text"
                  value={docFileName}
                  onChange={(e) => setDocFileName(e.target.value)}
                  className="w-full bg-slate-50 text-slate-900 p-2 rounded-lg border border-slate-300 font-mono focus:bg-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setUploadDocModalOpen(false)}
                className="px-3.5 py-1.5 bg-slate-100 text-slate-700 text-xs rounded-lg hover:bg-slate-200 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors"
              >
                Upload Document
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 7. Modal: Issue Statutory Notice */}
      {isNewNoticeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <form
            onSubmit={handleIssueNotice}
            className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-4 shadow-xl text-slate-900"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-rose-600" />
                <h3 className="text-sm font-bold text-slate-900">Issue Statutory SARFAESI Notice</h3>
              </div>
              <button
                type="button"
                onClick={() => setNewNoticeModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-600 font-medium block mb-1">Target NPA Case *</label>
                <select
                  value={modalTargetCaseId || notCaseId}
                  onChange={(e) => setNotCaseId(e.target.value)}
                  className="w-full bg-slate-50 text-slate-900 p-2.5 rounded-lg border border-slate-300 focus:bg-white"
                >
                  {cases.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.borrowerName} ({c.caseNumber})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-slate-600 font-medium block mb-1">Notice Type</label>
                <select
                  value={notType}
                  onChange={(e) => setNotType(e.target.value as any)}
                  className="w-full bg-slate-50 text-slate-900 p-2.5 rounded-lg border border-slate-300 focus:bg-white"
                >
                  <option value="SARFAESI 13(2) Demand Notice">SARFAESI 13(2) Demand Notice</option>
                  <option value="SARFAESI 13(4) Possession Notice">SARFAESI 13(4) Possession Notice</option>
                  <option value="Section 14 DM/CMM Application">Section 14 DM/CMM Application</option>
                  <option value="Auction Sale Notice">Auction Sale Notice</option>
                </select>
              </div>

              <div>
                <label className="text-slate-600 font-medium block mb-1">Notice Reference Number</label>
                <input
                  type="text"
                  value={notRef}
                  onChange={(e) => setNotRef(e.target.value)}
                  className="w-full bg-slate-50 text-slate-900 p-2 rounded-lg border border-slate-300 font-mono focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-slate-600 font-medium block mb-1">Service Date</label>
                  <input
                    type="date"
                    value={notServiceDate}
                    onChange={(e) => setNotServiceDate(e.target.value)}
                    className="w-full bg-slate-50 text-slate-900 p-2 rounded-lg border border-slate-300 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="text-slate-600 font-medium block mb-1">60-Day Deadline</label>
                  <input
                    type="date"
                    value={notDeadline}
                    onChange={(e) => setNotDeadline(e.target.value)}
                    className="w-full bg-slate-50 text-slate-900 p-2 rounded-lg border border-slate-300 font-mono focus:bg-white"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setNewNoticeModalOpen(false)}
                className="px-3.5 py-1.5 bg-slate-100 text-slate-700 text-xs rounded-lg hover:bg-slate-200 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors"
              >
                Record Statutory Notice
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
};
