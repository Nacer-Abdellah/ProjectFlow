# ProjectFlow

ProjectFlow is a lightweight, local-first project and task management web application built with React, TypeScript, Vite, and Tailwind CSS. It provides a clean SaaS-style workspace for tracking projects, organizing tasks across statuses, and monitoring overdue work — without requiring an external database, user accounts, or paid services.

## Purpose

This project demonstrates a practical, well-structured front-end architecture suitable for everyday personal or small-team task tracking and software engineering portfolios. It focuses on predictable state management, strict TypeScript typing, form validation, accessible UI dialogs, responsive design, and automated unit tests for business logic.

## Main Features

- **Dashboard Overview**
  - Summary KPI cards displaying total projects, total tasks, completed tasks (with completion rate), and overdue tasks.
  - Per-project completion progress bars that link directly to each project's filtered task list.
  - Recently updated tasks feed with quick click-to-edit access.
- **Projects Management**
  - Full create, edit, and delete workflows displayed in clean responsive cards.
  - Custom project color swatches, descriptions, task completion progress, and creation dates.
  - Cascade deletion warning showing how many associated tasks will be removed.
- **Tasks Management & Kanban Board**
  - Full create, edit, and delete workflows with title, description, project assignment, priority (`Low`, `Medium`, `High`), status (`To Do`, `In Progress`, `Completed`), and due date.
  - Live title search plus combinable filters for project, status, and priority.
  - Toggle between a compact **List View** (with inline status selector) and a three-column **Kanban Board**.
  - Move tasks across Kanban columns using either drag-and-drop or accessible left/right move buttons.
- **Reliability & UX**
  - Client-side validation for empty/overlong fields, invalid projects, and impossible calendar dates.
  - Confirmation dialogs before deleting projects, deleting tasks, or restoring sample data.
  - Dismissible toast notifications for user actions.
  - Helpful empty states distinguishing between an empty workspace and empty filter results.
  - Automatic seeding with realistic sample projects and tasks on first launch, plus a one-click **Restore sample data** action.
  - Responsive layout with a persistent desktop sidebar and collapsible mobile navigation drawer.

## Technology Stack

- **React 19** — Component-based UI library
- **TypeScript** — Static typing and interfaces across state, forms, and utilities
- **Vite** — Development server and production bundler
- **Tailwind CSS v4** — Utility-first styling with custom theme typography tokens
- **lucide-react** — Minimal, consistent UI icons
- **Node Test Runner (`node:test`) + `tsx`** — Fast, zero-dependency unit tests for pure logic

## Project Structure

```text
├── index.html                        # HTML entry point and Google Fonts links
├── package.json                      # Dependencies and npm scripts
├── vite.config.ts                    # Vite build configuration
├── src/
│   ├── main.tsx                      # React root mount
│   ├── index.css                     # Tailwind CSS v4 theme and base styles
│   ├── App.tsx                       # App shell connecting views, modals, dialogs, and toasts
│   ├── types/
│   │   └── index.ts                  # Shared TypeScript interfaces, types, and option constants
│   ├── data/
│   │   └── seedData.ts               # Deterministic realistic sample projects and tasks
│   ├── utils/
│   │   ├── dates.ts                  # Calendar date validation, relative due labels, formatting
│   │   ├── validation.ts             # Pure project and task form validation helpers
│   │   ├── stats.ts                  # Metrics, project progress, filtering, sorting, grouping
│   │   ├── storage.ts                # Safe localStorage persistence with payload validation
│   │   ├── dates.test.ts             # Unit tests for date utilities
│   │   ├── validation.test.ts        # Unit tests for validation & storage parser
│   │   └── stats.test.ts             # Unit tests for metrics, filters, and grouping
│   ├── hooks/
│   │   ├── useWorkspace.ts           # Workspace state, localStorage sync, and CRUD handlers
│   │   └── useToasts.ts              # Auto-dismissing toast notification queue
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx           # Persistent left sidebar & mobile slide-over drawer
│   │   │   └── Header.tsx            # Sticky contextual header with primary CTA
│   │   ├── ui/
│   │   │   ├── Modal.tsx             # Accessible modal wrapper (Escape & focus restoration)
│   │   │   ├── ConfirmDialog.tsx     # Reusable confirmation modal
│   │   │   ├── EmptyState.tsx        # Empty state card with optional action buttons
│   │   │   └── ToastContainer.tsx    # Polite live-region toast notifications
│   │   ├── projects/
│   │   │   ├── ProjectCard.tsx       # Project summary card with progress bar
│   │   │   └── ProjectModal.tsx      # Create / edit project dialog form
│   │   └── tasks/
│   │       ├── TaskFilters.tsx       # Search, project/status/priority filters, view switch
│   │       ├── TaskList.tsx          # Compact data table with inline status switcher
│   │       ├── KanbanBoard.tsx       # 3-column drag-and-drop + button-accessible Kanban board
│   │       └── TaskModal.tsx         # Create / edit task dialog form
│   └── pages/
│       ├── DashboardPage.tsx         # KPI summary, project progress, recently updated tasks
│       ├── ProjectsPage.tsx          # Project card grid view
│       └── TasksPage.tsx             # Unified task list & Kanban board page
```

## Installing and Running Locally

### Prerequisites

- **Node.js** 18 or higher (Node 20+ recommended)
- **npm** 9 or higher

### Setup

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev
```

Open `http://localhost:3000` in your browser.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Vite dev server on port 3000 |
| `npm run build` | Creates an optimized production build in `dist/` |
| `npm run preview` | Serves the production build locally for inspection |
| `npm run lint` | Runs TypeScript type-checking (`tsc --noEmit`) |
| `npm test` | Runs all unit tests in `src/utils/*.test.ts` |

## Application Architecture

ProjectFlow separates **pure domain logic**, **state persistence**, **reusable UI primitives**, and **page views**:

1. **Types & Contracts (`src/types/index.ts`)**: Single source of truth for `Project`, `Task`, `TaskStatus`, `TaskPriority`, filter state, form values, and metric structures.
2. **Pure Utilities (`src/utils/`)**: All date math, overdue detection, form validation, KPI aggregation, filtering, sorting, and storage payload parsing are implemented as pure functions without React or DOM dependencies. This makes them easy to reason about and test directly with Node's test runner.
3. **State Hook (`src/hooks/useWorkspace.ts`)**: Owns the single workspace state (`projects` and `tasks`), computes derived views via `useMemo` (`projectMap`, `metrics`, `projectProgress`, `recentTasks`), and exposes predictable CRUD methods (`createProject`, `updateProject`, `deleteProject`, `createTask`, `updateTask`, `moveTaskStatus`, `deleteTask`, `restoreSampleData`).
4. **Presentation Layer (`src/components/` & `src/pages/`)**: Pages orchestrate layout and pass props down to focused, accessible components. `App.tsx` coordinates active navigation, modal forms, confirmation dialogs, and toast notifications.

## Data Persistence

All data is stored in the browser's **`localStorage`** under the key `projectflow_workspace_v1` as versioned JSON:

```json
{
  "version": 1,
  "projects": [...],
  "tasks": [...]
}
```

- **First launch**: When no valid payload exists in `localStorage`, `createSeedData()` populates 4 realistic sample projects and 12 tasks with dates calculated relative to today so overdue and upcoming items remain relevant whenever the app is opened.
- **Automatic saving**: Every create, edit, move, or delete updates React state and triggers an immediate `saveWorkspaceData()` write.
- **Defensive parsing**: On load, `parseWorkspacePayload()` checks JSON validity, validates every project and task shape, filters out malformed records or invalid calendar dates, and drops orphaned tasks whose project no longer exists.
- **Restore sample data**: Clicking **Restore sample data** in the sidebar prompts for confirmation before resetting `localStorage` to the default seed workspace.

## Known Limitations

- **Single-browser local storage**: Data is stored only on the current device and browser profile. Clearing browser site data removes saved projects and tasks.
- **No real-time collaboration or authentication**: There are no user accounts, role permissions, or multi-user syncing.
- **No JSON/CSV backup export UI yet**: Users cannot currently download or import workspace snapshots from the interface.
- **No undo stack**: Deletions are guarded by confirmation dialogs rather than soft-delete recovery.

## Possible Future Improvements

- JSON/CSV export and import for manual workspace backups and migration.
- Keyboard shortcuts (for example, `n` to create a task and `/` to focus search).
- Due-date sorting controls and task subtasks or checklists.
- Optional undo banner after moving or deleting a task.
- Optional backend API or cloud sync adapter behind the existing `useWorkspace` hook interface.
- Component and end-to-end integration tests alongside the existing unit test suite.
