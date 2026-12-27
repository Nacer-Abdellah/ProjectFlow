import { useMemo, useState, type DragEvent } from 'react';
import { Pencil, Trash2, Plus, ArrowLeft, ArrowRight } from 'lucide-react';
import {
  TASK_STATUS_OPTIONS,
  type Project,
  type Task,
  type TaskPriority,
  type TaskStatus,
} from '../../types';
import { formatDueLabel } from '../../utils/dates';
import {
  getPriorityLabel,
  getStatusLabel,
  groupTasksByStatus,
  isTaskOverdue,
} from '../../utils/stats';

interface KanbanBoardProps {
  tasks: Task[];
  projectMap: Map<string, Project>;
  onMoveStatus: (taskId: string, nextStatus: TaskStatus) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onQuickAdd: (status: TaskStatus) => void;
}

const PRIORITY_TEXT_CLASS: Record<TaskPriority, string> = {
  high: 'text-red-700 font-medium',
  medium: 'text-amber-700 font-medium',
  low: 'text-slate-500',
};

const COLUMN_ORDER: ReadonlyArray<TaskStatus> = ['todo', 'in_progress', 'completed'];

export function KanbanBoard({
  tasks,
  projectMap,
  onMoveStatus,
  onEdit,
  onDelete,
  onQuickAdd,
}: KanbanBoardProps) {
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [activeDropColumn, setActiveDropColumn] = useState<TaskStatus | null>(null);

  const grouped = useMemo(() => groupTasksByStatus(tasks), [tasks]);

  const handleDragStart = (event: DragEvent<HTMLElement>, taskId: string) => {
    setDraggedTaskId(taskId);
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', taskId);
  };

  const handleDragEnd = () => {
    setDraggedTaskId(null);
    setActiveDropColumn(null);
  };

  const handleDragOver = (event: DragEvent<HTMLElement>, status: TaskStatus) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    if (activeDropColumn !== status) {
      setActiveDropColumn(status);
    }
  };

  const handleDrop = (event: DragEvent<HTMLElement>, targetStatus: TaskStatus) => {
    event.preventDefault();
    const taskId = event.dataTransfer.getData('text/plain') || draggedTaskId;
    setActiveDropColumn(null);
    setDraggedTaskId(null);

    if (taskId) {
      onMoveStatus(taskId, targetStatus);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:items-start">
      {TASK_STATUS_OPTIONS.map((column) => {
        const columnTasks = grouped[column.value];
        const colIndex = COLUMN_ORDER.indexOf(column.value);
        const prevStatus = colIndex > 0 ? COLUMN_ORDER[colIndex - 1] : null;
        const nextStatus =
          colIndex < COLUMN_ORDER.length - 1 ? COLUMN_ORDER[colIndex + 1] : null;
        const isDropTarget = activeDropColumn === column.value;

        return (
          <section
            key={column.value}
            data-testid={`kanban-column-${column.value}`}
            aria-label={`${column.label} column`}
            onDragOver={(event) => handleDragOver(event, column.value)}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                setActiveDropColumn((current) =>
                  current === column.value ? null : current
                );
              }
            }}
            onDrop={(event) => handleDrop(event, column.value)}
            className={`flex min-h-[260px] flex-col rounded-lg border p-3 transition-colors ${
              isDropTarget
                ? 'border-blue-500 bg-blue-50/50'
                : 'border-slate-200 bg-slate-100/70'
            }`}
          >
            <div className="mb-3 flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold text-slate-900">{column.label}</h2>
                <span className="font-mono text-xs tabular-nums text-slate-500">
                  {columnTasks.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onQuickAdd(column.value)}
                aria-label={`Add task to ${column.label}`}
                className="rounded-md p-1 text-slate-500 transition-colors hover:bg-white hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {columnTasks.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center rounded-md border border-dashed border-slate-300 bg-white/60 px-4 py-8 text-center">
                <p className="text-xs text-slate-500">
                  No tasks in {column.label.toLowerCase()}.
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Drag a card here or add a task.
                </p>
              </div>
            ) : (
              <ul className="space-y-2.5">
                {columnTasks.map((task) => {
                  const project = projectMap.get(task.projectId);
                  const overdue = isTaskOverdue(task);
                  const completed = task.status === 'completed';
                  const isDragging = draggedTaskId === task.id;

                  return (
                    <li
                      key={task.id}
                      draggable
                      onDragStart={(event) => handleDragStart(event, task.id)}
                      onDragEnd={handleDragEnd}
                      className={`group rounded-md border border-slate-200 bg-white p-3.5 transition-all hover:border-slate-300 ${
                        isDragging ? 'opacity-50' : 'opacity-100'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p
                          className={`text-sm font-medium leading-snug ${
                            completed ? 'text-slate-500 line-through' : 'text-slate-900'
                          }`}
                        >
                          {task.title}
                        </p>
                        <div className="flex shrink-0 items-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => onEdit(task)}
                            aria-label={`Edit task "${task.title}"`}
                            className="rounded p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(task)}
                            aria-label={`Delete task "${task.title}"`}
                            className="rounded p-1 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                        <span className="inline-flex min-w-0 items-center gap-1.5">
                          <span
                            className="h-2 w-2 shrink-0 rounded-sm"
                            style={{ backgroundColor: project?.color ?? '#64748B' }}
                            aria-hidden="true"
                          />
                          <span className="max-w-[140px] truncate">
                            {project?.name ?? 'Unknown project'}
                          </span>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className={PRIORITY_TEXT_CLASS[task.priority]}>
                          {getPriorityLabel(task.priority)}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs">
                        <span
                          className={`tabular-nums ${
                            overdue
                              ? 'font-medium text-red-700'
                              : completed
                              ? 'text-slate-400'
                              : 'text-slate-500'
                          }`}
                        >
                          {formatDueLabel(task.dueDate, completed)}
                        </span>

                        <div className="flex items-center gap-1">
                          {prevStatus && (
                            <button
                              type="button"
                              onClick={() => onMoveStatus(task.id, prevStatus)}
                              aria-label={`Move "${task.title}" to ${getStatusLabel(prevStatus)}`}
                              title={`Move to ${getStatusLabel(prevStatus)}`}
                              className="rounded p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                            >
                              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          )}
                          {nextStatus && (
                            <button
                              type="button"
                              onClick={() => onMoveStatus(task.id, nextStatus)}
                              aria-label={`Move "${task.title}" to ${getStatusLabel(nextStatus)}`}
                              title={`Move to ${getStatusLabel(nextStatus)}`}
                              className="rounded p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                            >
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
