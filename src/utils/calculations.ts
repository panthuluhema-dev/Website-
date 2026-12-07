import { LegalCase, FollowUp, Hearing, RecoveryTransaction } from '../types';

/**
 * Calculates Total Outstanding = Principal + Interest + Penal + Other Charges
 */
export function calculateTotalOutstanding(
  principal: number,
  interest: number,
  penal: number = 0,
  other: number = 0
): number {
  const p = Math.max(0, Number(principal) || 0);
  const i = Math.max(0, Number(interest) || 0);
  const pe = Math.max(0, Number(penal) || 0);
  const o = Math.max(0, Number(other) || 0);
  return Math.round((p + i + pe + o) * 100) / 100;
}

/**
 * Calculates Remaining Outstanding = Total Outstanding - Total Recovered
 */
export function calculateRemainingOutstanding(
  totalOutstanding: number,
  recoveredAmount: number
): number {
  const tot = Math.max(0, Number(totalOutstanding) || 0);
  const rec = Math.max(0, Number(recoveredAmount) || 0);
  return Math.max(0, Math.round((tot - rec) * 100) / 100);
}

/**
 * Calculates Recovery Percentage = (Total Recovered / Total Outstanding) * 100
 */
export function calculateRecoveryPercentage(
  recoveredAmount: number,
  totalOutstanding: number
): number {
  const rec = Math.max(0, Number(recoveredAmount) || 0);
  const tot = Math.max(0, Number(totalOutstanding) || 0);
  if (tot <= 0) return 0;
  const pct = (rec / tot) * 100;
  return Math.min(100, Math.round(pct * 100) / 100);
}

/**
 * Formats a number to Indian Rupee (INR) currency format
 * e.g., 45000000 -> "₹ 4,50,00,000"
 */
export function formatINR(amount: number, compact: boolean = false): string {
  const val = Number(amount) || 0;
  if (compact) {
    if (Math.abs(val) >= 10000000) {
      return `₹ ${(val / 10000000).toFixed(2)} Cr`;
    }
    if (Math.abs(val) >= 100000) {
      return `₹ ${(val / 100000).toFixed(2)} L`;
    }
    if (Math.abs(val) >= 1000) {
      return `₹ ${(val / 1000).toFixed(1)} K`;
    }
  }

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(val);
}

/**
 * Shorthand for compact Indian Rupee currency (e.g. ₹ 45.20 Cr or ₹ 12.50 L)
 */
export function formatINRCompact(amount: number): string {
  return formatINR(amount, true);
}

/**
 * Checks if a given YYYY-MM-DD date is today in local time
 */
export function isToday(dateStr: string): boolean {
  if (!dateStr) return false;
  const today = new Date().toISOString().split('T')[0];
  return dateStr.startsWith(today);
}

/**
 * Checks if a given follow-up is overdue
 */
export function isOverdue(dueDateStr: string, isCompleted: boolean = false): boolean {
  if (isCompleted || !dueDateStr) return false;
  const today = new Date().toISOString().split('T')[0];
  return dueDateStr < today;
}

/**
 * Checks if a hearing is scheduled in the next N days
 */
export function isWithinDays(dateStr: string | undefined, days: number = 7): boolean {
  if (!dateStr) return false;
  const target = new Date(dateStr).getTime();
  const now = new Date().getTime();
  const maxTime = now + days * 24 * 60 * 60 * 1000;
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  return target >= startOfToday.getTime() && target <= maxTime;
}

export interface DashboardMetrics {
  totalCases: number;
  totalDrtCases: number;
  totalNcltCases: number;
  totalDrtSaCases: number;
  // Aliases for convenience
  totalDRT: number;
  totalNCLT: number;
  totalDRTSA: number;
  activeCases: number;
  pendingCases: number;
  closedCases: number;
  followUpsToday: number;
  overdueFollowUps: number;
  upcomingHearingsCount: number;
  upcomingHearings: number;
  pendingLegalActionsCount: number;
  totalOutstanding: number;
  totalPrincipal: number;
  totalInterest: number;
  totalRecovered: number;
  remainingOutstanding: number;
  recoveryPercentage: number;
}

/**
 * Dynamically computes all summary KPI metrics from live database records
 */
export function computeDashboardMetrics(
  cases: LegalCase[],
  followUps: FollowUp[],
  hearings: Hearing[],
  _recoveries: RecoveryTransaction[] = []
): DashboardMetrics {
  const totalCases = cases.length;
  const totalDrtCases = cases.filter((c) => c.caseCategory === 'DRT').length;
  const totalNcltCases = cases.filter((c) => c.caseCategory === 'NCLT').length;
  const totalDrtSaCases = cases.filter((c) => c.caseCategory === 'DRT_SA').length;

  const activeCases = cases.filter(
    (c) =>
      c.status === 'Active' ||
      c.status === 'Hearing Scheduled' ||
      c.status === 'Recovery in Progress' ||
      c.status === 'Order Reserved' ||
      c.status === 'Notice Issued'
  ).length;

  const pendingCases = cases.filter(
    (c) =>
      c.status === 'Pending' ||
      c.status === 'Reply Awaited' ||
      c.status === 'Under Review' ||
      c.status === 'Execution Pending' ||
      c.status === 'Settlement Under Discussion'
  ).length;

  const closedCases = cases.filter(
    (c) => c.status === 'Closed' || c.status === 'Settled'
  ).length;

  const today = new Date().toISOString().split('T')[0];

  const followUpsToday = followUps.filter(
    (f) => !f.isCompleted && f.dueDate === today
  ).length;

  const overdueFollowUps = followUps.filter(
    (f) => !f.isCompleted && f.dueDate < today
  ).length;

  const upcomingHearingsCount = hearings.filter(
    (h) => h.status === 'Scheduled' && isWithinDays(h.hearingDate, 14)
  ).length;

  const pendingLegalActionsCount = cases.filter(
    (c) =>
      c.status === 'Notice Issued' ||
      c.status === 'Reply Awaited' ||
      c.status === 'Execution Pending' ||
      (c.nextActionRequired && c.nextActionRequired.trim().length > 0)
  ).length;

  let totalPrincipal = 0;
  let totalInterest = 0;
  let totalOutstanding = 0;
  let totalRecovered = 0;

  for (const c of cases) {
    totalPrincipal += Number(c.principalOutstanding) || 0;
    totalInterest += Number(c.interestOutstanding) || 0;
    totalOutstanding += Number(c.totalOutstanding) || 0;
    totalRecovered += Number(c.recoveredAmount) || 0;
  }

  const remainingOutstanding = Math.max(0, totalOutstanding - totalRecovered);
  const recoveryPercentage =
    totalOutstanding > 0
      ? Math.min(100, Math.round((totalRecovered / totalOutstanding) * 10000) / 100)
      : 0;

  return {
    totalCases,
    totalDrtCases,
    totalNcltCases,
    totalDrtSaCases,
    totalDRT: totalDrtCases,
    totalNCLT: totalNcltCases,
    totalDRTSA: totalDrtSaCases,
    activeCases,
    pendingCases,
    closedCases,
    followUpsToday,
    overdueFollowUps,
    upcomingHearingsCount,
    upcomingHearings: upcomingHearingsCount,
    pendingLegalActionsCount,
    totalOutstanding: Math.round(totalOutstanding),
    totalPrincipal: Math.round(totalPrincipal),
    totalInterest: Math.round(totalInterest),
    totalRecovered: Math.round(totalRecovered),
    remainingOutstanding: Math.round(remainingOutstanding),
    recoveryPercentage,
  };
}
