import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addDaysToDateString,
  formatDueLabel,
  getTodayDateString,
  isDatePastDue,
  isValidDateString,
} from './dates';

test('isValidDateString accepts valid dates and rejects impossible calendar dates', () => {
  assert.equal(isValidDateString('2026-12-27'), true);
  assert.equal(isValidDateString('2024-02-29'), true); // leap year
  assert.equal(isValidDateString('2026-02-29'), false); // non-leap year
  assert.equal(isValidDateString('2026-02-30'), false);
  assert.equal(isValidDateString('2026-13-01'), false);
  assert.equal(isValidDateString('27-12-2026'), false);
  assert.equal(isValidDateString(''), false);
  assert.equal(isValidDateString('not-a-date'), false);
});

test('getTodayDateString and addDaysToDateString use local calendar math', () => {
  const base = new Date(2026, 11, 27); // 2026-12-27
  assert.equal(getTodayDateString(base), '2026-12-27');
  assert.equal(addDaysToDateString(5, base), '2027-01-01');
  assert.equal(addDaysToDateString(-2, base), '2026-12-25');
});

test('isDatePastDue correctly identifies past, present, and future dates', () => {
  assert.equal(isDatePastDue('2026-12-26', '2026-12-27'), true);
  assert.equal(isDatePastDue('2026-12-27', '2026-12-27'), false);
  assert.equal(isDatePastDue('2026-12-28', '2026-12-27'), false);
  assert.equal(isDatePastDue('invalid', '2026-12-27'), false);
});

test('formatDueLabel returns clear relative labels for active tasks', () => {
  assert.equal(formatDueLabel('2026-12-24', false, '2026-12-27'), '3d overdue');
  assert.equal(formatDueLabel('2026-12-26', false, '2026-12-27'), 'Yesterday');
  assert.equal(formatDueLabel('2026-12-27', false, '2026-12-27'), 'Due today');
  assert.equal(formatDueLabel('2026-12-28', false, '2026-12-27'), 'Due tomorrow');
  assert.equal(formatDueLabel('2026-12-24', true, '2026-12-27'), '24 Dec 2026');
});
