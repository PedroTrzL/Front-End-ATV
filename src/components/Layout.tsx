import { GraduationCap, LayoutGrid, ShieldCheck, Tags, Terminal, Users } from 'lucide-react';
import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { ADMIN_ID } from '../api/client';
import { useActivityLog } from '../context/ActivityLogContext';
import { ActivityConsole } from './ActivityConsole';
import { ToastViewport } from './ToastViewport';

const NAV_ITEMS = [
  { to: '/', label: 'Visao geral', icon: LayoutGrid, end: true },
  { to: '/usuarios', label: 'Usuarios', icon: Users, end: false },
  { to: '/categorias', label: 'Categorias', icon: Tags, end: false },
  { to: '/cursos', label: 'Cursos', icon: GraduationCap, end: false },
];

export function Layout() {
  const [consoleOpen, setConsoleOpen] = useState(false);
  const { entries } = useActivityLog();

  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-60 shrink-0 flex-col border-r border-line bg-ink text-paper md:flex">
        <div className="px-5 py-6">
          <p className="font-mono text-[11px] uppercase tracking-widest text-accent">Projeto FIC</p>
          <h1 className="mt-1 font-display text-lg font-semibold">Painel administrativo</h1>
        </div>
        <nav className="flex-1 space-y-1 px-3">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-primary text-white'
                    : 'text-paper/70 hover:bg-white/5 hover:text-paper'
                }`
              }
            >
              <Icon size={17} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-white/10 px-5 py-4">
          <div className="flex items-center gap-2 text-xs text-paper/50">
            <ShieldCheck size={14} className="text-accent" />
            <span>
              Operando como admin{' '}
              <span className="font-mono text-paper/80">#{ADMIN_ID}</span>
            </span>
          </div>
        </div>
      </aside>

      <div className="flex min-h-screen flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-line bg-surface/80 px-5 py-3.5 backdrop-blur">
          <div className="md:hidden">
            <p className="font-display text-sm font-semibold text-ink">Projeto FIC</p>
          </div>
          <div className="hidden text-sm text-muted md:block">
            Frente FIC &middot; Front-end React consumindo a API Nest
          </div>
          <button
            type="button"
            onClick={() => setConsoleOpen(true)}
            className="flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-xs font-medium text-ink transition hover:bg-paper"
          >
            <Terminal size={14} />
            Atividade
            {entries.length > 0 ? (
              <span className="rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-semibold text-white">
                {entries.length}
              </span>
            ) : null}
          </button>
        </header>

        <nav className="flex gap-1 overflow-x-auto border-b border-line bg-surface px-3 py-2 md:hidden">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  isActive ? 'bg-primary text-white' : 'text-muted hover:bg-paper'
                }`
              }
            >
              <Icon size={14} />
              {label}
            </NavLink>
          ))}
        </nav>

        <main className="flex-1 px-5 py-6 md:px-8 md:py-8">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>

      <ActivityConsole open={consoleOpen} onClose={() => setConsoleOpen(false)} />
      <ToastViewport />
    </div>
  );
}
