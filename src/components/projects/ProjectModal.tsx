import { useEffect, useState, type FormEvent } from 'react';
import { Check } from 'lucide-react';
import { PROJECT_COLORS, type Project, type ProjectFormValues } from '../../types';
import { validateProjectForm } from '../../utils/validation';
import { Modal } from '../ui/Modal';

interface ProjectModalProps {
  isOpen: boolean;
  project?: Project | null;
  onClose: () => void;
  onSubmit: (values: ProjectFormValues) => void;
}

const DEFAULT_COLOR = PROJECT_COLORS[0].value;

export function ProjectModal({ isOpen, project, onClose, onSubmit }: ProjectModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(DEFAULT_COLOR);
  const [errors, setErrors] = useState<Partial<Record<keyof ProjectFormValues, string>>>({});

  useEffect(() => {
    if (!isOpen) return;
    setName(project?.name ?? '');
    setDescription(project?.description ?? '');
    setColor(project?.color ?? DEFAULT_COLOR);
    setErrors({});
  }, [isOpen, project]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values: ProjectFormValues = { name, description, color };
    const result = validateProjectForm(values);

    if (!result.isValid) {
      setErrors(result.errors);
      return;
    }

    onSubmit(values);
    onClose();
  };

  const isEditing = Boolean(project);

  return (
    <Modal
      isOpen={isOpen}
      title={isEditing ? 'Edit project' : 'New project'}
      description={
        isEditing
          ? 'Update your project details and visual color marker.'
          : 'Organize related tasks under a focused project.'
      }
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="project-name" className="block text-sm font-medium text-slate-700">
            Project name <span className="text-red-600">*</span>
          </label>
          <input
            id="project-name"
            type="text"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
            }}
            placeholder="e.g., Customer Portal Redesign"
            maxLength={60}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'project-name-error' : undefined}
            className="mt-1.5 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          />
          {errors.name && (
            <p id="project-name-error" className="mt-1 text-xs text-red-600">
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="project-description"
            className="block text-sm font-medium text-slate-700"
          >
            Description
          </label>
          <textarea
            id="project-description"
            rows={3}
            value={description}
            onChange={(event) => {
              setDescription(event.target.value);
              if (errors.description) {
                setErrors((prev) => ({ ...prev, description: undefined }));
              }
            }}
            placeholder="Briefly describe the goal or scope of this project."
            maxLength={240}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={errors.description ? 'project-description-error' : undefined}
            className="mt-1.5 block w-full resize-none rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          />
          <div className="mt-1 flex items-center justify-between text-xs text-slate-400">
            <span>
              {errors.description ? (
                <span id="project-description-error" className="text-red-600">
                  {errors.description}
                </span>
              ) : (
                'Optional'
              )}
            </span>
            <span className="tabular-nums">{description.length}/240</span>
          </div>
        </div>

        <fieldset>
          <legend className="block text-sm font-medium text-slate-700">Color</legend>
          <div className="mt-2 flex flex-wrap gap-2.5">
            {PROJECT_COLORS.map((swatch) => {
              const isSelected = color.toLowerCase() === swatch.value.toLowerCase();
              return (
                <button
                  key={swatch.value}
                  type="button"
                  onClick={() => {
                    setColor(swatch.value);
                    if (errors.color) setErrors((prev) => ({ ...prev, color: undefined }));
                  }}
                  aria-label={`Select ${swatch.name} color`}
                  aria-pressed={isSelected}
                  className={`flex h-8 w-8 items-center justify-center rounded-md transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                    isSelected ? 'ring-2 ring-slate-900 ring-offset-2' : 'hover:scale-105'
                  }`}
                  style={{ backgroundColor: swatch.value }}
                >
                  {isSelected && <Check className="h-4 w-4 text-white" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
          {errors.color && <p className="mt-1 text-xs text-red-600">{errors.color}</p>}
        </fieldset>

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
            className="whitespace-nowrap rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            {isEditing ? 'Save changes' : 'Create project'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
