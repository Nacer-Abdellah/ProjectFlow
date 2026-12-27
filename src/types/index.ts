export type TaskStatus = 'todo' | 'in_progress' | 'completed';

export type TaskPriority = 'low' | 'medium' | 'high';

export type NavView = 'dashboard' | 'projects' | 'tasks';

export type TaskViewMode = 'list' | 'board';

export interface Project {
  id: string;
  name: string;
  description: string;
  color: string;
  createdAt: string; // YYYY-MM-DD
}

export interface Task {
  id: string;
  title: string;
  description: string;
  projectId: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string; // YYYY-MM-DD
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}

export interface WorkspaceData {
  version: number;
  projects: Project[];
  tasks: Task[];
}

export interface TaskFilterState {
  search: string;
  projectId: string; // 'all' or project id
  status: TaskStatus | 'all';
  priority: TaskPriority | 'all';
}

export interface ProjectFormValues {
  name: string;
  description: string;
  color: string;
}

export interface TaskFormValues {
  title: string;
  description: string;
  projectId: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;
}

export interface ValidationErrors<T extends string = string> {
  isValid: boolean;
  errors: Partial<Record<T, string>>;
}

export interface ProjectProgress {
  project: Project;
  totalTasks: number;
  todoTasks: number;
  inProgressTasks: number;
  completedTasks: number;
  overdueTasks: number;
  completionRate: number; // 0-100 integer
}

export interface DashboardMetrics {
  totalProjects: number;
  totalTasks: number;
  completedTasks: number;
  overdueTasks: number;
  inProgressTasks: number;
  todoTasks: number;
  completionRate: number;
}

export type ToastType = 'success' | 'info' | 'error';

export interface ToastMessage {
  id: string;
  message: string;
  type: ToastType;
}

export const PROJECT_COLORS: ReadonlyArray<{ name: string; value: string }> = [
  { name: 'Cobalt', value: '#2563EB' },
  { name: 'Slate', value: '#334155' },
  { name: 'Emerald', value: '#059669' },
  { name: 'Teal', value: '#0D9488' },
  { name: 'Amber', value: '#D97706' },
  { name: 'Rose', value: '#E11D48' },
  { name: 'Violet', value: '#7C3AED' },
  { name: 'Sky', value: '#0284C7' },
];

export const TASK_STATUS_OPTIONS: ReadonlyArray<{ value: TaskStatus; label: string }> = [
  { value: 'todo', label: 'To Do' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
];

export const TASK_PRIORITY_OPTIONS: ReadonlyArray<{ value: TaskPriority; label: string }> = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];
