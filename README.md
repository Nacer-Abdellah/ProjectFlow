# ProjectFlow `-By Nacer`

A clean, lightweight, standalone project and task management web application built with **React**, **TypeScript**, **Vite**, and **Tailwind CSS**.

ProjectFlow runs completely in the browser using `localStorage` for persistence — no accounts, login screens, API keys, or external databases required.

---

## Features

- **Dashboard Overview**: displays total projects, total tasks, completed tasks, overdue tasks, per-project completion progress bars, and recently updated tasks.
- **Projects Management**: create, edit, and delete projects with a name, description, color marker, and creation date.
- **Tasks Management**: create, edit, and delete tasks with a title, description, project, priority (`Low`, `Medium`, `High`), status (`To Do`, `In Progress`, `Completed`), and due date.
- **Kanban Board & List View**: switch between a structured table view and a 3-column Kanban board; move tasks between columns via drag-and-drop or keyboard-accessible move buttons.
- **Search & Filtering**: search tasks by title and filter by project, status, and priority.
- **Sample Workspace & Restore**: loads realistic sample projects and tasks on first launch, with a **Restore sample data** option in the sidebar.
- **Safety & Accessibility**: confirmation dialogs before destructive actions, toast notifications, empty states, inline form validation, Escape-to-close modals, and responsive desktop/tablet/mobile layouts.

---

## Tech Stack

- **Frontend**: React 19, TypeScript
- **Build Tool**: Vite 8
- **Styling**: Tailwind CSS v4
- **Icons**: `lucide-react`
- **Persistence**: Browser `localStorage` (`projectflow_workspace_v1`)
- **Testing**: Node.js built-in test runner (`node:test`) with `tsx`

> Note: `package.json` may retain pre-installed template dependencies (`@google/genai`, `express`, `dotenv`) from the hosting workspace template; ProjectFlow itself is a pure client-side application and does not call any backend or AI APIs.

---

## Project Structure

```text
├── index.html
├── package.json
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Header.tsx
│   │   │   └── Sidebar.tsx
│   │   ├── projects/
│   │   │   ├── ProjectCard.tsx
│   │   │   └── ProjectModal.tsx
│   │   ├── tasks/
│   │   │   ├── KanbanBoard.tsx
│   │   │   ├── TaskFilters.tsx
│   │   │   ├── TaskList.tsx
│   │   │   └── TaskModal.tsx
│   │   └── ui/
│   │       ├── ConfirmDialog.tsx
│   │       ├── EmptyState.tsx
│   │       ├── Modal.tsx
│   │       └── ToastContainer.tsx
│   ├── data/
│   │   └── seedData.ts          # Initial sample projects and tasks
│   ├── hooks/
│   │   ├── useToasts.ts         # Toast notification queue with timer cleanup
│   │   └── useWorkspace.ts      # Workspace state, CRUD actions, localStorage sync
│   ├── pages/
│   │   ├── DashboardPage.tsx
│   │   ├── ProjectsPage.tsx
│   │   └── TasksPage.tsx
│   ├── types/
│   │   └── index.ts             # Shared TypeScript interfaces & option constants
│   ├── utils/
│   │   ├── dates.ts & dates.test.ts
│   │   ├── stats.ts & stats.test.ts
│   │   ├── storage.ts           # Safe localStorage load/parse/save helpers
│   │   └── validation.ts & validation.test.ts
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
└── README.md
```

---

## Architecture & Data Persistence

- **Direct Entry**: Opening the app launches directly into the Dashboard with no authentication or configuration steps.
- **State Management**: `src/hooks/useWorkspace.ts` holds projects and tasks in React state, computes memoized dashboard metrics and project progress, and syncs updates to `localStorage`.
- **Browser Persistence**: Data is stored exclusively in each visitor's browser under the key `projectflow_workspace_v1`.
  - On first launch (when no key exists), sample data is seeded and saved.
  - Existing valid data is preserved across refreshes; extra legacy fields from older payloads are safely ignored when parsing.
  - If stored JSON is corrupted or unreadable, ProjectFlow displays sample data temporarily **without** overwriting the raw stored entry until you explicitly save a change or restore sample data.
  - If browser storage is unavailable or full, a toast error notification informs the user.
- **Pure Utilities**: Date math, metrics/filtering/sorting, form validation, and payload parsing live in `src/utils/` so they can be unit-tested independently of React.

---

## Getting Started

```bash
# Install dependencies
npm install

# Start the development server
npm run dev
```

The app runs locally at `http://localhost:3000`. No `.env` file or API keys are required.

---

## Scripts & Testing

```bash
# Run unit tests
npm test

# Type-check with TypeScript
npm run lint

# Build for production
npm run build

# Preview the production build locally
npm run preview
```

---

## Known Limitations

- **Browser-local storage only**: Data lives solely in each user's current browser and device. Clearing browser storage removes saved data unless exported externally.
- **No authentication or multi-user access**: Everyone visiting the app has immediate access to their own local browser workspace.
- **No cross-device synchronization**: Changes made on one device or browser do not appear on another.
- **No built-in backend or real-time collaboration**: ProjectFlow is intentionally kept lightweight as a standalone frontend portfolio project.
