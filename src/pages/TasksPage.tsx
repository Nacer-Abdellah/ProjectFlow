import { useMemo } from 'react';
import { CheckSquare, FolderKanban } from 'lucide-react';
import type {
  Project,
  Task,
  TaskFilterState,
  TaskStatus,
  TaskViewMode,
} from '../types';
import { filterTasks, sortTasksForList } from '../utils/stats';
import { TaskFilters } from '../components/tasks/TaskFilters';
import { TaskList } from '../components/tasks/TaskList';
import { KanbanBoard } from '../components/tasks/KanbanBoard';
import { EmptyState } from '../components/ui/EmptyState';

interface TasksPageProps {
  tasks: Task[];
  projects: Project[];
  projectMap: Map<string, Project>;
  filters: TaskFilterState;
  viewMode: TaskViewMode;
  onChangeFilters: (next: TaskFilterState) => void;
  onResetFilters: () => void;
  onChangeViewMode: (mode: TaskViewMode) => void;
  onCreateProject: () => void;
  onCreateTask: (defaultStatus?: TaskStatus) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
  onMoveStatus: (taskId: string, nextStatus: TaskStatus) => void;
}

export function TasksPage({
  tasks,
  projects,
  projectMap,
  filters,
  viewMode,
  onChangeFilters,
  onResetFilters,
  onChangeViewMode,
  onCreateProject,
  onCreateTask,
  onEditTask,
  onDeleteTask,
  onMoveStatus,
}: TasksPageProps) {
  const filteredTasks = useMemo(
    () => sortTasksForList(filterTasks(tasks, filters)),
    [tasks, filters]
  );

  if (projects.length === 0) {
    return (
      <EmptyState
        icon={<FolderKanban className="h-5 w-5" aria-hidden="true" />}
        title="Create a project first"
        description="Every task belongs to a project. Add a project to start creating tasks and organizing them on the Kanban board."
        actionLabel="New project"
        onAction={onCreateProject}
      />
    );
  }

  return (
    <div className="space-y-5">
      <TaskFilters
        filters={filters}
        projects={projects}
        viewMode={viewMode}
        totalCount={tasks.length}
        filteredCount={filteredTasks.length}
        onChangeFilters={onChangeFilters}
        onResetFilters={onResetFilters}
        onChangeViewMode={onChangeViewMode}
      />

      {tasks.length === 0 ? (
        <EmptyState
          icon={<CheckSquare className="h-5 w-5" aria-hidden="true" />}
          title="No tasks yet"
          description="Add your first task with a priority, status, and due date to see it here and on the Kanban board."
          actionLabel="Create your first task"
          onAction={() => onCreateTask('todo')}
        />
      ) : filteredTasks.length === 0 ? (
        <EmptyState
          icon={<CheckSquare className="h-5 w-5" aria-hidden="true" />}
          title="No matching tasks"
          description="No tasks match your current search or filter settings. Try clearing your filters to view all tasks."
          actionLabel="Clear filters"
          onAction={onResetFilters}
          secondaryLabel="New task"
          onSecondaryAction={() => onCreateTask('todo')}
        />
      ) : viewMode === 'list' ? (
        <TaskList
          tasks={filteredTasks}
          projectMap={projectMap}
          onMoveStatus={onMoveStatus}
          onEdit={onEditTask}
          onDelete={onDeleteTask}
        />
      ) : (
        <KanbanBoard
          tasks={filteredTasks}
          projectMap={projectMap}
          onMoveStatus={onMoveStatus}
          onEdit={onEditTask}
          onDelete={onDeleteTask}
          onQuickAdd={(status) => onCreateTask(status)}
        />
      )}
    </div>
  );
}
