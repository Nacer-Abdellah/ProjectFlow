import test from 'node:test';
import assert from 'node:assert/strict';
import type { Project, Task } from '../types';
import {
  computeDashboardMetrics,
  computeProjectProgress,
  filterTasks,
  groupTasksByStatus,
  sortTasksByUpdated,
  sortTasksForList,
} from './stats';

const sampleProjects: Project[] = [
  { id: 'p1', name: 'Core App', description: '', color: '#2563EB', createdAt: '2026-12-01' },
  { id: 'p2', name: 'Docs', description: '', color: '#059669', createdAt: '2026-12-05' },
];

const sampleTasks: Task[] = [
  {
    id: 't1',
    title: 'Design API contract',
    description: '',
    projectId: 'p1',
    priority: 'high',
    status: 'completed',
    dueDate: '2026-12-20', // past due, but completed -> NOT overdue
    createdAt: '2026-12-01T08:00:00.000Z',
    updatedAt: '2026-12-20T09:00:00.000Z',
  },
  {
    id: 't2',
    title: 'Fix login redirect bug',
    description: '',
    projectId: 'p1',
    priority: 'high',
    status: 'todo',
    dueDate: '2026-12-25', // past due and open -> overdue
    createdAt: '2026-12-02T08:00:00.000Z',
    updatedAt: '2026-12-26T15:00:00.000Z',
  },
  {
    id: 't3',
    title: 'Write setup guide',
    description: '',
    projectId: 'p2',
    priority: 'medium',
    status: 'in_progress',
    dueDate: '2026-12-30',
    createdAt: '2026-12-03T08:00:00.000Z',
    updatedAt: '2026-12-27T11:00:00.000Z',
  },
  {
    id: 't4',
    title: 'Proofread README',
    description: '',
    projectId: 'p2',
    priority: 'low',
    status: 'completed',
    dueDate: '2026-12-29',
    createdAt: '2026-12-04T08:00:00.000Z',
    updatedAt: '2026-12-27T12:00:00.000Z',
  },
];

test('computeDashboardMetrics counts totals and excludes completed tasks from overdue', () => {
  const metrics = computeDashboardMetrics(sampleProjects, sampleTasks, '2026-12-27');
  assert.equal(metrics.totalProjects, 2);
  assert.equal(metrics.totalTasks, 4);
  assert.equal(metrics.completedTasks, 2);
  assert.equal(metrics.inProgressTasks, 1);
  assert.equal(metrics.todoTasks, 1);
  assert.equal(metrics.overdueTasks, 1);
  assert.equal(metrics.completionRate, 50);
});

test('computeProjectProgress calculates completion percentage per project', () => {
  const progress = computeProjectProgress(sampleProjects, sampleTasks, '2026-12-27');
  assert.equal(progress.length, 2);
  assert.equal(progress[0].project.id, 'p1');
  assert.equal(progress[0].totalTasks, 2);
  assert.equal(progress[0].completedTasks, 1);
  assert.equal(progress[0].overdueTasks, 1);
  assert.equal(progress[0].completionRate, 50);

  assert.equal(progress[1].project.id, 'p2');
  assert.equal(progress[1].completionRate, 50);
  assert.equal(progress[1].overdueTasks, 0);
});

test('filterTasks filters by search, project, status, and priority', () => {
  assert.equal(
    filterTasks(sampleTasks, {
      search: 'readme',
      projectId: 'all',
      status: 'all',
      priority: 'all',
    }).length,
    1
  );

  assert.equal(
    filterTasks(sampleTasks, {
      search: '',
      projectId: 'p1',
      status: 'todo',
      priority: 'high',
    })[0].id,
    't2'
  );

  assert.equal(
    filterTasks(sampleTasks, {
      search: 'nonexistent',
      projectId: 'all',
      status: 'all',
      priority: 'all',
    }).length,
    0
  );
});

test('sortTasksByUpdated and groupTasksByStatus organize Kanban columns accurately', () => {
  const recent = sortTasksByUpdated(sampleTasks, 2);
  assert.deepEqual(
    recent.map((t) => t.id),
    ['t4', 't3']
  );

  const grouped = groupTasksByStatus(sampleTasks);
  assert.equal(grouped.todo.length, 1);
  assert.equal(grouped.in_progress.length, 1);
  assert.equal(grouped.completed.length, 2);
  assert.equal(grouped.completed[0].id, 't4');

  const listOrder = sortTasksForList(sampleTasks);
  assert.deepEqual(
    listOrder.map((t) => t.id),
    ['t2', 't3', 't4', 't1']
  );
});
