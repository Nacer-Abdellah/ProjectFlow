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
 * Strips unknown legacy metadata cleanly and returns null if malformed.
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

    const projects: Project[] = record.projects.filter(isProjectRecord).map((p) => ({
      id: p.id,
      name: p.name,
      description: p.description,
      color: p.color,
      createdAt: p.createdAt,
    }));

    const validProjectIds = new Set(projects.map((p) => p.id));
    const tasks: Task[] = record.tasks
      .filter((task): task is Task => isTaskRecord(task) && validProjectIds.has(task.projectId))
      .map((t) => ({
        id: t.id,
        title: t.title,
        description: t.description,
        projectId: t.projectId,
        priority: t.priority,
        status: t.status,
        dueDate: t.dueDate,
        createdAt: t.createdAt,
        updatedAt: t.updatedAt,
      }));

    return {
      version: WORKSPACE_SCHEMA_VERSION,
      projects,
      tasks,
    };
  } catch {
    return null;
  }
}

export interface LoadWorkspaceResult {
  data: WorkspaceData;
  corrupted: boolean;
}

/**
 * Loads persisted workspace data from localStorage.
 * - First launch (no key present): seeds and saves sample data.
 * - Existing valid data: returns preserved data without deleting anything.
 * - Corrupted JSON: returns sample data in memory WITHOUT overwriting localStorage
 *   so existing raw browser data is never silently deleted.
 */
export function loadWorkspaceState(): LoadWorkspaceResult {
  if (typeof window === 'undefined' || !window.localStorage) {
    return { data: createSeedData(), corrupted: false };
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      const seed = createSeedData();
      saveWorkspaceData(seed);
      return { data: seed, corrupted: false };
    }

    const parsed = parseWorkspacePayload(raw);
    if (!parsed) {
      return { data: createSeedData(), corrupted: true };
    }

    return { data: parsed, corrupted: false };
  } catch {
    return { data: createSeedData(), corrupted: false };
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
