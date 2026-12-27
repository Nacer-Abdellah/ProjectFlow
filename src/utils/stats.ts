import type {
  DashboardMetrics,
  Project,
  ProjectProgress,
  Task,
  TaskFilterState,
  TaskPriority,
  TaskStatus,
} from '../types';
import { getTodayDateString, isDatePastDue } from './dates';

const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

export function isTaskOverdue(
  task: Task,
  today: string = getTodayDateString()
): boolean {
  if (task.status === 'completed') {
    return false;
  }
  return isDatePastDue(task.dueDate, today);
}

export function computeDashboardMetrics(
  projects: Project[],
  tasks: Task[],
  today: string = getTodayDateString()
): DashboardMetrics {
  let completedTasks = 0;
  let inProgressTasks = 0;
  let todoTasks = 0;
  let overdueTasks = 0;

  for (const task of tasks) {
    if (task.status === 'completed') {
      completedTasks += 1;
    } else if (task.status === 'in_progress') {
      inProgressTasks += 1;
    } else {
      todoTasks += 1;
    }

    if (isTaskOverdue(task, today)) {
      overdueTasks += 1;
    }
  }

  const totalTasks = tasks.length;
  const completionRate = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  return {
    totalProjects: projects.length,
    totalTasks,
    completedTasks,
    overdueTasks,
    inProgressTasks,
    todoTasks,
    completionRate,
  };
}

export function computeProjectProgress(
  projects: Project[],
  tasks: Task[],
  today: string = getTodayDateString()
): ProjectProgress[] {
  return projects.map((project) => {
    const projectTasks = tasks.filter((task) => task.projectId === project.id);
    const totalTasks = projectTasks.length;
    let todoTasks = 0;
    let inProgressTasks = 0;
    let completedTasks = 0;
    let overdueTasks = 0;

    for (const task of projectTasks) {
      if (task.status === 'completed') {
        completedTasks += 1;
      } else if (task.status === 'in_progress') {
        inProgressTasks += 1;
      } else {
        todoTasks += 1;
      }

      if (isTaskOverdue(task, today)) {
        overdueTasks += 1;
      }
    }

    const completionRate =
      totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

    return {
      project,
      totalTasks,
      todoTasks,
      inProgressTasks,
      completedTasks,
      overdueTasks,
      completionRate,
    };
  });
}

export function filterTasks(tasks: Task[], filters: TaskFilterState): Task[] {
  const query = filters.search.trim().toLowerCase();

  return tasks.filter((task) => {
    if (query && !task.title.toLowerCase().includes(query)) {
      return false;
    }
    if (filters.projectId !== 'all' && task.projectId !== filters.projectId) {
      return false;
    }
    if (filters.status !== 'all' && task.status !== filters.status) {
      return false;
    }
    if (filters.priority !== 'all' && task.priority !== filters.priority) {
      return false;
    }
    return true;
  });
}

export function sortTasksByUpdated(tasks: Task[], limit?: number): Task[] {
  const sorted = [...tasks].sort((a, b) => {
    const timeA = Date.parse(a.updatedAt) || 0;
    const timeB = Date.parse(b.updatedAt) || 0;
    return timeB - timeA;
  });
  return typeof limit === 'number' ? sorted.slice(0, limit) : sorted;
}

export function sortTasksByDueAndPriority(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    const dateCompare = a.dueDate.localeCompare(b.dueDate);
    if (dateCompare !== 0) {
      return dateCompare;
    }
    return PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
  });
}

export function sortTasksForList(tasks: Task[]): Task[] {
  const active = sortTasksByDueAndPriority(
    tasks.filter((task) => task.status !== 'completed')
  );
  const completed = sortTasksByUpdated(
    tasks.filter((task) => task.status === 'completed')
  );
  return [...active, ...completed];
}

export function groupTasksByStatus(tasks: Task[]): Record<TaskStatus, Task[]> {
  const grouped: Record<TaskStatus, Task[]> = {
    todo: [],
    in_progress: [],
    completed: [],
  };

  for (const task of tasks) {
    grouped[task.status].push(task);
  }

  return {
    todo: sortTasksByDueAndPriority(grouped.todo),
    in_progress: sortTasksByDueAndPriority(grouped.in_progress),
    completed: sortTasksByUpdated(grouped.completed),
  };
}

export function getNextStatuses(current: TaskStatus): Array<{ status: TaskStatus; label: string }> {
  const map: Record<TaskStatus, Array<{ status: TaskStatus; label: string }>> = {
    todo: [
      { status: 'in_progress', label: 'In Progress' },
      { status: 'completed', label: 'Completed' },
    ],
    in_progress: [
      { status: 'todo', label: 'To Do' },
      { status: 'completed', label: 'Completed' },
    ],
    completed: [
      { status: 'todo', label: 'To Do' },
      { status: 'in_progress', label: 'In Progress' },
    ],
  };
  return map[current];
}

export function getStatusLabel(status: TaskStatus): string {
  switch (status) {
    case 'todo':
      return 'To Do';
    case 'in_progress':
      return 'In Progress';
    case 'completed':
      return 'Completed';
  }
}

export function getPriorityLabel(priority: TaskPriority): string {
  switch (priority) {
    case 'low':
      return 'Low';
    case 'medium':
      return 'Medium';
    case 'high':
      return 'High';
  }
}
