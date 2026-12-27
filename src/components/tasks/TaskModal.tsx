import { useEffect, useState, type FormEvent } from 'react';
import {
  TASK_PRIORITY_OPTIONS,
  TASK_STATUS_OPTIONS,
  type Project,
  type Task,
  type TaskFormValues,
  type TaskPriority,
  type TaskStatus,
} from '../../types';
import { addDaysToDateString } from '../../utils/dates';
import { validateTaskForm } from '../../utils/validation';
import { Modal } from '../ui/Modal';

interface TaskModalProps {
  isOpen: boolean;
  task?: Task | null;
  projects: Project[];
  defaultProjectId?: string;
  defaultStatus?: TaskStatus;
  onClose: () => void;
  onSubmit: (values: TaskFormValues) => void;
}

export function TaskModal({
  isOpen,
  task,
  projects,
  defaultProjectId,
  defaultStatus = 'todo',
  onClose,
  onSubmit,
}: TaskModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [projectId, setProjectId] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [dueDate, setDueDate] = useState('');
  const [errors, setErrors] = useState<Partial<Record<keyof TaskFormValues, string>>>({});

  useEffect(() => {
    if (!isOpen) return;
    setTitle(task?.title ?? '');
    setDescription(task?.description ?? '');
    const initialProject =
      task?.projectId ??
      (defaultProjectId && projects.some((p) => p.id === defaultProjectId)
        ? defaultProjectId
        : projects[0]?.id ?? '');
    setProjectId(initialProject);
    setPriority(task?.priority ?? 'medium');
    setStatus(task?.status ?? defaultStatus);
    setDueDate(task?.dueDate ?? addDaysToDateString(3));
    setErrors({});
  }, [isOpen, task, projects, defaultProjectId, defaultStatus]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values: TaskFormValues = {
      title,
      description,
      projectId,
      priority,
      status,
      dueDate,
    };

    const result = validateTaskForm(
      values,
      projects.map((p) => p.id)
    );

    if (!result.isValid) {
      setErrors(result.errors);
      return;
    }

    onSubmit(values);
    onClose();
  };

  const isEditing = Boolean(task);

  return (
    <Modal
      isOpen={isOpen}
      title={isEditing ? 'Edit task' : 'New task'}
      description={
        isEditing
          ? 'Adjust task details, status, or due date.'
          : 'Add a clear, actionable task to one of your projects.'
      }
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="task-title" className="block text-sm font-medium text-slate-700">
            Task title <span className="text-red-600">*</span>
          </label>
          <input
            id="task-title"
            type="text"
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
              if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
            }}
            placeholder="e.g., Prepare release notes"
            maxLength={100}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? 'task-title-error' : undefined}
            className="mt-1.5 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          />
          {errors.title && (
            <p id="task-title-error" className="mt-1 text-xs text-red-600">
              {errors.title}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="task-description"
            className="block text-sm font-medium text-slate-700"
          >
            Description
          </label>
          <textarea
            id="task-description"
            rows={3}
            value={description}
            onChange={(event) => {
              setDescription(event.target.value);
              if (errors.description) {
                setErrors((prev) => ({ ...prev, description: undefined }));
              }
            }}
            placeholder="Add context, links, or acceptance notes."
            maxLength={500}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={errors.description ? 'task-description-error' : undefined}
            className="mt-1.5 block w-full resize-none rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          />
          <div className="mt-1 flex items-center justify-between text-xs text-slate-400">
            <span>
              {errors.description ? (
                <span id="task-description-error" className="text-red-600">
                  {errors.description}
                </span>
              ) : (
                'Optional'
              )}
            </span>
            <span className="tabular-nums">{description.length}/500</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="task-project"
              className="block text-sm font-medium text-slate-700"
            >
              Project <span className="text-red-600">*</span>
            </label>
            <select
              id="task-project"
              value={projectId}
              onChange={(event) => {
                setProjectId(event.target.value);
                if (errors.projectId) {
                  setErrors((prev) => ({ ...prev, projectId: undefined }));
                }
              }}
              aria-invalid={Boolean(errors.projectId)}
              className="mt-1.5 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              {projects.length === 0 && <option value="">No projects available</option>}
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
            {errors.projectId && (
              <p className="mt-1 text-xs text-red-600">{errors.projectId}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="task-due-date"
              className="block text-sm font-medium text-slate-700"
            >
              Due date <span className="text-red-600">*</span>
            </label>
            <input
              id="task-due-date"
              type="date"
              value={dueDate}
              onChange={(event) => {
                setDueDate(event.target.value);
                if (errors.dueDate) {
                  setErrors((prev) => ({ ...prev, dueDate: undefined }));
                }
              }}
              aria-invalid={Boolean(errors.dueDate)}
              aria-describedby={errors.dueDate ? 'task-due-date-error' : undefined}
              className="mt-1.5 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
            {errors.dueDate && (
              <p id="task-due-date-error" className="mt-1 text-xs text-red-600">
                {errors.dueDate}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="task-priority"
              className="block text-sm font-medium text-slate-700"
            >
              Priority
            </label>
            <select
              id="task-priority"
              value={priority}
              onChange={(event) => setPriority(event.target.value as TaskPriority)}
              className="mt-1.5 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              {TASK_PRIORITY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="task-status"
              className="block text-sm font-medium text-slate-700"
            >
              Status
            </label>
            <select
              id="task-status"
              value={status}
              onChange={(event) => setStatus(event.target.value as TaskStatus)}
              className="mt-1.5 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              {TASK_STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="whitespace-nowrap rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={projects.length === 0}
            className="whitespace-nowrap rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isEditing ? 'Save changes' : 'Create task'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
