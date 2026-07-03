import { GraduationCap, Pencil, Plus, Trash2, Users as UsersIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createUsuario, deleteUsuario, getUsuarioCursos, listUsuarios, updateUsuario } from '../api/usuarios';
import type { Curso, TipoAcesso, Usuario } from '../api/types';
import { AccessBadge } from '../components/AccessBadge';
import { Button } from '../components/Button';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { Modal } from '../components/Modal';
import { PageHeader } from '../components/PageHeader';
import { SearchInput } from '../components/SearchInput';
import { SelectField, TextField } from '../components/FormField';
import { Spinner } from '../components/Spinner';
import { useAction } from '../hooks/useAction';
import { useDebouncedValue } from '../hooks/useDebouncedValue';

interface FormState {
  nome: string;
  email: string;
  tipoAcesso: TipoAcesso;
}

const EMPTY_FORM: FormState = { nome: '', email: '', tipoAcesso: 'USUARIO' };

export function UsuariosPage() {
  const { run } = useAction();
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Usuario | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [deleting, setDeleting] = useState<Usuario | null>(null);
  const [removing, setRemoving] = useState(false);

  const [coursesFor, setCoursesFor] = useState<Usuario | null>(null);
  const [courses, setCourses] = useState<Curso[]>([]);
  const [coursesLoading, setCoursesLoading] = useState(false);

  async function load() {
    setLoading(true);
    const result = await run(
      { method: 'GET', route: '/usuarios' },
      () => listUsuarios(debouncedSearch || undefined),
    );
    setUsuarios(result ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormOpen(true);
  }

  function openEdit(usuario: Usuario) {
    setEditing(usuario);
    setForm({ nome: usuario.nome, email: usuario.email, tipoAcesso: usuario.tipoAcesso });
    setFormOpen(true);
  }

  async function submitForm() {
    setSaving(true);
    if (editing) {
      const result = await run(
        { method: 'PATCH', route: `/usuarios/${editing.id}`, successMessage: 'Usuario atualizado.' },
        () => updateUsuario(editing.id, form),
      );
      if (result) {
        setFormOpen(false);
        load();
      }
    } else {
      const result = await run(
        { method: 'POST', route: '/usuarios', successMessage: 'Usuario criado.' },
        () => createUsuario(form),
      );
      if (result) {
        setFormOpen(false);
        load();
      }
    }
    setSaving(false);
  }

  async function confirmDelete() {
    if (!deleting) return;
    setRemoving(true);
    const result = await run(
      { method: 'DELETE', route: `/usuarios/${deleting.id}`, successMessage: 'Usuario removido.' },
      () => deleteUsuario(deleting.id),
    );
    setRemoving(false);
    if (result !== undefined) {
      setDeleting(null);
      load();
    }
  }

  async function openCourses(usuario: Usuario) {
    setCoursesFor(usuario);
    setCoursesLoading(true);
    const result = await run(
      { method: 'GET', route: `/usuarios/${usuario.id}/cursos` },
      () => getUsuarioCursos(usuario.id),
    );
    setCourses(result ?? []);
    setCoursesLoading(false);
  }

  return (
    <div>
      <PageHeader
        eyebrow="Cadastro"
        title="Usuarios"
        description="Pessoas cadastradas no sistema, com seu nivel de acesso e cursos em que estao matriculadas."
        action={
          <Button onClick={openCreate} icon={<Plus size={16} />}>
            Novo usuario
          </Button>
        }
      />

      <div className="mb-4">
        <SearchInput value={search} onChange={setSearch} placeholder="Buscar por nome..." />
      </div>

      {loading ? (
        <Spinner />
      ) : usuarios.length === 0 ? (
        <EmptyState
          icon={UsersIcon}
          title="Nenhum usuario encontrado"
          description="Ajuste a busca ou cadastre o primeiro usuario do sistema."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line bg-surface">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-paper/60 text-xs uppercase tracking-wide text-muted">
                <th className="px-4 py-3 font-medium">ID</th>
                <th className="px-4 py-3 font-medium">Nome</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Acesso</th>
                <th className="px-4 py-3 font-medium text-right">Acoes</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((usuario) => (
                <tr key={usuario.id} className="border-b border-line last:border-0 hover:bg-paper/40">
                  <td className="px-4 py-3 font-mono text-xs text-muted">#{usuario.id}</td>
                  <td className="px-4 py-3 font-medium text-ink">{usuario.nome}</td>
                  <td className="px-4 py-3 text-muted">{usuario.email}</td>
                  <td className="px-4 py-3">
                    <AccessBadge tipo={usuario.tipoAcesso} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => openCourses(usuario)}
                        className="rounded-lg p-2 text-muted transition hover:bg-paper hover:text-ink"
                        title="Ver cursos matriculados"
                      >
                        <GraduationCap size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(usuario)}
                        className="rounded-lg p-2 text-muted transition hover:bg-paper hover:text-ink"
                        title="Editar"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleting(usuario)}
                        className="rounded-lg p-2 text-muted transition hover:bg-danger-soft hover:text-danger"
                        title="Excluir"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {formOpen ? (
        <Modal
          title={editing ? 'Editar usuario' : 'Novo usuario'}
          description={editing ? `Atualizando ${editing.nome}` : 'Preencha os dados do novo usuario.'}
          onClose={() => setFormOpen(false)}
        >
          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              submitForm();
            }}
          >
            <TextField
              label="Nome"
              value={form.nome}
              onChange={(e) => setForm((f) => ({ ...f, nome: e.target.value }))}
              required
            />
            <TextField
              label="Email"
              type="email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              required
            />
            <SelectField
              label="Nivel de acesso"
              value={form.tipoAcesso}
              onChange={(e) => setForm((f) => ({ ...f, tipoAcesso: e.target.value as TipoAcesso }))}
            >
              <option value="USUARIO">Usuario</option>
              <option value="ADMIN">Admin</option>
            </SelectField>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={() => setFormOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? 'Salvando...' : 'Salvar'}
              </Button>
            </div>
          </form>
        </Modal>
      ) : null}

      {deleting ? (
        <ConfirmDialog
          title="Excluir usuario"
          message={`Tem certeza que deseja excluir "${deleting.nome}"? Essa acao nao pode ser desfeita.`}
          confirmLabel="Excluir"
          busy={removing}
          onConfirm={confirmDelete}
          onCancel={() => setDeleting(null)}
        />
      ) : null}

      {coursesFor ? (
        <Modal
          title={`Cursos de ${coursesFor.nome}`}
          description="Matriculas ativas deste usuario."
          onClose={() => setCoursesFor(null)}
        >
          {coursesLoading ? (
            <Spinner />
          ) : courses.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted">Nenhuma matricula encontrada.</p>
          ) : (
            <ul className="space-y-2">
              {courses.map((curso) => (
                <li key={curso.id} className="rounded-lg border border-line px-3 py-2.5">
                  <p className="text-sm font-medium text-ink">{curso.titulo}</p>
                  <p className="mt-0.5 text-xs text-muted">
                    {curso.categoria.nome} &middot; {curso.cargaHoraria}h
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Modal>
      ) : null}
    </div>
  );
}
