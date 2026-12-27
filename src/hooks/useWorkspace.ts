import { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  Project,
  ProjectFormValues,
  Task,
  TaskFormValues,
  TaskStatus,
  WorkspaceData,
} from '../types';
import { getTodayDateString } from '../utils/dates';
import { computeDashboardMetrics, computeProjectProgress, sortTasksByUpdated } from '../utils/stats';
import {
  generateId,
  loadWorkspaceData,
  resetWorkspaceToSeed,
  saveWorkspaceData,
} from '../utils/storage';

export function useWorkspace() {
  const [workspace, setWorkspace] = useState<WorkspaceData>(() => loadWorkspaceData());

  useEffect(() => {
    saveWorkspaceData(workspace);
  }, [workspace]);

  const projectMap = useMemo(() => {
    const map = new Map<string, Project>();
    for (const project of workspace.projects) {
      map.set(project.id, project);
    }
    return map;
  }, [workspace.projects]);

  const metrics = useMemo(
    () => computeDashboardMetrics(workspace.projects, workspace.tasks),
    [workspace.projects, workspace.tasks]
  );

  const projectProgress = useMemo(
    () => computeProjectProgress(workspace.projects, workspace.tasks),
    [workspace.projects, workspace.tasks]
  );

  const recentTasks = useMemo(
    () => sortTasksByUpdated(workspace.tasks, 6),
    [workspace.tasks]
  );

  const createProject = useCallback((values: ProjectFormValues): Project => {
    const newProject: Project = {
      id: generateId('proj'),
      name: values.name.trim(),
      description: values.description.trim(),
      color: values.color.trim(),
      createdAt: getTodayDateString(),
    };

    setWorkspace((prev) => ({
      ...prev,
      projects: [newProject, ...prev.projects],
    }));

    return newProject;
  }, []);

  const updateProject = useCallback((projectId: string, values: ProjectFormValues) => {
    setWorkspace((prev) => ({
      ...prev,
      projects: prev.projects.map((project) =>
        project.id === projectId
          ? {
              ...project,
              name: values.name.trim(),
              description: values.description.trim(),
              color: values.color.trim(),
            }
          : project
      ),
    }));
  }, []);

  const deleteProject = useCallback((projectId: string): number => {
    let removedTasksCount = 0;
    setWorkspace((prev) => {
      removedTasksCount = prev.tasks.filter((task) => task.projectId === projectId).length;
      return {
        ...prev,
        projects: prev.projects.filter((project) => project.id !== projectId),
        tasks: prev.tasks.filter((task) => task.projectId !== projectId),
      };
    });
    return removedTasksCount;
  }, []);

  const createTask = useCallback((values: TaskFormValues): Task => {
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

    setWorkspace((prev) => ({
      ...prev,
      tasks: [newTask, ...prev.tasks],
    }));

    return newTask;
  }, []);

  const updateTask = useCallback((taskId: string, values: TaskFormValues) => {
    const nowIso = new Date().toISOString();
    setWorkspace((prev) => ({
      ...prev,
      tasks: prev.tasks.map((task) =>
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
      ),
    }));
  }, []);

  const moveTaskStatus = useCallback((taskId: string, nextStatus: TaskStatus) => {
    const nowIso = new Date().toISOString();
    setWorkspace((prev) => ({
      ...prev,
      tasks: prev.tasks.map((task) =>
        task.id === taskId && task.status !== nextStatus
          ? {
              ...task,
              status: nextStatus,
              updatedAt: nowIso,
            }
          : task
      ),
    }));
  }, []);

  const deleteTask = useCallback((taskId: string) => {
    setWorkspace((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((task) => task.id !== taskId),
    }));
  }, []);

  const restoreSampleData = useCallback(() => {
    const seeded = resetWorkspaceToSeed();
    setWorkspace(seeded);
  }, []);

  return {
    projects: workspace.projects,
    tasks: workspace.tasks,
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
