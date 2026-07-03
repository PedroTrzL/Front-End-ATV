import { useCallback } from 'react';
import { ApiError } from '../api/client';
import { useActivityLog } from '../context/ActivityLogContext';
import { useToast } from '../context/ToastContext';

interface RunOptions {
  method: string;
  route: string;
  successMessage?: string;
}

export function useAction() {
  const { log } = useActivityLog();
  const { notify } = useToast();

  const run = useCallback(
    async <T,>(options: RunOptions, fn: () => Promise<T>): Promise<T | undefined> => {
      const { method, route, successMessage } = options;
      try {
        const result = await fn();
        log(method, route, 'ok', successMessage ?? '200 OK');
        if (successMessage) {
          notify('success', successMessage);
        }
        return result;
      } catch (error) {
        const message = error instanceof ApiError ? error.message : 'Erro inesperado.';
        log(method, route, 'erro', message);
        notify('error', message);
        return undefined;
      }
    },
    [log, notify],
  );

  return { run };
}
