import { useEffect } from 'react';
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  RotateCcw,
  X,
} from 'lucide-react';
import type { NavView } from '../../types';

interface SidebarProps {
  activeView: NavView;
  onSelectView: (view: NavView) => void;
  onRequestRestore: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  projectCount: number;
  openTaskCount: number;
}

const NAV_ITEMS: ReadonlyArray<{
  id: NavView;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare },
];

export function Sidebar({
  activeView,
  onSelectView,
  onRequestRestore,
  isMobileOpen,
  onCloseMobile,
  projectCount,
  openTaskCount,
}: SidebarProps) {
  useEffect(() => {
    if (!isMobileOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseMobile();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isMobileOpen, onCloseMobile]);

  const handleNavClick = (view: NavView) => {
    onSelectView(view);
    onCloseMobile();
  };

  const renderSidebarContent = (showCloseButton: boolean) => (
    <div className="flex h-full flex-col bg-white">
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 px-4">
        <button
          type="button"
          onClick={() => handleNavClick('dashboard')}
          className="flex items-center gap-2 text-left whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect x="2" y="3" width="8" height="18" rx="2" fill="#0F172A" />
            <rect x="13" y="3" width="9" height="8" rx="2" fill="#2563EB" />
            <rect x="13" y="13" width="9" height="8" rx="2" fill="#94A3B8" />
          </svg>
          <span className="flex items-baseline gap-1.5">
            <span className="font-display text-lg font-bold tracking-tight text-slate-900">
              ProjectFlow
            </span>
            <span className="text-[11px] font-medium text-slate-400">
              -By Nacer
            </span>
          </span>
        </button>

        {showCloseButton && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5" aria-label="Primary navigation">
        <ul className="space-y-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeView === id;
            const trailingCount =
              id === 'projects' ? projectCount : id === 'tasks' ? openTaskCount : null;

            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => handleNavClick(id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                    isActive
                      ? 'bg-slate-100 text-slate-900'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? 'text-blue-600' : 'text-slate-400'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{label}</span>
                  </span>
                  {trailingCount !== null && (
                    <span className="font-mono text-xs tabular-nums text-slate-500">
                      {trailingCount}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="shrink-0 border-t border-slate-200 p-3">
        <button
          type="button"
          onClick={() => {
            onCloseMobile();
            onRequestRestore();
          }}
          className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium text-slate-600 whitespace-nowrap transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <RotateCcw className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
          <span>Restore sample data</span>
        </button>
        <p className="mt-2 px-3 text-xs text-slate-400">
          Saved locally in your browser
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden w-60 shrink-0 border-r border-slate-200 bg-white lg:sticky lg:top-0 lg:block lg:h-screen">
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile slide-over drawer */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[80vw] border-r border-slate-200 bg-white shadow-xl">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
