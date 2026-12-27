import { Menu, Plus } from 'lucide-react';
import type { NavView } from '../../types';

interface HeaderProps {
  activeView: NavView;
  onOpenMobileMenu: () => void;
  primaryActionLabel: string;
  onPrimaryAction: () => void;
  disablePrimaryAction?: boolean;
}

const VIEW_TITLE_MAP: Record<NavView, string> = {
  dashboard: 'Dashboard',
  projects: 'Projects',
  tasks: 'Tasks',
};

export function Header({
  activeView,
  onOpenMobileMenu,
  primaryActionLabel,
  onPrimaryAction,
  disablePrimaryAction = false,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="shrink-0 rounded-md p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 lg:hidden"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
        <h1 className="truncate font-display text-lg font-semibold tracking-tight text-slate-900 sm:text-xl">
          {VIEW_TITLE_MAP[activeView]}
        </h1>
      </div>

      <button
        type="button"
        onClick={onPrimaryAction}
        disabled={disablePrimaryAction}
        className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md bg-slate-900 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{primaryActionLabel}</span>
      </button>
    </header>
  );
}
