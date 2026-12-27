import type { Project, Task, TaskPriority, TaskStatus, WorkspaceData } from '../types';
import { createSeedData, WORKSPACE_SCHEMA_VERSION } from '../data/seedData';
import { isValidDateString } from './dates';

export const STORAGE_KEY = 'projectflow_workspace_v1';

const VALID_STATUSES: ReadonlySet<string> = new Set<TaskStatus>([
  'todo',
  'in_progress',
  'completed',
]);

const VALID_PRIORITIES: ReadonlySet<string> = new Set<TaskPriority>([
  'low',
  'medium',
  'high',
]);

function isProjectRecord(value: unknown): value is Project {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    candidate.id.length > 0 &&
    typeof candidate.name === 'string' &&
    candidate.name.trim().length > 0 &&
    typeof candidate.description === 'string' &&
    typeof candidate.color === 'string' &&
    typeof candidate.createdAt === 'string'
  );
}

function isTaskRecord(value: unknown): value is Task {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    candidate.id.length > 0 &&
    typeof candidate.title === 'string' &&
    candidate.title.trim().length > 0 &&
    typeof candidate.description === 'string' &&
    typeof candidate.projectId === 'string' &&
    typeof candidate.priority === 'string' &&
    VALID_PRIORITIES.has(candidate.priority) &&
    typeof candidate.status === 'string' &&
    VALID_STATUSES.has(candidate.status) &&
    typeof candidate.dueDate === 'string' &&
    isValidDateString(candidate.dueDate) &&
    typeof candidate.createdAt === 'string' &&
    typeof candidate.updatedAt === 'string'
  );
}

/**
 * Safely validates and parses raw JSON text into a WorkspaceData object.
 * Returns null if the payload is malformed or incompatible.
 */
export function parseWorkspacePayload(raw: string | null): WorkspaceData | null {
  if (!raw) return null;

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;

    const record = parsed as Record<string, unknown>;
    if (!Array.isArray(record.projects) || !Array.isArray(record.tasks)) {
      return null;
    }

    const projects = record.projects.filter(isProjectRecord);
    const validProjectIds = new Set(projects.map((p) => p.id));
    const tasks = record.tasks.filter(
      (task): task is Task => isTaskRecord(task) && validProjectIds.has(task.projectId)
    );

    return {
      version: WORKSPACE_SCHEMA_VERSION,
      projects,
      tasks,
    };
  } catch {
    return null;
  }
}

export function loadWorkspaceData(): WorkspaceData {
  if (typeof window === 'undefined' || !window.localStorage) {
    return createSeedData();
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      const seed = createSeedData();
      saveWorkspaceData(seed);
      return seed;
    }

    const parsed = parseWorkspacePayload(raw);
    if (!parsed) {
      const seed = createSeedData();
      saveWorkspaceData(seed);
      return seed;
    }

    return parsed;
  } catch {
    return createSeedData();
  }
}

export function saveWorkspaceData(data: WorkspaceData): boolean {
  if (typeof window === 'undefined' || !window.localStorage) {
    return false;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function resetWorkspaceToSeed(): WorkspaceData {
  const seed = createSeedData();
  saveWorkspaceData(seed);
  return seed;
}

export function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}
