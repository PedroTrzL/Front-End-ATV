import type { TipoAcesso } from '../api/types';

export function AccessBadge({ tipo }: { tipo: TipoAcesso }) {
  const isAdmin = tipo === 'ADMIN';
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${
        isAdmin ? 'bg-accent-soft text-accent' : 'bg-primary-soft text-primary-dark'
      }`}
    >
      {isAdmin ? 'Admin' : 'Usuario'}
    </span>
  );
}
