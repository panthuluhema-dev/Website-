export type UserRole =
  | 'Super Admin'
  | 'Admin'
  | 'Recovery Officer'
  | 'Legal Officer'
  | 'Viewer';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  designation: string;
  branch: string;
  phone: string;
  avatar?: string;
  status: 'Active' | 'Inactive';
}

export type CaseCategory =
  | 'DRT'
  | 'NCLT'
  | 'DRT_SA'
  | 'PENDING'
  | 'CIVIL'
  | 'SETTLEMENT';

export type CaseStatus =
  | 'New'
  | 'Active'
  | 'Pending'
  | 'Under Review'
  | 'Notice Issued'
  | 'Reply Awaited'
  | 'Hearing Scheduled'
  | 'Hearing Completed'
  | 'Order Reserved'
  | 'Order Passed'
  | 'Execution Pending'
  | 'Recovery in Progress'
  | 'Settlement Under Discussion'
  | 'Settled'
  | 'Closed'
  | 'On Hold';

export type CasePriority = 'Critical' | 'High' | 'Medium' | 'Low';

export interface Borrower {
  id: string;
  name: string;
  type: 'Individual' | 'Corporate' | 'Partnership' | 'Proprietorship';
  companyName: string;
  cin?: string;
  pan: string;
  contactNumber: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
  linkedAccountIds: string[];
  linkedCaseIds: string[];
  totalSanctioned: number;
  totalOutstanding: number;
  totalRecovered: number;
  notes: string;
}

export interface LoanAccount {
  id: string;
  borrowerId: string;
  borrowerName: string;
  accountNumber: string;
  loanType:
    | 'Term Loan'
    | 'Working Capital / CC'
    | 'Project Finance'
    | 'Overdraft'
    | 'Commercial Vehicle'
    | 'Mortgage / LAP'
    | 'Home Loan';
  bankName: string;
  branchName: string;
  ifsc: string;
  sanctionDate: string;
  npaClassificationDate: string;
  sanctionedAmount: number;
  disbursedAmount: number;
  principalOutstanding: number;
  interestOutstanding: number;
  penalCharges: number;
  legalCharges: number;
  totalOutstanding: number;
  recoveredAmount: number;
  remainingOutstanding: number;
  recoveryPercentage: number;
  assetClassification:
    | 'Sub-Standard'
    | 'Doubtful-1'
    | 'Doubtful-2'
    | 'Doubtful-3'
    | 'Loss Asset';
  securityDetails: string;
}

export interface LegalCase {
  id: string;
  internalCaseId: string;
  caseCategory: CaseCategory;
  title: string;
  borrowerId: string;
  borrowerName: string;
  companyName: string;
  accountNumber: string;
  loanAccountId: string;
  bankName: string;
  branchName: string;
  borrowerPhone: string;
  borrowerEmail: string;
  borrowerAddress: string;
  loanType: string;
  npaDate: string;
  accountOpenDate: string;
  sanctionedAmount: number;
  principalOutstanding: number;
  interestOutstanding: number;
  penalCharges: number;
  otherCharges: number;
  totalOutstanding: number;
  recoveredAmount: number;
  remainingOutstanding: number;
  recoveryPercentage: number;
  priority: CasePriority;
  status: CaseStatus;
  assignedOfficer: string;
  assignedOfficerEmail: string;
  creationDate: string;
  lastUpdatedDate: string;

  // Legal & Tribunal Specifics
  tribunalName: string;
  tribunalLocation: string;
  benchDetails: string;
  caseNumber: string;
  filingNumber: string;
  filingDate: string;
  registrationDate: string;
  applicantDetails: string;
  respondentDetails: string;
  advocateId: string;
  advocateName: string;
  advocatePhone: string;
  advocateEmail: string;
  currentProceedingStage: string;
  previousHearingDate?: string;
  nextHearingDate?: string;
  lastOrderDate?: string;
  lastOrderSummary?: string;
  nextActionRequired: string;
  pendingDocumentsNote?: string;
  internalRemarks: string;

  // Sub-Module Extensions
  drtDetails?: {
    oaNumber: string;
    recoveryCertificateNo?: string;
    recoveryCertificateAmount?: number;
    recoveryCertificateDate?: string;
    executionApplicationNo?: string;
    interimOrders?: string;
    finalOrderSummary?: string;
    pendingCompliance?: string;
  };

  ncltDetails?: {
    companyPetitionNo: string;
    sectionIBC: 'Section 7' | 'Section 9' | 'Section 10' | 'Other';
    cin: string;
    corporateDebtor: string;
    irpName?: string;
    rpName?: string;
    cocStatus?: string;
    resolutionPlanStatus?: string;
    liquidationStatus?: string;
    admissionDate?: string;
  };

  drtSaDetails?: {
    saNumber: string;
    sarfaesiNoticeDate: string;
    possessionNoticeDate?: string;
    stayStatus: 'No Stay' | 'Interim Stay Granted' | 'Stay Vacated' | 'Conditional Stay';
    stayConditions?: string;
    auctionStatus?: string;
    reliefSought: string;
  };

  settlementOtsDetails?: {
    isOtsActive: boolean;
    proposedAmount: number;
    approvedAmount: number;
    sanctionDate?: string;
    validityDate?: string;
    paidAmount: number;
    remainingAmount: number;
    status:
      | 'Not Applicable'
      | 'Under Discussion'
      | 'Approved by Bank'
      | 'Partially Paid'
      | 'Settled / Closed'
      | 'Defaulted / Revoked';
  };
}

export type FollowUpCategory =
  | 'Borrower Follow-up'
  | 'Advocate Follow-up'
  | 'Tribunal Follow-up'
  | 'Court/Registry Follow-up'
  | 'Document Follow-up'
  | 'Hearing Follow-up'
  | 'Order Follow-up'
  | 'Recovery Follow-up'
  | 'Settlement Follow-up'
  | 'Internal Officer Follow-up'
  | 'Other';

export interface FollowUp {
  id: string;
  caseId: string;
  caseNumber: string;
  borrowerName: string;
  category: FollowUpCategory;
  dueDate: string;
  dueTime: string;
  priority: CasePriority;
  assignedOfficer: string;
  remarks: string;
  outcome?: string;
  isCompleted: boolean;
  completedAt?: string;
  nextFollowUpDate?: string;
  attachments?: string[];
  createdAt: string;
}

export interface Hearing {
  id: string;
  caseId: string;
  caseNumber: string;
  caseCategory: CaseCategory;
  borrowerName: string;
  tribunalName: string;
  bench: string;
  hearingDate: string;
  hearingTime: string;
  advocateName: string;
  hearingPurpose: string;
  previousOutcome?: string;
  remarks: string;
  orderDocumentName?: string;
  nextHearingDate?: string;
  nextAction: string;
  status: 'Scheduled' | 'Completed' | 'Adjourned' | 'Order Reserved';
}

export interface TaskItem {
  id: string;
  title: string;
  description: string;
  caseId: string;
  caseNumber: string;
  borrowerName: string;
  assignedOfficer: string;
  startDate: string;
  deadline: string;
  priority: CasePriority;
  status: 'Not Started' | 'In Progress' | 'Waiting' | 'Completed' | 'Cancelled';
  notes?: string;
  completionDate?: string;
}

export interface RecoveryTransaction {
  id: string;
  caseId: string;
  caseNumber: string;
  borrowerName: string;
  loanAccountId: string;
  amount: number;
  principalPortion: number;
  interestPortion: number;
  recoveryDate: string;
  paymentMode: 'RTGS' | 'NEFT' | 'Demand Draft' | 'Cheque' | 'Cash / Store' | 'OTS Tranche';
  paymentReference: string;
  receiptFileName?: string;
  notes: string;
  recordedBy: string;
  createdAt: string;
}

export type DocumentCategory =
  | 'Loan Agreements'
  | 'Sanction Letters'
  | 'Loan Statements'
  | 'NPA Declarations'
  | 'Demand Notices'
  | 'SARFAESI Notices'
  | 'Possession Notices'
  | 'DRT Applications'
  | 'NCLT Petitions'
  | 'DRT SA Applications'
  | 'Tribunal Orders'
  | 'Court Orders'
  | 'Advocate Notices'
  | 'Affidavits'
  | 'Written Statements'
  | 'Replies'
  | 'Recovery Certificates'
  | 'Settlement Documents'
  | 'Payment Receipts'
  | 'Other Supporting Documents';

export interface DocumentRecord {
  id: string;
  title: string;
  category: DocumentCategory;
  fileName: string;
  fileSize: string;
  fileType: string;
  uploadDate: string;
  uploadedBy: string;
  caseId: string;
  caseNumber: string;
  borrowerName: string;
  description: string;
  version: string;
  isArchived: boolean;
  fileUrl?: string;
}

export interface Advocate {
  id: string;
  name: string;
  barRegistrationNumber: string;
  contactNumber: string;
  email: string;
  officeAddress: string;
  city: string;
  tribunalsHandled: string[];
  assignedCaseIds: string[];
  pendingWorkCount: number;
  lastCommunicationDate: string;
  nextCommunicationDate?: string;
  remarks: string;
}

export interface LegalNotice {
  id: string;
  noticeType:
    | 'SARFAESI 13(2) Demand Notice'
    | 'SARFAESI 13(4) Possession Notice'
    | 'Section 14 DM/CMM Application'
    | 'Auction Sale Notice'
    | 'Legal Demand Notice'
    | 'DRT Show Cause Notice'
    | 'NCLT Demand Notice (Form 3/4)'
    | 'Recall Notice';
  referenceNumber: string;
  caseId: string;
  caseNumber: string;
  borrowerName: string;
  loanAccountId: string;
  issueDate: string;
  serviceDate: string;
  serviceMethod:
    | 'Speed Post with AD'
    | 'Hand Delivery & Acknowledgment'
    | 'Affixation / Paper Publication'
    | 'Dasti / Courier';
  responseDeadline: string;
  responseReceivedDate?: string;
  responseStatus:
    | 'Pending Delivery'
    | 'Served - Awaiting Response'
    | 'Response Received'
    | 'Expired - Action Initiated';
  proofOfServiceDoc?: string;
  noticeDocument?: string;
  nextActionRequired: string;
  remarks: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  role: string;
  action: string;
  module: string;
  caseId?: string;
  caseNumber?: string;
  details: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'urgent' | 'warning' | 'info' | 'success';
  timestamp: string;
  isRead: boolean;
  linkType?: 'case' | 'followup' | 'hearing' | 'task';
  linkId?: string;
}

export interface SystemSettings {
  defaultBankName: string;
  defaultBranch: string;
  currencySymbol: string;
  reminderAdvanceDays: number[];
  escalationDaysThreshold: number;
  tribunalsList: string[];
  customStatuses: string[];
}
