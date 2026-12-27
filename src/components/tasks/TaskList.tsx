import { Pencil, Trash2 } from 'lucide-react';
import {
  TASK_STATUS_OPTIONS,
  type Project,
  type Task,
  type TaskPriority,
  type TaskStatus,
} from '../../types';
import { formatDueLabel } from '../../utils/dates';
import { getPriorityLabel, isTaskOverdue } from '../../utils/stats';

interface TaskListProps {
  tasks: Task[];
  projectMap: Map<string, Project>;
  onMoveStatus: (taskId: string, nextStatus: TaskStatus) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

const PRIORITY_TEXT_CLASS: Record<TaskPriority, string> = {
  high: 'text-red-700 font-medium',
  medium: 'text-amber-700 font-medium',
  low: 'text-slate-600',
};

export function TaskList({
  tasks,
  projectMap,
  onMoveStatus,
  onEdit,
  onDelete,
}: TaskListProps) {
  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[740px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
              <th scope="col" className="px-4 py-3 font-medium">
                Task
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Project
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Priority
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Status
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Due date
              </th>
              <th scope="col" className="px-4 py-3 text-right font-medium">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {tasks.map((task) => {
              const project = projectMap.get(task.projectId);
              const overdue = isTaskOverdue(task);
              const completed = task.status === 'completed';

              return (
                <tr
                  key={task.id}
                  className="transition-colors hover:bg-slate-50/70"
                >
                  <td className="max-w-sm px-4 py-3">
                    <div className="min-w-0">
                      <p
                        className={`truncate font-medium ${
                          completed ? 'text-slate-500 line-through' : 'text-slate-900'
                        }`}
                      >
                        {task.title}
                      </p>
                      {task.description && (
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          {task.description}
                        </p>
                      )}
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                    <span className="inline-flex items-center gap-2">
                      <span
                        className="h-2 w-2 shrink-0 rounded-sm"
                        style={{ backgroundColor: project?.color ?? '#64748B' }}
                        aria-hidden="true"
                      />
                      <span className="max-w-[160px] truncate text-xs">
                        {project?.name ?? 'Unknown project'}
                      </span>
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3 text-xs">
                    <span className={PRIORITY_TEXT_CLASS[task.priority]}>
                      {getPriorityLabel(task.priority)}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3">
                    <label htmlFor={`status-${task.id}`} className="sr-only">
                      Status for {task.title}
                    </label>
                    <select
                      id={`status-${task.id}`}
                      value={task.status}
                      onChange={(event) =>
                        onMoveStatus(task.id, event.target.value as TaskStatus)
                      }
                      className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                    >
                      {TASK_STATUS_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3 text-xs tabular-nums">
                    <span
                      className={
                        overdue
                          ? 'font-medium text-red-700'
                          : completed
                          ? 'text-slate-400'
                          : 'text-slate-600'
                      }
                    >
                      {formatDueLabel(task.dueDate, completed)}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <div className="inline-flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit(task)}
                        aria-label={`Edit task "${task.title}"`}
                        className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(task)}
                        aria-label={`Delete task "${task.title}"`}
                        className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
