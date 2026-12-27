import test from 'node:test';
import assert from 'node:assert/strict';
import { validateProjectForm, validateTaskForm } from './validation';
import { parseWorkspacePayload } from './storage';

test('validateProjectForm catches empty names, long descriptions, and invalid hex colors', () => {
  const empty = validateProjectForm({ name: '   ', description: '', color: '#2563EB' });
  assert.equal(empty.isValid, false);
  assert.ok(empty.errors.name);

  const tooLongDesc = validateProjectForm({
    name: 'Website',
    description: 'a'.repeat(241),
    color: '#2563EB',
  });
  assert.equal(tooLongDesc.isValid, false);
  assert.ok(tooLongDesc.errors.description);

  const badColor = validateProjectForm({ name: 'Website', description: 'Refresh', color: 'blue' });
  assert.equal(badColor.isValid, false);
  assert.ok(badColor.errors.color);

  const valid = validateProjectForm({
    name: 'Website Refresh',
    description: 'Clean redesign',
    color: '#2563EB',
  });
  assert.equal(valid.isValid, true);
  assert.deepEqual(valid.errors, {});
});

test('validateTaskForm catches missing fields, invalid projects, and invalid dates', () => {
  const invalid = validateTaskForm(
    {
      title: ' ',
      description: '',
      projectId: 'unknown',
      priority: 'high',
      status: 'todo',
      dueDate: '2026-02-30',
    },
    ['proj-1']
  );

  assert.equal(invalid.isValid, false);
  assert.ok(invalid.errors.title);
  assert.ok(invalid.errors.projectId);
  assert.ok(invalid.errors.dueDate);

  const valid = validateTaskForm(
    {
      title: 'Write unit tests',
      description: 'Cover core utilities',
      projectId: 'proj-1',
      priority: 'medium',
      status: 'in_progress',
      dueDate: '2026-12-30',
    },
    ['proj-1']
  );

  assert.equal(valid.isValid, true);
  assert.deepEqual(valid.errors, {});
});

test('parseWorkspacePayload filters malformed records, strips extra fields, and rejects corrupted JSON', () => {
  assert.equal(parseWorkspacePayload('{bad json'), null);
  assert.equal(parseWorkspacePayload('{"projects": "nope"}'), null);

  const payload = JSON.stringify({
    version: 1,
    projects: [
      {
        id: 'p1',
        name: 'Alpha',
        description: 'Desc',
        color: '#2563EB',
        createdAt: '2026-12-01',
        extraLegacyField: 'ignored',
      },
      { id: '', name: 'Broken', description: '', color: '#000000', createdAt: '2026-12-01' },
    ],
    tasks: [
      {
        id: 't1',
        title: 'Valid Task',
        description: '',
        projectId: 'p1',
        priority: 'high',
        status: 'todo',
        dueDate: '2026-12-30',
        createdAt: '2026-12-01T10:00:00.000Z',
        updatedAt: '2026-12-02T10:00:00.000Z',
        assigneeId: 'legacy-user',
      },
      {
        id: 't2',
        title: 'Orphan Task',
        description: '',
        projectId: 'missing-project',
        priority: 'low',
        status: 'todo',
        dueDate: '2026-12-30',
        createdAt: '2026-12-01T10:00:00.000Z',
        updatedAt: '2026-12-02T10:00:00.000Z',
      },
      {
        id: 't3',
        title: 'Bad Date Task',
        description: '',
        projectId: 'p1',
        priority: 'low',
        status: 'todo',
        dueDate: '2026-02-31',
        createdAt: '2026-12-01T10:00:00.000Z',
        updatedAt: '2026-12-02T10:00:00.000Z',
      },
    ],
  });

  const parsed = parseWorkspacePayload(payload);
  assert.ok(parsed);
  assert.equal(parsed.projects.length, 1);
  assert.equal('extraLegacyField' in parsed.projects[0], false);
  assert.equal(parsed.tasks.length, 1);
  assert.equal(parsed.tasks[0].id, 't1');
  assert.equal('assigneeId' in parsed.tasks[0], false);
});
