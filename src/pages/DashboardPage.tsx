import { ArrowUpRight, GraduationCap, Tags, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listCategorias } from '../api/categorias';
import { listCursos } from '../api/cursos';
import { listUsuarios } from '../api/usuarios';
import type { Categoria, Curso, Usuario } from '../api/types';
import { PageHeader } from '../components/PageHeader';
import { Spinner } from '../components/Spinner';
import { useAction } from '../hooks/useAction';

export function DashboardPage() {
  const { run } = useAction();
  const [loading, setLoading] = useState(true);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [cursos, setCursos] = useState<Curso[]>([]);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const [u, c, cur] = await Promise.all([
        run({ method: 'GET', route: '/usuarios' }, () => listUsuarios()),
        run({ method: 'GET', route: '/categorias' }, () => listCategorias()),
        run({ method: 'GET', route: '/cursos' }, () => listCursos()),
      ]);
      setUsuarios(u ?? []);
      setCategorias(c ?? []);
      setCursos(cur ?? []);
      setLoading(false);
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cards = [
    { to: '/usuarios', label: 'Usuarios', icon: Users, value: usuarios.length },
    { to: '/categorias', label: 'Categorias', icon: Tags, value: categorias.length },
    { to: '/cursos', label: 'Cursos', icon: GraduationCap, value: cursos.length },
  ];

  const totalHoras = cursos.reduce((sum, curso) => sum + curso.cargaHoraria, 0);
  const admins = usuarios.filter((u) => u.tipoAcesso === 'ADMIN').length;

  return (
    <div>
      <PageHeader
        eyebrow="Projeto FIC"
        title="Visao geral"
        description="Resumo do que esta cadastrado no sistema agora mesmo, direto da API Nest."
      />

      {loading ? (
        <Spinner />
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            {cards.map(({ to, label, icon: Icon, value }) => (
              <Link
                key={to}
                to={to}
                className="group flex flex-col rounded-2xl border border-line bg-surface p-5 transition hover:border-primary/40 hover:shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-soft text-primary-dark">
                    <Icon size={16} />
                  </span>
                  <ArrowUpRight
                    size={16}
                    className="text-muted opacity-0 transition group-hover:opacity-100"
                  />
                </div>
                <p className="mt-4 font-display text-3xl font-semibold text-ink">{value}</p>
                <p className="text-sm text-muted">{label}</p>
              </Link>
            ))}
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-line bg-surface p-5">
              <p className="font-mono text-xs uppercase tracking-widest text-accent">Carga horaria</p>
              <p className="mt-1 font-display text-2xl font-semibold text-ink">{totalHoras}h</p>
              <p className="mt-1 text-sm text-muted">Somando todos os cursos cadastrados.</p>
            </div>
            <div className="rounded-2xl border border-line bg-surface p-5">
              <p className="font-mono text-xs uppercase tracking-widest text-accent">Administradores</p>
              <p className="mt-1 font-display text-2xl font-semibold text-ink">{admins}</p>
              <p className="mt-1 text-sm text-muted">
                de {usuarios.length} usuario{usuarios.length === 1 ? '' : 's'} cadastrados.
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
