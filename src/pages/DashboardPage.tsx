import { ArrowRight, FolderKanban, CheckSquare } from 'lucide-react';
import type { DashboardMetrics, Project, ProjectProgress, Task } from '../types';
import { formatDueLabel, formatTimestamp } from '../utils/dates';
import { getStatusLabel, isTaskOverdue } from '../utils/stats';
import { EmptyState } from '../components/ui/EmptyState';

interface DashboardPageProps {
  metrics: DashboardMetrics;
  projectProgress: ProjectProgress[];
  recentTasks: Task[];
  projectMap: Map<string, Project>;
  onNavigateProjects: () => void;
  onNavigateTasks: (projectId?: string) => void;
  onCreateProject: () => void;
  onCreateTask: () => void;
  onEditTask: (task: Task) => void;
}

export function DashboardPage({
  metrics,
  projectProgress,
  recentTasks,
  projectMap,
  onNavigateProjects,
  onNavigateTasks,
  onCreateProject,
  onCreateTask,
  onEditTask,
}: DashboardPageProps) {
  const activeCount = metrics.todoTasks + metrics.inProgressTasks;

  const statItems = [
    {
      label: 'Total projects',
      value: metrics.totalProjects,
      helper: metrics.totalProjects === 1 ? 'Active workspace project' : 'Active workspace projects',
      valueClass: 'text-slate-900',
    },
    {
      label: 'Total tasks',
      value: metrics.totalTasks,
      helper: `${activeCount} open · ${metrics.inProgressTasks} in progress`,
      valueClass: 'text-slate-900',
    },
    {
      label: 'Completed tasks',
      value: metrics.completedTasks,
      helper: `${metrics.completionRate}% completion rate`,
      valueClass: 'text-emerald-700',
    },
    {
      label: 'Overdue tasks',
      value: metrics.overdueTasks,
      helper: metrics.overdueTasks === 0 ? 'All active tasks on track' : 'Past due and incomplete',
      valueClass: metrics.overdueTasks > 0 ? 'text-red-700' : 'text-slate-900',
    },
  ];

  return (
    <div className="space-y-6">
      <section aria-label="Workspace summary metrics">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {statItems.map((item) => (
            <div
              key={item.label}
              className="rounded-lg border border-slate-200 bg-white p-4 sm:p-5"
            >
              <p className="text-sm font-medium text-slate-500">{item.label}</p>
              <p
                className={`mt-2 font-display text-3xl font-semibold tracking-tight tabular-nums ${item.valueClass}`}
              >
                {item.value}
              </p>
              <p className="mt-1.5 text-xs tabular-nums text-slate-500">{item.helper}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <section
          aria-labelledby="project-progress-heading"
          className="rounded-lg border border-slate-200 bg-white lg:col-span-5"
        >
          <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4">
            <h2
              id="project-progress-heading"
              className="text-base font-semibold text-slate-900"
            >
              Project progress
            </h2>
            <button
              type="button"
              onClick={onNavigateProjects}
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-medium text-blue-700 transition-colors hover:text-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <span>All projects</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="p-5">
            {projectProgress.length === 0 ? (
              <EmptyState
                icon={<FolderKanban className="h-5 w-5" aria-hidden="true" />}
                title="No projects yet"
                description="Create your first project to start tracking milestones and task completion."
                actionLabel="New project"
                onAction={onCreateProject}
              />
            ) : (
              <ul className="divide-y divide-slate-100">
                {projectProgress.map((item) => (
                  <li key={item.project.id} className="py-3.5 first:pt-0 last:pb-0">
                    <button
                      type="button"
                      onClick={() => onNavigateTasks(item.project.id)}
                      className="group block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
                    >
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="flex min-w-0 items-center gap-2.5">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-sm"
                            style={{ backgroundColor: item.project.color }}
                            aria-hidden="true"
                          />
                          <span className="truncate text-sm font-medium text-slate-900 transition-colors group-hover:text-blue-700">
                            {item.project.name}
                          </span>
                        </span>
                        <span className="shrink-0 font-mono text-xs font-medium tabular-nums text-slate-700">
                          {item.completionRate}%
                        </span>
                      </div>
                      <div
                        className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100"
                        role="progressbar"
                        aria-valuenow={item.completionRate}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`${item.project.name} progress`}
                      >
                        <div
                          className="h-full rounded-full transition-all duration-200"
                          style={{
                            width: `${item.completionRate}%`,
                            backgroundColor: item.project.color,
                          }}
                        />
                      </div>
                      <p className="mt-1.5 text-xs tabular-nums text-slate-500">
                        {item.completedTasks} of {item.totalTasks}{' '}
                        {item.totalTasks === 1 ? 'task' : 'tasks'} completed
                        {item.overdueTasks > 0 && (
                          <>
                            <span className="mx-1.5" aria-hidden="true">
                              ·
                            </span>
                            <span className="font-medium text-red-700">
                              {item.overdueTasks} overdue
                            </span>
                          </>
                        )}
                      </p>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <section
          aria-labelledby="recent-tasks-heading"
          className="rounded-lg border border-slate-200 bg-white lg:col-span-7"
        >
          <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4">
            <h2
              id="recent-tasks-heading"
              className="text-base font-semibold text-slate-900"
            >
              Recently updated tasks
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTasks('all')}
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-medium text-blue-700 transition-colors hover:text-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <span>All tasks</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="p-5">
            {recentTasks.length === 0 ? (
              <EmptyState
                icon={<CheckSquare className="h-5 w-5" aria-hidden="true" />}
                title="No tasks yet"
                description={
                  metrics.totalProjects === 0
                    ? 'Add a project first, then create tasks to see recent updates here.'
                    : 'Create your first task to start tracking progress across your workspace.'
                }
                actionLabel={metrics.totalProjects === 0 ? 'New project' : 'New task'}
                onAction={metrics.totalProjects === 0 ? onCreateProject : onCreateTask}
              />
            ) : (
              <ul className="divide-y divide-slate-100">
                {recentTasks.map((task) => {
                  const project = projectMap.get(task.projectId);
                  const overdue = isTaskOverdue(task);
                  const completed = task.status === 'completed';

                  return (
                    <li key={task.id} className="py-3 first:pt-0 last:pb-0">
                      <button
                        type="button"
                        onClick={() => onEditTask(task)}
                        className="group flex w-full items-start justify-between gap-4 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
                      >
                        <div className="min-w-0 flex-1">
                          <p
                            className={`truncate text-sm font-medium transition-colors group-hover:text-blue-700 ${
                              completed ? 'text-slate-500 line-through' : 'text-slate-900'
                            }`}
                          >
                            {task.title}
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                            <span className="truncate">
                              {project?.name ?? 'Unknown project'}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span
                              className={
                                completed
                                  ? 'text-emerald-700'
                                  : task.status === 'in_progress'
                                  ? 'text-blue-700'
                                  : 'text-slate-600'
                              }
                            >
                              {getStatusLabel(task.status)}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span
                              className={`tabular-nums ${
                                overdue ? 'font-medium text-red-700' : 'text-slate-500'
                              }`}
                            >
                              {formatDueLabel(task.dueDate, completed)}
                            </span>
                          </div>
                        </div>

                        <span className="shrink-0 text-xs tabular-nums text-slate-400">
                          {formatTimestamp(task.updatedAt)}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
