import { useCallback, useState } from 'react';
import type {
  NavView,
  Project,
  ProjectFormValues,
  ProjectProgress,
  Task,
  TaskFilterState,
  TaskFormValues,
  TaskStatus,
  TaskViewMode,
} from './types';
import { getStatusLabel } from './utils/stats';
import { useWorkspace } from './hooks/useWorkspace';
import { useToasts } from './hooks/useToasts';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { ProjectModal } from './components/projects/ProjectModal';
import { TaskModal } from './components/tasks/TaskModal';
import { ConfirmDialog } from './components/ui/ConfirmDialog';
import { ToastContainer } from './components/ui/ToastContainer';
import { DashboardPage } from './pages/DashboardPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { TasksPage } from './pages/TasksPage';

const DEFAULT_FILTERS: TaskFilterState = {
  search: '',
  projectId: 'all',
  status: 'all',
  priority: 'all',
};

type PendingConfirmation =
  | { kind: 'delete-project'; project: Project; taskCount: number }
  | { kind: 'delete-task'; task: Task }
  | { kind: 'restore-sample' }
  | null;

export default function App() {
  const { toasts, showToast, dismissToast } = useToasts();

  const handleStorageError = useCallback(
    (message: string) => {
      showToast(message, 'error');
    },
    [showToast]
  );

  const {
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
  } = useWorkspace({ onStorageError: handleStorageError });

  const [activeView, setActiveView] = useState<NavView>('dashboard');
  const [taskViewMode, setTaskViewMode] = useState<TaskViewMode>('list');
  const [filters, setFilters] = useState<TaskFilterState>(DEFAULT_FILTERS);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [defaultTaskStatus, setDefaultTaskStatus] = useState<TaskStatus>('todo');

  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirmation>(null);

  const openNewProjectModal = useCallback(() => {
    setEditingProject(null);
    setIsProjectModalOpen(true);
  }, []);

  const openEditProjectModal = useCallback((project: Project) => {
    setEditingProject(project);
    setIsProjectModalOpen(true);
  }, []);

  const openNewTaskModal = useCallback(
    (status: TaskStatus = 'todo') => {
      if (projects.length === 0) {
        showToast('Create a project before adding tasks.', 'info');
        openNewProjectModal();
        return;
      }
      setEditingTask(null);
      setDefaultTaskStatus(status);
      setIsTaskModalOpen(true);
    },
    [projects.length, showToast, openNewProjectModal]
  );

  const openEditTaskModal = useCallback((task: Task) => {
    setEditingTask(task);
    setDefaultTaskStatus(task.status);
    setIsTaskModalOpen(true);
  }, []);

  const handleProjectSubmit = useCallback(
    (values: ProjectFormValues) => {
      if (editingProject) {
        updateProject(editingProject.id, values);
        showToast(`Updated project "${values.name.trim()}".`);
      } else {
        createProject(values);
        showToast(`Created project "${values.name.trim()}".`);
      }
    },
    [editingProject, updateProject, createProject, showToast]
  );

  const handleTaskSubmit = useCallback(
    (values: TaskFormValues) => {
      if (editingTask) {
        updateTask(editingTask.id, values);
        showToast(`Updated task "${values.title.trim()}".`);
      } else {
        createTask(values);
        showToast(`Created task "${values.title.trim()}".`);
      }
    },
    [editingTask, updateTask, createTask, showToast]
  );

  const handleMoveStatus = useCallback(
    (taskId: string, nextStatus: TaskStatus) => {
      const target = tasks.find((task) => task.id === taskId);
      if (!target || target.status === nextStatus) return;
      moveTaskStatus(taskId, nextStatus);
      showToast(`Moved "${target.title}" to ${getStatusLabel(nextStatus)}.`, 'info');
    },
    [tasks, moveTaskStatus, showToast]
  );

  const handleRequestDeleteProject = useCallback((progress: ProjectProgress) => {
    setPendingConfirm({
      kind: 'delete-project',
      project: progress.project,
      taskCount: progress.totalTasks,
    });
  }, []);

  const handleRequestDeleteTask = useCallback((task: Task) => {
    setPendingConfirm({
      kind: 'delete-task',
      task,
    });
  }, []);

  const handleConfirmAction = useCallback(() => {
    if (!pendingConfirm) return;

    if (pendingConfirm.kind === 'delete-project') {
      const { project, taskCount } = pendingConfirm;
      deleteProject(project.id);
      if (filters.projectId === project.id) {
        setFilters((prev) => ({ ...prev, projectId: 'all' }));
      }
      showToast(
        taskCount > 0
          ? `Deleted "${project.name}" and ${taskCount} associated ${
              taskCount === 1 ? 'task' : 'tasks'
            }.`
          : `Deleted project "${project.name}".`
      );
    } else if (pendingConfirm.kind === 'delete-task') {
      deleteTask(pendingConfirm.task.id);
      showToast(`Deleted task "${pendingConfirm.task.title}".`);
    } else if (pendingConfirm.kind === 'restore-sample') {
      restoreSampleData();
      setFilters(DEFAULT_FILTERS);
      showToast('Restored sample projects and tasks.');
    }

    setPendingConfirm(null);
  }, [pendingConfirm, deleteProject, deleteTask, restoreSampleData, filters.projectId, showToast]);

  const handleNavigateTasks = useCallback((projectId?: string) => {
    setFilters({
      ...DEFAULT_FILTERS,
      projectId: projectId && projectId !== 'all' ? projectId : 'all',
    });
    setActiveView('tasks');
  }, []);

  const handleResetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  const headerPrimaryLabel = activeView === 'projects' ? 'New project' : 'New task';
  const handleHeaderPrimaryAction = () => {
    if (activeView === 'projects') {
      openNewProjectModal();
    } else {
      openNewTaskModal('todo');
    }
  };

  const confirmDialogConfig = (() => {
    if (!pendingConfirm) return null;
    if (pendingConfirm.kind === 'delete-project') {
      return {
        title: 'Delete project?',
        description:
          pendingConfirm.taskCount > 0
            ? `Deleting "${pendingConfirm.project.name}" will permanently remove it along with its ${pendingConfirm.taskCount} associated ${
                pendingConfirm.taskCount === 1 ? 'task' : 'tasks'
              }. This action cannot be undone.`
            : `Are you sure you want to delete "${pendingConfirm.project.name}"? This action cannot be undone.`,
        confirmLabel: 'Delete project',
        variant: 'danger' as const,
      };
    }
    if (pendingConfirm.kind === 'delete-task') {
      return {
        title: 'Delete task?',
        description: `Are you sure you want to delete "${pendingConfirm.task.title}"? This action cannot be undone.`,
        confirmLabel: 'Delete task',
        variant: 'danger' as const,
      };
    }
    return {
      title: 'Restore sample data?',
      description:
        'This will replace your current projects and tasks with the default ProjectFlow sample workspace. Any custom changes will be overwritten.',
      confirmLabel: 'Restore data',
      variant: 'primary' as const,
    };
  })();

  const openTaskCount = metrics.todoTasks + metrics.inProgressTasks;

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        onRequestRestore={() => setPendingConfirm({ kind: 'restore-sample' })}
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
        projectCount={metrics.totalProjects}
        openTaskCount={openTaskCount}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          activeView={activeView}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          primaryActionLabel={headerPrimaryLabel}
          onPrimaryAction={handleHeaderPrimaryAction}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {activeView === 'dashboard' && (
            <DashboardPage
              metrics={metrics}
              projectProgress={projectProgress}
              recentTasks={recentTasks}
              projectMap={projectMap}
              onNavigateProjects={() => setActiveView('projects')}
              onNavigateTasks={handleNavigateTasks}
              onCreateProject={openNewProjectModal}
              onCreateTask={() => openNewTaskModal('todo')}
              onEditTask={openEditTaskModal}
            />
          )}

          {activeView === 'projects' && (
            <ProjectsPage
              projectProgress={projectProgress}
              onCreateProject={openNewProjectModal}
              onEditProject={openEditProjectModal}
              onDeleteProject={handleRequestDeleteProject}
              onViewProjectTasks={handleNavigateTasks}
            />
          )}

          {activeView === 'tasks' && (
            <TasksPage
              tasks={tasks}
              projects={projects}
              projectMap={projectMap}
              filters={filters}
              viewMode={taskViewMode}
              onChangeFilters={setFilters}
              onResetFilters={handleResetFilters}
              onChangeViewMode={setTaskViewMode}
              onCreateProject={openNewProjectModal}
              onCreateTask={openNewTaskModal}
              onEditTask={openEditTaskModal}
              onDeleteTask={handleRequestDeleteTask}
              onMoveStatus={handleMoveStatus}
            />
          )}
        </main>
      </div>

      <ProjectModal
        isOpen={isProjectModalOpen}
        project={editingProject}
        onClose={() => setIsProjectModalOpen(false)}
        onSubmit={handleProjectSubmit}
      />

      <TaskModal
        isOpen={isTaskModalOpen}
        task={editingTask}
        projects={projects}
        defaultProjectId={filters.projectId !== 'all' ? filters.projectId : undefined}
        defaultStatus={defaultTaskStatus}
        onClose={() => setIsTaskModalOpen(false)}
        onSubmit={handleTaskSubmit}
      />

      {confirmDialogConfig && (
        <ConfirmDialog
          isOpen={Boolean(pendingConfirm)}
          title={confirmDialogConfig.title}
          description={confirmDialogConfig.description}
          confirmLabel={confirmDialogConfig.confirmLabel}
          variant={confirmDialogConfig.variant}
          onConfirm={handleConfirmAction}
          onCancel={() => setPendingConfirm(null)}
        />
      )}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
