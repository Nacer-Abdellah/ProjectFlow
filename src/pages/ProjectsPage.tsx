import { FolderKanban } from 'lucide-react';
import type { Project, ProjectProgress } from '../types';
import { ProjectCard } from '../components/projects/ProjectCard';
import { EmptyState } from '../components/ui/EmptyState';

interface ProjectsPageProps {
  projectProgress: ProjectProgress[];
  onCreateProject: () => void;
  onEditProject: (project: Project) => void;
  onDeleteProject: (progress: ProjectProgress) => void;
  onViewProjectTasks: (projectId: string) => void;
}

export function ProjectsPage({
  projectProgress,
  onCreateProject,
  onEditProject,
  onDeleteProject,
  onViewProjectTasks,
}: ProjectsPageProps) {
  if (projectProgress.length === 0) {
    return (
      <EmptyState
        icon={<FolderKanban className="h-5 w-5" aria-hidden="true" />}
        title="No projects yet"
        description="Group your tasks into focused projects to track completion progress and keep deadlines visible."
        actionLabel="Create your first project"
        onAction={onCreateProject}
      />
    );
  }

  return (
    <div className="space-y-5">
      <p className="text-sm text-slate-600 tabular-nums">
        {projectProgress.length}{' '}
        {projectProgress.length === 1 ? 'project' : 'projects'} in your workspace
      </p>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {projectProgress.map((item) => (
          <ProjectCard
            key={item.project.id}
            progress={item}
            onEdit={() => onEditProject(item.project)}
            onDelete={() => onDeleteProject(item)}
            onViewTasks={() => onViewProjectTasks(item.project.id)}
          />
        ))}
      </div>
    </div>
  );
}
