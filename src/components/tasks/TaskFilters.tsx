import { Search, LayoutList, KanbanSquare, X } from 'lucide-react';
import {
  TASK_PRIORITY_OPTIONS,
  TASK_STATUS_OPTIONS,
  type Project,
  type TaskFilterState,
  type TaskPriority,
  type TaskStatus,
  type TaskViewMode,
} from '../../types';

interface TaskFiltersProps {
  filters: TaskFilterState;
  projects: Project[];
  viewMode: TaskViewMode;
  totalCount: number;
  filteredCount: number;
  onChangeFilters: (next: TaskFilterState) => void;
  onResetFilters: () => void;
  onChangeViewMode: (mode: TaskViewMode) => void;
}

export function TaskFilters({
  filters,
  projects,
  viewMode,
  totalCount,
  filteredCount,
  onChangeFilters,
  onResetFilters,
  onChangeViewMode,
}: TaskFiltersProps) {
  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.projectId !== 'all' ||
    filters.status !== 'all' ||
    filters.priority !== 'all';

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
          <div className="relative flex-1 sm:min-w-[220px] sm:max-w-xs">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <label htmlFor="task-search" className="sr-only">
              Search tasks by title
            </label>
            <input
              id="task-search"
              type="search"
              value={filters.search}
              onChange={(event) =>
                onChangeFilters({ ...filters, search: event.target.value })
              }
              placeholder="Search tasks..."
              className="block w-full rounded-md border border-slate-200 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:flex sm:flex-wrap sm:items-center">
            <label htmlFor="filter-project" className="sr-only">
              Filter by project
            </label>
            <select
              id="filter-project"
              value={filters.projectId}
              onChange={(event) =>
                onChangeFilters({ ...filters, projectId: event.target.value })
              }
              className="rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              <option value="all">All projects</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>

            <label htmlFor="filter-status" className="sr-only">
              Filter by status
            </label>
            <select
              id="filter-status"
              value={filters.status}
              onChange={(event) =>
                onChangeFilters({
                  ...filters,
                  status: event.target.value as TaskStatus | 'all',
                })
              }
              className="rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              <option value="all">All statuses</option>
              {TASK_STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <label htmlFor="filter-priority" className="sr-only">
              Filter by priority
            </label>
            <select
              id="filter-priority"
              value={filters.priority}
              onChange={(event) =>
                onChangeFilters({
                  ...filters,
                  priority: event.target.value as TaskPriority | 'all',
                })
              }
              className="rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              <option value="all">All priorities</option>
              {TASK_PRIORITY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 xl:justify-end">
          <div
            className="inline-flex shrink-0 items-center rounded-md border border-slate-200 bg-slate-100 p-0.5"
            role="group"
            aria-label="Task view mode"
          >
            <button
              type="button"
              onClick={() => onChangeViewMode('list')}
              aria-pressed={viewMode === 'list'}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                viewMode === 'list'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutList className="h-3.5 w-3.5" aria-hidden="true" />
              <span>List</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeViewMode('board')}
              aria-pressed={viewMode === 'board'}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                viewMode === 'board'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <KanbanSquare className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Board</span>
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <p className="tabular-nums">
          Showing {filteredCount} of {totalCount} {totalCount === 1 ? 'task' : 'tasks'}
        </p>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1 whitespace-nowrap font-medium text-blue-700 hover:text-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear filters</span>
          </button>
        )}
      </div>
    </div>
  );
}
