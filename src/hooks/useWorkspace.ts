import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Project, ProjectFormValues, Task, TaskFormValues, TaskStatus } from '../types';
import { WORKSPACE_SCHEMA_VERSION } from '../data/seedData';
import { getTodayDateString } from '../utils/dates';
import {
  computeDashboardMetrics,
  computeProjectProgress,
  sortTasksByUpdated,
} from '../utils/stats';
import {
  generateId,
  loadWorkspaceState,
  resetWorkspaceToSeed,
  saveWorkspaceData,
} from '../utils/storage';

interface UseWorkspaceOptions {
  onStorageError?: (message: string) => void;
}

export function useWorkspace(options: UseWorkspaceOptions = {}) {
  const [initialState] = useState(() => loadWorkspaceState());
  const [projects, setProjects] = useState<Project[]>(initialState.data.projects);
  const [tasks, setTasks] = useState<Task[]>(initialState.data.tasks);
  const isFirstRender = useRef(true);
  const shouldSkipCorruptedOverwrite = useRef(initialState.corrupted);
  const onStorageErrorRef = useRef(options.onStorageError);
  const notifiedSaveErrorRef = useRef(false);

  useEffect(() => {
    onStorageErrorRef.current = options.onStorageError;
  }, [options.onStorageError]);

  useEffect(() => {
    if (initialState.corrupted) {
      onStorageErrorRef.current?.(
        'Saved browser data could not be read. Showing sample data temporarily without overwriting your stored entry.'
      );
    }
  }, [initialState.corrupted]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (shouldSkipCorruptedOverwrite.current) {
      return;
    }

    const saved = saveWorkspaceData({
      version: WORKSPACE_SCHEMA_VERSION,
      projects,
      tasks,
    });
    if (!saved && !notifiedSaveErrorRef.current) {
      notifiedSaveErrorRef.current = true;
      onStorageErrorRef.current?.(
        'Changes could not be saved to browser storage. Check storage space or privacy settings.'
      );
    } else if (saved) {
      notifiedSaveErrorRef.current = false;
    }
  }, [projects, tasks]);

  const projectMap = useMemo(() => {
    const map = new Map<string, Project>();
    for (const project of projects) {
      map.set(project.id, project);
    }
    return map;
  }, [projects]);

  const metrics = useMemo(
    () => computeDashboardMetrics(projects, tasks),
    [projects, tasks]
  );

  const projectProgress = useMemo(
    () => computeProjectProgress(projects, tasks),
    [projects, tasks]
  );

  const recentTasks = useMemo(() => sortTasksByUpdated(tasks, 6), [tasks]);

  const createProject = useCallback((values: ProjectFormValues): Project => {
    shouldSkipCorruptedOverwrite.current = false;
    const newProject: Project = {
      id: generateId('proj'),
      name: values.name.trim(),
      description: values.description.trim(),
      color: values.color.trim(),
      createdAt: getTodayDateString(),
    };
    setProjects((prev) => [newProject, ...prev]);
    return newProject;
  }, []);

  const updateProject = useCallback((projectId: string, values: ProjectFormValues) => {
    shouldSkipCorruptedOverwrite.current = false;
    setProjects((prev) =>
      prev.map((project) =>
        project.id === projectId
          ? {
              ...project,
              name: values.name.trim(),
              description: values.description.trim(),
              color: values.color.trim(),
            }
          : project
      )
    );
  }, []);

  const deleteProject = useCallback((projectId: string) => {
    shouldSkipCorruptedOverwrite.current = false;
    setProjects((prev) => prev.filter((project) => project.id !== projectId));
    setTasks((prev) => prev.filter((task) => task.projectId !== projectId));
  }, []);

  const createTask = useCallback((values: TaskFormValues): Task => {
    shouldSkipCorruptedOverwrite.current = false;
    const nowIso = new Date().toISOString();
    const newTask: Task = {
      id: generateId('task'),
      title: values.title.trim(),
      description: values.description.trim(),
      projectId: values.projectId,
      priority: values.priority,
      status: values.status,
      dueDate: values.dueDate.trim(),
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    setTasks((prev) => [newTask, ...prev]);
    return newTask;
  }, []);

  const updateTask = useCallback((taskId: string, values: TaskFormValues) => {
    shouldSkipCorruptedOverwrite.current = false;
    const nowIso = new Date().toISOString();
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId
          ? {
              ...task,
              title: values.title.trim(),
              description: values.description.trim(),
              projectId: values.projectId,
              priority: values.priority,
              status: values.status,
              dueDate: values.dueDate.trim(),
              updatedAt: nowIso,
            }
          : task
      )
    );
  }, []);

  const moveTaskStatus = useCallback((taskId: string, nextStatus: TaskStatus) => {
    shouldSkipCorruptedOverwrite.current = false;
    const nowIso = new Date().toISOString();
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId && task.status !== nextStatus
          ? { ...task, status: nextStatus, updatedAt: nowIso }
          : task
      )
    );
  }, []);

  const deleteTask = useCallback((taskId: string) => {
    shouldSkipCorruptedOverwrite.current = false;
    setTasks((prev) => prev.filter((task) => task.id !== taskId));
  }, []);

  const restoreSampleData = useCallback(() => {
    shouldSkipCorruptedOverwrite.current = false;
    const seeded = resetWorkspaceToSeed();
    setProjects(seeded.projects);
    setTasks(seeded.tasks);
  }, []);

  return {
    projects,
    tasks,
    projectMap,
    metrics,
    projectProgress,
    recentTasks,
    createProject,
    updateProject,
    deleteProject,
    createTask,
    updateTask,
    moveTaskStatus,
    deleteTask,
    restoreSampleData,
  };
}
