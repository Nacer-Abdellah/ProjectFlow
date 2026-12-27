import type { ProjectFormValues, TaskFormValues, ValidationErrors } from '../types';
import { isValidDateString } from './dates';

const HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;

export function validateProjectForm(
  values: ProjectFormValues
): ValidationErrors<keyof ProjectFormValues> {
  const errors: Partial<Record<keyof ProjectFormValues, string>> = {};
  const trimmedName = values.name.trim();
  const trimmedDescription = values.description.trim();

  if (!trimmedName) {
    errors.name = 'Project name is required.';
  } else if (trimmedName.length < 2) {
    errors.name = 'Project name must be at least 2 characters.';
  } else if (trimmedName.length > 60) {
    errors.name = 'Project name must be 60 characters or fewer.';
  }

  if (trimmedDescription.length > 240) {
    errors.description = 'Description must be 240 characters or fewer.';
  }

  if (!HEX_COLOR_PATTERN.test(values.color.trim())) {
    errors.color = 'Please choose a valid hex color.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateTaskForm(
  values: TaskFormValues,
  validProjectIds: string[]
): ValidationErrors<keyof TaskFormValues> {
  const errors: Partial<Record<keyof TaskFormValues, string>> = {};
  const trimmedTitle = values.title.trim();
  const trimmedDescription = values.description.trim();

  if (!trimmedTitle) {
    errors.title = 'Task title is required.';
  } else if (trimmedTitle.length < 2) {
    errors.title = 'Task title must be at least 2 characters.';
  } else if (trimmedTitle.length > 100) {
    errors.title = 'Task title must be 100 characters or fewer.';
  }

  if (trimmedDescription.length > 500) {
    errors.description = 'Description must be 500 characters or fewer.';
  }

  if (!values.projectId || !validProjectIds.includes(values.projectId)) {
    errors.projectId = 'Please select a valid project.';
  }

  if (!values.dueDate.trim()) {
    errors.dueDate = 'Due date is required.';
  } else if (!isValidDateString(values.dueDate)) {
    errors.dueDate = 'Enter a valid calendar date (YYYY-MM-DD).';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
