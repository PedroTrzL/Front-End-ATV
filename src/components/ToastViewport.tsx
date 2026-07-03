import { CheckCircle2, X, XCircle } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export function ToastViewport() {
  const { toasts, dismiss } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-[60] flex w-full max-w-sm flex-col gap-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-start gap-2.5 rounded-xl border px-4 py-3 shadow-lg ${
            toast.kind === 'success'
              ? 'border-primary/20 bg-white text-ink'
              : 'border-danger/20 bg-white text-ink'
          }`}
        >
          {toast.kind === 'success' ? (
            <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-primary" />
          ) : (
            <XCircle size={18} className="mt-0.5 shrink-0 text-danger" />
          )}
          <p className="flex-1 text-sm leading-snug">{toast.message}</p>
          <button
            type="button"
            onClick={() => dismiss(toast.id)}
            className="text-muted transition hover:text-ink"
            aria-label="Fechar aviso"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
