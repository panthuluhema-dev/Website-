import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import {
  LegalCase,
  FollowUp,
  Hearing,
  TaskItem,
  RecoveryTransaction,
  DocumentRecord,
  Advocate,
  LegalNotice,
  User,
  UserRole,
  AuditLog,
  AppNotification,
  SystemSettings,
  CaseCategory,
  CaseStatus,
  CasePriority,
} from '../types';
import {
  INITIAL_USERS,
  INITIAL_CASES,
  INITIAL_FOLLOWUPS,
  INITIAL_HEARINGS,
  INITIAL_TASKS,
  INITIAL_RECOVERIES,
  INITIAL_DOCUMENTS,
  INITIAL_NOTICES,
  INITIAL_ADVOCATES,
  INITIAL_AUDIT_LOGS,
  INITIAL_SYSTEM_SETTINGS,
} from '../data/mockData';
import {
  calculateRemainingOutstanding,
  calculateRecoveryPercentage,
  isOverdue,
  isToday,
} from '../utils/calculations';

interface NPAContextType {
  currentUser: User;
  users: User[];
  cases: LegalCase[];
  followUps: FollowUp[];
  hearings: Hearing[];
  tasks: TaskItem[];
  recoveries: RecoveryTransaction[];
  documents: DocumentRecord[];
  notices: LegalNotice[];
  advocates: Advocate[];
  auditLogs: AuditLog[];
  systemSettings: SystemSettings;
  notifications: AppNotification[];
  
  // Navigation & Active View State
  activeModule: string;
  selectedCaseId: string | null;
  globalSearchQuery: string;
  
  // Modals state
  isNewCaseModalOpen: boolean;
  isNewFollowUpModalOpen: boolean;
  isNewHearingModalOpen: boolean;
  isRecordRecoveryModalOpen: boolean;
  isNewTaskModalOpen: boolean;
  isUploadDocModalOpen: boolean;
  isNewNoticeModalOpen: boolean;
  modalTargetCaseId?: string;

  // Actions
  setActiveModule: (module: string) => void;
  setSelectedCaseId: (id: string | null) => void;
  setGlobalSearchQuery: (q: string) => void;
  navigateToCase: (caseId: string, tab?: string) => void;
  navigateTo: (module: string, caseId?: string) => void;
  
  // Modal toggles
  setNewCaseModalOpen: (open: boolean) => void;
  setNewFollowUpModalOpen: (open: boolean, caseId?: string) => void;
  setNewHearingModalOpen: (open: boolean, caseId?: string) => void;
  setRecordRecoveryModalOpen: (open: boolean, caseId?: string) => void;
  setNewTaskModalOpen: (open: boolean, caseId?: string) => void;
  setUploadDocModalOpen: (open: boolean, caseId?: string) => void;
  setNewNoticeModalOpen: (open: boolean, caseId?: string) => void;

  // Role switching
  switchUserRole: (role: UserRole) => void;
  setCurrentUser: (user: User) => void;

  // Case CRUD
  addCase: (caseData: Partial<LegalCase>) => LegalCase;
  updateCase: (id: string, updates: Partial<LegalCase>) => void;
  deleteCase: (id: string) => void;

  // Follow-up operations
  addFollowUp: (followUp: Omit<FollowUp, 'id' | 'createdAt'>) => void;
  completeFollowUp: (id: string, outcome: string, nextFollowUpDate?: string) => void;
  rescheduleFollowUp: (id: string, newDate: string, newTime: string, reason: string) => void;
  deleteFollowUp: (id: string) => void;

  // Hearing operations
  addHearing: (hearing: Omit<Hearing, 'id'>) => void;
  updateHearing: (id: string, updates: Partial<Hearing>) => void;

  // Task operations
  addTask: (task: Omit<TaskItem, 'id'>) => void;
  updateTaskStatus: (id: string, status: TaskItem['status']) => void;
  deleteTask: (id: string) => void;

  // Recovery operations
  addRecoveryTransaction: (tx: Omit<RecoveryTransaction, 'id' | 'createdAt'>) => void;

  // Document operations
  addDocument: (doc: Omit<DocumentRecord, 'id' | 'uploadDate'>) => void;
  deleteDocument: (id: string) => void;

  // Notice operations
  addNotice: (notice: Omit<LegalNotice, 'id'>) => void;
  updateNotice: (id: string, updates: Partial<LegalNotice>) => void;

  // Advocate operations
  addAdvocate: (advocate: Omit<Advocate, 'id'>) => void;
  updateAdvocate: (id: string, updates: Partial<Advocate>) => void;

  // System Settings & Audit
  updateSystemSettings: (updates: Partial<SystemSettings>) => void;
  addAuditLog: (action: string, module: string, details: string, caseId?: string, caseNumber?: string) => void;
  
  // Notifications
  dismissNotification: (id: string) => void;
  markAllNotificationsRead: () => void;
  
  // Data Reset
  resetDemoData: () => void;
}

const NPAContext = createContext<NPAContextType | undefined>(undefined);

const STORAGE_KEY_PREFIX = 'nparms_v3_';

export const NPAProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Persistence helpers
  const loadStored = <T,>(key: string, fallback: T): T => {
    try {
      const item = localStorage.getItem(STORAGE_KEY_PREFIX + key);
      return item ? JSON.parse(item) : fallback;
    } catch {
      return fallback;
    }
  };

  const [users] = useState<User[]>(INITIAL_USERS);
  const [currentUser, setCurrentUser] = useState<User>(() => loadStored('currentUser', INITIAL_USERS[0]));
  const [cases, setCases] = useState<LegalCase[]>(() => loadStored('cases', INITIAL_CASES));
  const [followUps, setFollowUps] = useState<FollowUp[]>(() => loadStored('followups', INITIAL_FOLLOWUPS));
  const [hearings, setHearings] = useState<Hearing[]>(() => loadStored('hearings', INITIAL_HEARINGS));
  const [tasks, setTasks] = useState<TaskItem[]>(() => loadStored('tasks', INITIAL_TASKS));
  const [recoveries, setRecoveries] = useState<RecoveryTransaction[]>(() => loadStored('recoveries', INITIAL_RECOVERIES));
  const [documents, setDocuments] = useState<DocumentRecord[]>(() => loadStored('documents', INITIAL_DOCUMENTS));
  const [notices, setNotices] = useState<LegalNotice[]>(() => loadStored('notices', INITIAL_NOTICES));
  const [advocates, setAdvocates] = useState<Advocate[]>(() => loadStored('advocates', INITIAL_ADVOCATES));
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => loadStored('auditLogs', INITIAL_AUDIT_LOGS));
  const [systemSettings, setSystemSettings] = useState<SystemSettings>(() => loadStored('settings', INITIAL_SYSTEM_SETTINGS));

  // Navigation
  const [activeModule, setActiveModule] = useState<string>('dashboard');
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [globalSearchQuery, setGlobalSearchQuery] = useState<string>('');

  // Modals
  const [isNewCaseModalOpen, setNewCaseModalOpen] = useState(false);
  const [isNewFollowUpModalOpen, setIsNewFollowUpModalOpen] = useState(false);
  const [isNewHearingModalOpen, setIsNewHearingModalOpen] = useState(false);
  const [isRecordRecoveryModalOpen, setIsRecordRecoveryModalOpen] = useState(false);
  const [isNewTaskModalOpen, setIsNewTaskModalOpen] = useState(false);
  const [isUploadDocModalOpen, setIsUploadDocModalOpen] = useState(false);
  const [isNewNoticeModalOpen, setIsNewNoticeModalOpen] = useState(false);
  const [modalTargetCaseId, setModalTargetCaseId] = useState<string | undefined>(undefined);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PREFIX + 'currentUser', JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PREFIX + 'cases', JSON.stringify(cases));
  }, [cases]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PREFIX + 'followups', JSON.stringify(followUps));
  }, [followUps]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PREFIX + 'hearings', JSON.stringify(hearings));
  }, [hearings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PREFIX + 'tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PREFIX + 'recoveries', JSON.stringify(recoveries));
  }, [recoveries]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PREFIX + 'documents', JSON.stringify(documents));
  }, [documents]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PREFIX + 'notices', JSON.stringify(notices));
  }, [notices]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PREFIX + 'auditLogs', JSON.stringify(auditLogs));
  }, [auditLogs]);

  // Dynamic notifications computed from overdue followups and hearings today
  const notifications = useMemo<AppNotification[]>(() => {
    const list: AppNotification[] = [];

    // Overdue followups
    const overdueList = followUps.filter((f) => !f.isCompleted && isOverdue(f.dueDate));
    if (overdueList.length > 0) {
      list.push({
        id: 'notif-overdue-followups',
        title: `${overdueList.length} Overdue Follow-ups Require Immediate Action`,
        message: `High-priority recovery calls & court reminders are past due date: ${overdueList.slice(0, 2).map(f => f.borrowerName).join(', ')}`,
        type: 'urgent',
        timestamp: 'Just now',
        isRead: false,
        linkType: 'followup',
      });
    }

    // Hearings today or in 3 days
    const upcomingHearings = hearings.filter((h) => h.status === 'Scheduled' && (isToday(h.hearingDate) || h.hearingDate.startsWith('2025-05-1')));
    if (upcomingHearings.length > 0) {
      list.push({
        id: 'notif-hearings-upcoming',
        title: `${upcomingHearings.length} Tribunal Hearings Scheduled`,
        message: `Upcoming hearing in ${upcomingHearings[0].tribunalName} for case ${upcomingHearings[0].caseNumber} (${upcomingHearings[0].borrowerName})`,
        type: 'warning',
        timestamp: 'Today 09:00 AM',
        isRead: false,
        linkType: 'hearing',
        linkId: upcomingHearings[0].id,
      });
    }

    // High value settlement note
    const activeOts = cases.filter((c) => c.settlementOtsDetails?.status === 'Approved by Bank');
    if (activeOts.length > 0) {
      list.push({
        id: 'notif-ots-active',
        title: `${activeOts.length} Approved OTS Settlement Pending Tranche`,
        message: `${activeOts[0].borrowerName} has active OTS of ₹${(activeOts[0].settlementOtsDetails?.approvedAmount || 0) / 10000000} Cr awaiting payment`,
        type: 'info',
        timestamp: 'Yesterday',
        isRead: false,
        linkType: 'case',
        linkId: activeOts[0].id,
      });
    }

    return list;
  }, [followUps, hearings, cases]);

  const addAuditLog = (action: string, module: string, details: string, caseId?: string, caseNumber?: string) => {
    const newLog: AuditLog = {
      id: `audit-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      timestamp: new Date().toISOString().replace('T', ' ').substr(0, 19),
      user: currentUser.name,
      role: currentUser.role,
      action,
      module,
      caseId,
      caseNumber,
      details,
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  const switchUserRole = (role: UserRole) => {
    const matchedUser = users.find((u) => u.role === role) || {
      ...currentUser,
      role,
    };
    setCurrentUser(matchedUser);
    addAuditLog('Role Switched', 'Authentication', `Switched active perspective to ${role}`);
  };

  const navigateTo = (module: string, caseId?: string) => {
    setActiveModule(module);
    if (caseId) {
      setSelectedCaseId(caseId);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToCase = (caseId: string) => {
    setSelectedCaseId(caseId);
    setActiveModule('case-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Modal helpers with optional caseId target
  const setNewFollowUpModalOpen = (open: boolean, caseId?: string) => {
    setModalTargetCaseId(caseId);
    setIsNewFollowUpModalOpen(open);
  };

  const setNewHearingModalOpen = (open: boolean, caseId?: string) => {
    setModalTargetCaseId(caseId);
    setIsNewHearingModalOpen(open);
  };

  const setRecordRecoveryModalOpen = (open: boolean, caseId?: string) => {
    setModalTargetCaseId(caseId);
    setIsRecordRecoveryModalOpen(open);
  };

  const setNewTaskModalOpen = (open: boolean, caseId?: string) => {
    setModalTargetCaseId(caseId);
    setIsNewTaskModalOpen(open);
  };

  const setUploadDocModalOpen = (open: boolean, caseId?: string) => {
    setModalTargetCaseId(caseId);
    setIsUploadDocModalOpen(open);
  };

  const setNewNoticeModalOpen = (open: boolean, caseId?: string) => {
    setModalTargetCaseId(caseId);
    setIsNewNoticeModalOpen(open);
  };

  // Case CRUD
  const addCase = (caseData: Partial<LegalCase>): LegalCase => {
    const nextSeq = cases.length + 1;
    const internalId = `NPA-2025-${String(nextSeq).padStart(3, '0')}`;
    const id = `case-${Date.now()}`;
    const dateNow = new Date().toISOString().split('T')[0];

    const principal = caseData.principalOutstanding || 0;
    const interest = caseData.interestOutstanding || 0;
    const penal = caseData.penalCharges || 0;
    const other = caseData.otherCharges || 0;
    const totalOut = principal + interest + penal + other;
    const recovered = caseData.recoveredAmount || 0;
    const remaining = calculateRemainingOutstanding(totalOut, recovered);
    const recPct = calculateRecoveryPercentage(recovered, totalOut);

    const newCase: LegalCase = {
      id,
      internalCaseId: internalId,
      caseCategory: caseData.caseCategory || 'DRT',
      title: caseData.title || `${caseData.borrowerName || 'Borrower'} - Recovery Suit`,
      borrowerId: caseData.borrowerId || `bor-${nextSeq}`,
      borrowerName: caseData.borrowerName || 'New Borrower',
      companyName: caseData.companyName || caseData.borrowerName || 'Borrower Firm',
      accountNumber: caseData.accountNumber || `987654321${nextSeq}`,
      loanAccountId: caseData.loanAccountId || `loan-${nextSeq}`,
      bankName: caseData.bankName || systemSettings.defaultBankName,
      branchName: caseData.branchName || systemSettings.defaultBranch,
      borrowerPhone: caseData.borrowerPhone || '+91 9800000000',
      borrowerEmail: caseData.borrowerEmail || 'borrower@company.com',
      borrowerAddress: caseData.borrowerAddress || 'Corporate Address, India',
      loanType: caseData.loanType || 'Term Loan',
      npaDate: caseData.npaDate || dateNow,
      accountOpenDate: caseData.accountOpenDate || '2019-01-15',
      sanctionedAmount: caseData.sanctionedAmount || totalOut,
      principalOutstanding: principal,
      interestOutstanding: interest,
      penalCharges: penal,
      otherCharges: other,
      totalOutstanding: totalOut,
      recoveredAmount: recovered,
      remainingOutstanding: remaining,
      recoveryPercentage: recPct,
      priority: caseData.priority || 'High',
      status: caseData.status || 'Active',
      assignedOfficer: caseData.assignedOfficer || currentUser.name,
      assignedOfficerEmail: caseData.assignedOfficerEmail || currentUser.email,
      creationDate: dateNow,
      lastUpdatedDate: dateNow,
      tribunalName: caseData.tribunalName || 'Debts Recovery Tribunal (DRT-I) Mumbai',
      tribunalLocation: caseData.tribunalLocation || 'Mumbai',
      benchDetails: caseData.benchDetails || 'Presiding Officer Bench',
      caseNumber: caseData.caseNumber || `OA/${nextSeq}/2025`,
      filingNumber: caseData.filingNumber || `FL-2025-0${nextSeq}`,
      filingDate: caseData.filingDate || dateNow,
      registrationDate: caseData.registrationDate || dateNow,
      applicantDetails: caseData.applicantDetails || 'State Bank of India SAMB Branch',
      respondentDetails: caseData.respondentDetails || caseData.borrowerName || 'Borrower & Guarantors',
      advocateId: caseData.advocateId || 'adv-1',
      advocateName: caseData.advocateName || 'Adv. Rajeshwar Rao',
      advocatePhone: caseData.advocatePhone || '+91 9820198421',
      advocateEmail: caseData.advocateEmail || 'adv.rajeshwar@mumbailaw.in',
      currentProceedingStage: caseData.currentProceedingStage || 'Filing of Written Statement / Evidence',
      nextActionRequired: caseData.nextActionRequired || 'Follow up with advocate for counter affidavit',
      internalRemarks: caseData.internalRemarks || 'Fresh recovery proceedings instituted.',
      ...caseData,
    };

    setCases((prev) => [newCase, ...prev]);
    addAuditLog('Created Case', 'Case Management', `Added case ${newCase.internalCaseId} (${newCase.borrowerName})`, newCase.id, newCase.caseNumber);
    return newCase;
  };

  const updateCase = (id: string, updates: Partial<LegalCase>) => {
    setCases((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        const total = updates.totalOutstanding ?? (
          (updates.principalOutstanding ?? c.principalOutstanding) +
          (updates.interestOutstanding ?? c.interestOutstanding) +
          (updates.penalCharges ?? c.penalCharges) +
          (updates.otherCharges ?? c.otherCharges)
        );
        const recovered = updates.recoveredAmount ?? c.recoveredAmount;
        const remaining = calculateRemainingOutstanding(total, recovered);
        const recPct = calculateRecoveryPercentage(recovered, total);

        const updated: LegalCase = {
          ...c,
          ...updates,
          totalOutstanding: total,
          recoveredAmount: recovered,
          remainingOutstanding: remaining,
          recoveryPercentage: recPct,
          lastUpdatedDate: new Date().toISOString().split('T')[0],
        };
        return updated;
      })
    );
    addAuditLog('Updated Case', 'Case Management', `Updated case record ${id}`, id);
  };

  const deleteCase = (id: string) => {
    const c = cases.find((item) => item.id === id);
    setCases((prev) => prev.filter((item) => item.id !== id));
    addAuditLog('Deleted Case', 'Case Management', `Removed case ${c?.internalCaseId || id} (${c?.borrowerName || ''})`, id, c?.caseNumber);
  };

  // Follow-up operations
  const addFollowUp = (followUp: Omit<FollowUp, 'id' | 'createdAt'>) => {
    const newFollowUp: FollowUp = {
      ...followUp,
      id: `fu-${Date.now()}`,
      createdAt: new Date().toISOString().replace('T', ' ').substr(0, 19),
    };
    setFollowUps((prev) => [newFollowUp, ...prev]);
    addAuditLog('Logged Follow-up', 'Follow-up Management', `Added ${followUp.category} for ${followUp.borrowerName} on ${followUp.dueDate}`, followUp.caseId, followUp.caseNumber);
  };

  const completeFollowUp = (id: string, outcome: string, nextFollowUpDate?: string) => {
    const nowStr = new Date().toISOString().replace('T', ' ').substr(0, 19);
    setFollowUps((prev) =>
      prev.map((f) => {
        if (f.id !== id) return f;
        return {
          ...f,
          isCompleted: true,
          outcome,
          completedAt: nowStr,
          nextFollowUpDate,
        };
      })
    );

    const existing = followUps.find((f) => f.id === id);
    if (existing && nextFollowUpDate) {
      // Auto-schedule next follow-up
      const nextFollowUp: FollowUp = {
        id: `fu-${Date.now()}-next`,
        caseId: existing.caseId,
        caseNumber: existing.caseNumber,
        borrowerName: existing.borrowerName,
        category: existing.category,
        dueDate: nextFollowUpDate,
        dueTime: '11:00 AM',
        priority: existing.priority,
        assignedOfficer: existing.assignedOfficer,
        remarks: `Next follow-up following outcome: "${outcome}"`,
        isCompleted: false,
        createdAt: nowStr,
      };
      setFollowUps((prev) => [nextFollowUp, ...prev]);
    }
    addAuditLog('Completed Follow-up', 'Follow-up Management', `Outcome: ${outcome}`, existing?.caseId, existing?.caseNumber);
  };

  const rescheduleFollowUp = (id: string, newDate: string, newTime: string, reason: string) => {
    setFollowUps((prev) =>
      prev.map((f) => {
        if (f.id !== id) return f;
        return {
          ...f,
          dueDate: newDate,
          dueTime: newTime,
          remarks: `${f.remarks} [Rescheduled to ${newDate}: ${reason}]`,
        };
      })
    );
    const existing = followUps.find((f) => f.id === id);
    addAuditLog('Rescheduled Follow-up', 'Follow-up Management', `Rescheduled to ${newDate} (${reason})`, existing?.caseId, existing?.caseNumber);
  };

  const deleteFollowUp = (id: string) => {
    const target = followUps.find((f) => f.id === id);
    setFollowUps((prev) => prev.filter((f) => f.id !== id));
    addAuditLog('Deleted Follow-up', 'Follow-up Management', `Deleted follow-up for ${target?.borrowerName}`, target?.caseId, target?.caseNumber);
  };

  // Hearing operations
  const addHearing = (hearing: Omit<Hearing, 'id'>) => {
    const newHearing: Hearing = {
      ...hearing,
      id: `hr-${Date.now()}`,
    };
    setHearings((prev) => [newHearing, ...prev]);
    // Also update case nextHearingDate
    updateCase(hearing.caseId, {
      nextHearingDate: hearing.hearingDate,
      nextActionRequired: hearing.nextAction,
    });
    addAuditLog('Scheduled Hearing', 'Hearing Management', `Scheduled hearing at ${hearing.tribunalName} on ${hearing.hearingDate}`, hearing.caseId, hearing.caseNumber);
  };

  const updateHearing = (id: string, updates: Partial<Hearing>) => {
    setHearings((prev) =>
      prev.map((h) => (h.id === id ? { ...h, ...updates } : h))
    );
    const existing = hearings.find((h) => h.id === id);
    addAuditLog('Updated Hearing', 'Hearing Management', `Updated hearing record for ${existing?.caseNumber}`, existing?.caseId, existing?.caseNumber);
  };

  // Task operations
  const addTask = (task: Omit<TaskItem, 'id'>) => {
    const newTask: TaskItem = {
      ...task,
      id: `task-${Date.now()}`,
    };
    setTasks((prev) => [newTask, ...prev]);
    addAuditLog('Created Task', 'Task Management', `Task: ${task.title} assigned to ${task.assignedOfficer}`, task.caseId, task.caseNumber);
  };

  const updateTaskStatus = (id: string, status: TaskItem['status']) => {
    const completionDate = status === 'Completed' ? new Date().toISOString().split('T')[0] : undefined;
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status, completionDate } : t))
    );
    const target = tasks.find((t) => t.id === id);
    addAuditLog('Updated Task Status', 'Task Management', `Task "${target?.title}" marked as ${status}`, target?.caseId, target?.caseNumber);
  };

  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  // Recovery operations - updates ledger AND case outstanding balances
  const addRecoveryTransaction = (tx: Omit<RecoveryTransaction, 'id' | 'createdAt'>) => {
    const dateNow = new Date().toISOString().replace('T', ' ').substr(0, 19);
    const newTx: RecoveryTransaction = {
      ...tx,
      id: `rec-${Date.now()}`,
      createdAt: dateNow,
    };
    setRecoveries((prev) => [newTx, ...prev]);

    // Update case financials reactively
    const targetCase = cases.find((c) => c.id === tx.caseId);
    if (targetCase) {
      const newRecovered = targetCase.recoveredAmount + tx.amount;
      const newRemaining = calculateRemainingOutstanding(targetCase.totalOutstanding, newRecovered);
      const newPct = calculateRecoveryPercentage(newRecovered, targetCase.totalOutstanding);

      // Check if OTS is active
      const otsUpdates = targetCase.settlementOtsDetails ? {
        ...targetCase.settlementOtsDetails,
        paidAmount: targetCase.settlementOtsDetails.paidAmount + tx.amount,
        remainingAmount: Math.max(0, targetCase.settlementOtsDetails.approvedAmount - (targetCase.settlementOtsDetails.paidAmount + tx.amount)),
        status: (targetCase.settlementOtsDetails.paidAmount + tx.amount >= targetCase.settlementOtsDetails.approvedAmount)
          ? ('Settled / Closed' as const)
          : ('Partially Paid' as const),
      } : undefined;

      updateCase(targetCase.id, {
        recoveredAmount: newRecovered,
        remainingOutstanding: newRemaining,
        recoveryPercentage: newPct,
        settlementOtsDetails: otsUpdates,
      });
    }

    addAuditLog(
      'Recorded Recovery',
      'Recovery Ledger',
      `Recovered ₹${tx.amount.toLocaleString('en-IN')} via ${tx.paymentMode} (Ref: ${tx.paymentReference}) for ${tx.borrowerName}`,
      tx.caseId,
      tx.caseNumber
    );
  };

  // Document operations
  const addDocument = (doc: Omit<DocumentRecord, 'id' | 'uploadDate'>) => {
    const newDoc: DocumentRecord = {
      ...doc,
      id: `doc-${Date.now()}`,
      uploadDate: new Date().toISOString().split('T')[0],
    };
    setDocuments((prev) => [newDoc, ...prev]);
    addAuditLog('Uploaded Document', 'Document Management', `Uploaded ${doc.title} (${doc.category})`, doc.caseId, doc.caseNumber);
  };

  const deleteDocument = (id: string) => {
    const doc = documents.find((d) => d.id === id);
    setDocuments((prev) => prev.filter((d) => d.id !== id));
    addAuditLog('Deleted Document', 'Document Management', `Deleted ${doc?.title}`, doc?.caseId, doc?.caseNumber);
  };

  // Notice operations
  const addNotice = (notice: Omit<LegalNotice, 'id'>) => {
    const newNotice: LegalNotice = {
      ...notice,
      id: `not-${Date.now()}`,
    };
    setNotices((prev) => [newNotice, ...prev]);
    addAuditLog('Issued Legal Notice', 'Notices Management', `Issued ${notice.noticeType} Ref: ${notice.referenceNumber} to ${notice.borrowerName}`, notice.caseId, notice.caseNumber);
  };

  const updateNotice = (id: string, updates: Partial<LegalNotice>) => {
    setNotices((prev) =>
      prev.map((n) => (n.id === id ? { ...n, ...updates } : n))
    );
    const existing = notices.find((n) => n.id === id);
    addAuditLog('Updated Legal Notice', 'Notices Management', `Updated notice ${existing?.referenceNumber}`, existing?.caseId, existing?.caseNumber);
  };

  // Advocate operations
  const addAdvocate = (advocate: Omit<Advocate, 'id'>) => {
    const newAdvocate: Advocate = {
      ...advocate,
      id: `adv-${Date.now()}`,
    };
    setAdvocates((prev) => [...prev, newAdvocate]);
    addAuditLog('Added Advocate', 'Advocate Management', `Registered ${advocate.name} (${advocate.barRegistrationNumber})`);
  };

  const updateAdvocate = (id: string, updates: Partial<Advocate>) => {
    setAdvocates((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...updates } : a))
    );
    const existing = advocates.find((a) => a.id === id);
    addAuditLog('Updated Advocate', 'Advocate Management', `Updated record for ${existing?.name}`);
  };

  // System Settings
  const updateSystemSettings = (updates: Partial<SystemSettings>) => {
    setSystemSettings((prev) => {
      const merged = { ...prev, ...updates };
      localStorage.setItem(STORAGE_KEY_PREFIX + 'settings', JSON.stringify(merged));
      return merged;
    });
    addAuditLog('Updated System Settings', 'Admin Settings', 'Modified global bank parameters or custom statuses');
  };

  // Notifications
  const dismissNotification = (id: string) => {
    // Dismiss individual
  };

  const markAllNotificationsRead = () => {
    // Clear notifications
  };

  // Reset to original 32 preloaded fictional cases
  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY_PREFIX + 'cases');
    localStorage.removeItem(STORAGE_KEY_PREFIX + 'followups');
    localStorage.removeItem(STORAGE_KEY_PREFIX + 'hearings');
    localStorage.removeItem(STORAGE_KEY_PREFIX + 'tasks');
    localStorage.removeItem(STORAGE_KEY_PREFIX + 'recoveries');
    localStorage.removeItem(STORAGE_KEY_PREFIX + 'documents');
    localStorage.removeItem(STORAGE_KEY_PREFIX + 'notices');
    localStorage.removeItem(STORAGE_KEY_PREFIX + 'auditLogs');
    localStorage.removeItem(STORAGE_KEY_PREFIX + 'settings');

    setCases(INITIAL_CASES);
    setFollowUps(INITIAL_FOLLOWUPS);
    setHearings(INITIAL_HEARINGS);
    setTasks(INITIAL_TASKS);
    setRecoveries(INITIAL_RECOVERIES);
    setDocuments(INITIAL_DOCUMENTS);
    setNotices(INITIAL_NOTICES);
    setAdvocates(INITIAL_ADVOCATES);
    setAuditLogs(INITIAL_AUDIT_LOGS);
    setSystemSettings(INITIAL_SYSTEM_SETTINGS);
    setCurrentUser(INITIAL_USERS[0]);

    addAuditLog('Reset System Data', 'System Administration', 'Restored default 32 NPA portfolio accounts & legal demo dataset');
  };

  return (
    <NPAContext.Provider
      value={{
        currentUser,
        users,
        cases,
        followUps,
        hearings,
        tasks,
        recoveries,
        documents,
        notices,
        advocates,
        auditLogs,
        systemSettings,
        notifications,
        activeModule,
        selectedCaseId,
        globalSearchQuery,
        isNewCaseModalOpen,
        isNewFollowUpModalOpen,
        isNewHearingModalOpen,
        isRecordRecoveryModalOpen,
        isNewTaskModalOpen,
        isUploadDocModalOpen,
        isNewNoticeModalOpen,
        modalTargetCaseId,
        setActiveModule,
        setSelectedCaseId,
        setGlobalSearchQuery,
        navigateToCase,
        navigateTo,
        setNewCaseModalOpen,
        setNewFollowUpModalOpen,
        setNewHearingModalOpen,
        setRecordRecoveryModalOpen,
        setNewTaskModalOpen,
        setUploadDocModalOpen,
        setNewNoticeModalOpen,
        switchUserRole,
        setCurrentUser,
        addCase,
        updateCase,
        deleteCase,
        addFollowUp,
        completeFollowUp,
        rescheduleFollowUp,
        deleteFollowUp,
        addHearing,
        updateHearing,
        addTask,
        updateTaskStatus,
        deleteTask,
        addRecoveryTransaction,
        addDocument,
        deleteDocument,
        addNotice,
        updateNotice,
        addAdvocate,
        updateAdvocate,
        updateSystemSettings,
        addAuditLog,
        dismissNotification,
        markAllNotificationsRead,
        resetDemoData,
      }}
    >
      {children}
    </NPAContext.Provider>
  );
};

export const useNPA = () => {
  const context = useContext(NPAContext);
  if (!context) {
    throw new Error('useNPA must be used within an NPAProvider');
  }
  return context;
};
