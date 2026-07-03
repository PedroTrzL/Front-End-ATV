import { Terminal, Trash2, X } from 'lucide-react';
import { useActivityLog } from '../context/ActivityLogContext';

interface ActivityConsoleProps {
  open: boolean;
  onClose: () => void;
}

export function ActivityConsole({ open, onClose }: ActivityConsoleProps) {
  const { entries, clear } = useActivityLog();

  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-ink/40 transition-opacity ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={onClose}
      />
      <aside
        className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-md transform flex-col bg-ink text-paper shadow-2xl transition-transform duration-200 ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2">
            <Terminal size={16} className="text-accent" />
            <div>
              <h2 className="font-display text-sm font-semibold">Registro de atividade</h2>
              <p className="font-mono text-[11px] text-paper/50">
                espelha o middleware de log do backend
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={clear}
              className="rounded-md p-1.5 text-paper/60 transition hover:bg-white/10 hover:text-paper"
              aria-label="Limpar registro"
            >
              <Trash2 size={15} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-md p-1.5 text-paper/60 transition hover:bg-white/10 hover:text-paper"
              aria-label="Fechar"
            >
              <X size={15} />
            </button>
          </div>
        </div>

        <div className="console-scroll flex-1 overflow-y-auto px-5 py-4 font-mono text-[12.5px] leading-relaxed">
          {entries.length === 0 ? (
            <p className="text-paper/40">Nenhuma acao registrada nesta sessao ainda.</p>
          ) : (
            <ul className="space-y-3">
              {entries.map((entry) => (
                <li key={entry.id} className="border-l-2 border-white/10 pl-3">
                  <div className="flex items-center gap-2 text-paper/50">
                    <span>{entry.time}</span>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                        entry.status === 'ok'
                          ? 'bg-primary/30 text-primary-soft'
                          : 'bg-danger/30 text-danger-soft'
                      }`}
                    >
                      {entry.method}
                    </span>
                  </div>
                  <p className="mt-0.5 text-paper">{entry.route}</p>
                  <p
                    className={`mt-0.5 ${entry.status === 'ok' ? 'text-paper/60' : 'text-danger-soft'}`}
                  >
                    {entry.detail}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </>
  );
}
