import { Pencil, Trash2, ArrowRight } from 'lucide-react';
import type { ProjectProgress } from '../../types';
import { formatShortDate } from '../../utils/dates';

interface ProjectCardProps {
  progress: ProjectProgress;
  onEdit: () => void;
  onDelete: () => void;
  onViewTasks: () => void;
}

export function ProjectCard({
  progress,
  onEdit,
  onDelete,
  onViewTasks,
}: ProjectCardProps) {
  const { project, totalTasks, completedTasks, overdueTasks, completionRate } = progress;

  return (
    <article className="flex h-full flex-col rounded-lg border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className="h-3 w-3 shrink-0 rounded-sm"
            style={{ backgroundColor: project.color }}
            aria-hidden="true"
          />
          <h2 className="truncate text-base font-semibold text-slate-900">
            {project.name}
          </h2>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={onEdit}
            aria-label={`Edit project "${project.name}"`}
            className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onDelete}
            aria-label={`Delete project "${project.name}"`}
            className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <p className="mt-2.5 line-clamp-2 min-h-[2.5rem] text-sm leading-relaxed text-slate-600">
        {project.description || 'No description provided.'}
      </p>

      <div className="mt-5 mb-5">
        <div className="mb-1.5 flex items-baseline justify-between gap-2 text-xs">
          <span className="tabular-nums text-slate-600">
            {completedTasks} of {totalTasks} {totalTasks === 1 ? 'task' : 'tasks'} done
          </span>
          <span className="font-mono font-medium tabular-nums text-slate-900">
            {completionRate}%
          </span>
        </div>
        <div
          className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100"
          role="progressbar"
          aria-valuenow={completionRate}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${project.name} task completion`}
        >
          <div
            className="h-full rounded-full transition-all duration-200"
            style={{
              width: `${completionRate}%`,
              backgroundColor: project.color,
            }}
          />
        </div>
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs">
        <div className="flex min-w-0 items-center gap-2 text-slate-500">
          <span className="truncate tabular-nums">
            Created {formatShortDate(project.createdAt)}
          </span>
          {overdueTasks > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="shrink-0 font-medium tabular-nums text-red-700">
                {overdueTasks} overdue
              </span>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={onViewTasks}
          className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-medium text-blue-700 transition-colors hover:text-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <span>View tasks</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
