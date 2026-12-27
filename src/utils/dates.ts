const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Returns today's local calendar date formatted as YYYY-MM-DD.
 */
export function getTodayDateString(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns a YYYY-MM-DD string offset by `days` from the reference date.
 */
export function addDaysToDateString(days: number, baseDate: Date = new Date()): string {
  const copy = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate());
  copy.setDate(copy.getDate() + days);
  return getTodayDateString(copy);
}

/**
 * Validates that a string is a real calendar date in YYYY-MM-DD format
 * (rejecting invalid months/days such as 2026-02-30 or 2026-13-01).
 */
export function isValidDateString(value: string): boolean {
  const trimmed = value.trim();
  const match = DATE_PATTERN.exec(trimmed);
  if (!match) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (year < 1970 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }

  const parsed = new Date(year, month - 1, day);
  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
}

/**
 * Parses a valid YYYY-MM-DD string into a local Date instance, or null if invalid.
 */
export function parseLocalDate(value: string): Date | null {
  if (!isValidDateString(value)) {
    return null;
  }
  const [year, month, day] = value.trim().split('-').map(Number);
  return new Date(year, month - 1, day);
}

/**
 * Returns true if the due date is strictly before today (local calendar day).
 */
export function isDatePastDue(dueDate: string, today: string = getTodayDateString()): boolean {
  if (!isValidDateString(dueDate) || !isValidDateString(today)) {
    return false;
  }
  return dueDate.trim() < today.trim();
}

/**
 * Formats a YYYY-MM-DD string as a concise readable date (e.g., "24 Dec 2026").
 */
export function formatShortDate(value: string): string {
  const date = parseLocalDate(value);
  if (!date) {
    return 'Invalid date';
  }
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Formats an ISO timestamp into a compact readable date and time label.
 */
export function formatTimestamp(isoString: string, now: Date = new Date()): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return 'Unknown';
  }

  const diffMs = now.getTime() - date.getTime();
  const diffMinutes = Math.floor(diffMs / 60_000);
  if (diffMinutes < 1 && diffMs >= 0) {
    return 'Just now';
  }
  if (diffMinutes < 60 && diffMs >= 0) {
    return `${diffMinutes}m ago`;
  }
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24 && diffMs >= 0) {
    return `${diffHours}h ago`;
  }
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1 && diffMs >= 0) {
    return 'Yesterday';
  }
  if (diffDays < 7 && diffMs >= 0) {
    return `${diffDays}d ago`;
  }

  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Produces a human-friendly due date label relative to today.
 */
export function formatDueLabel(
  dueDate: string,
  completed: boolean,
  today: string = getTodayDateString()
): string {
  const parsedDue = parseLocalDate(dueDate);
  const parsedToday = parseLocalDate(today);
  if (!parsedDue || !parsedToday) {
    return 'No valid date';
  }

  if (completed) {
    return formatShortDate(dueDate);
  }

  const msPerDay = 86_400_000;
  const diffDays = Math.round((parsedDue.getTime() - parsedToday.getTime()) / msPerDay);

  if (diffDays < -1) {
    return `${Math.abs(diffDays)}d overdue`;
  }
  if (diffDays === -1) {
    return 'Yesterday';
  }
  if (diffDays === 0) {
    return 'Due today';
  }
  if (diffDays === 1) {
    return 'Due tomorrow';
  }
  return formatShortDate(dueDate);
}
