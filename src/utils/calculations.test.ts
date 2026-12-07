import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateTotalOutstanding,
  calculateRemainingOutstanding,
  calculateRecoveryPercentage,
  formatINR,
  isOverdue,
  computeDashboardMetrics,
} from './calculations';
import { LegalCase, FollowUp, Hearing, RecoveryTransaction } from '../types';

test('calculateTotalOutstanding sums principal, interest, penal, and other charges correctly', () => {
  const total = calculateTotalOutstanding(10000000, 2500000, 300000, 150000);
  assert.equal(total, 12950000);
});

test('calculateRemainingOutstanding accurately deducts recovered amount and never goes negative', () => {
  assert.equal(calculateRemainingOutstanding(5000000, 1500000), 3500000);
  assert.equal(calculateRemainingOutstanding(5000000, 6000000), 0);
});

test('calculateRecoveryPercentage calculates precise percentage bounded between 0 and 100', () => {
  assert.equal(calculateRecoveryPercentage(2500000, 10000000), 25);
  assert.equal(calculateRecoveryPercentage(0, 10000000), 0);
  assert.equal(calculateRecoveryPercentage(10000000, 0), 0);
  assert.equal(calculateRecoveryPercentage(15000000, 10000000), 100);
});

test('formatINR formats currency in compact Crore and Lakh formats correctly', () => {
  const cr = formatINR(45000000, true);
  assert.ok(cr.includes('4.50 Cr'));

  const lk = formatINR(850000, true);
  assert.ok(lk.includes('8.50 L'));
});

test('isOverdue identifies uncompleted follow-ups past their due date', () => {
  assert.equal(isOverdue('2020-01-01', false), true);
  assert.equal(isOverdue('2020-01-01', true), false); // completed
  assert.equal(isOverdue('2099-12-31', false), false); // future
});

test('computeDashboardMetrics calculates aggregated figures across sample cases', () => {
  const sampleCases: Partial<LegalCase>[] = [
    {
      id: 'case-1',
      caseCategory: 'DRT',
      status: 'Active',
      principalOutstanding: 10000000,
      interestOutstanding: 2000000,
      totalOutstanding: 12000000,
      recoveredAmount: 3000000,
      nextActionRequired: 'File evidence',
    },
    {
      id: 'case-2',
      caseCategory: 'NCLT',
      status: 'Pending',
      principalOutstanding: 20000000,
      interestOutstanding: 4000000,
      totalOutstanding: 24000000,
      recoveredAmount: 6000000,
      nextActionRequired: 'CoC meeting',
    },
    {
      id: 'case-3',
      caseCategory: 'DRT_SA',
      status: 'Closed',
      principalOutstanding: 5000000,
      interestOutstanding: 1000000,
      totalOutstanding: 6000000,
      recoveredAmount: 6000000,
      nextActionRequired: '',
    },
  ];

  const sampleFollowUps: Partial<FollowUp>[] = [
    { id: 'f-1', dueDate: '2020-01-01', isCompleted: false }, // overdue
    { id: 'f-2', dueDate: new Date().toISOString().split('T')[0], isCompleted: false }, // today
    { id: 'f-3', dueDate: '2020-01-01', isCompleted: true }, // done
  ];

  const sampleHearings: Partial<Hearing>[] = [
    { id: 'h-1', status: 'Scheduled', hearingDate: new Date().toISOString().split('T')[0] },
  ];

  const sampleRecoveries: Partial<RecoveryTransaction>[] = [];

  const metrics = computeDashboardMetrics(
    sampleCases as LegalCase[],
    sampleFollowUps as FollowUp[],
    sampleHearings as Hearing[],
    sampleRecoveries as RecoveryTransaction[]
  );

  assert.equal(metrics.totalCases, 3);
  assert.equal(metrics.totalDrtCases, 1);
  assert.equal(metrics.totalNcltCases, 1);
  assert.equal(metrics.totalDrtSaCases, 1);
  assert.equal(metrics.activeCases, 1);
  assert.equal(metrics.pendingCases, 1);
  assert.equal(metrics.closedCases, 1);
  assert.equal(metrics.totalOutstanding, 42000000);
  assert.equal(metrics.totalRecovered, 15000000);
  assert.equal(metrics.remainingOutstanding, 27000000);
  assert.equal(metrics.recoveryPercentage, 35.71);
  assert.equal(metrics.overdueFollowUps, 1);
  assert.equal(metrics.followUpsToday, 1);
  assert.equal(metrics.upcomingHearingsCount, 1);
});
