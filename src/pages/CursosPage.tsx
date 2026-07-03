import { GraduationCap, Pencil, Plus, Trash2, UserPlus, UserMinus } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { listCategorias } from '../api/categorias';
import {
  cancelarMatricula,
  createCurso,
  deleteCurso,
  getCursoUsuarios,
  listCursos,
  matricularUsuario,
  updateCurso,
} from '../api/cursos';
import { listUsuarios } from '../api/usuarios';
import type { Categoria, Curso, Usuario } from '../api/types';
import { Button } from '../components/Button';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { SelectField, TextAreaField, TextField } from '../components/FormField';
import { Modal } from '../components/Modal';
import { PageHeader } from '../components/PageHeader';
import { SearchInput } from '../components/SearchInput';
import { Spinner } from '../components/Spinner';
import { useAction } from '../hooks/useAction';
import { useDebouncedValue } from '../hooks/useDebouncedValue';

interface FormState {
  titulo: string;
  descricao: string;
  cargaHoraria: string;
  categoriaId: string;
}

const EMPTY_FORM: FormState = { titulo: '', descricao: '', cargaHoraria: '', categoriaId: '' };

export function CursosPage() {
  const { run } = useAction();
  const [cursos, setCursos] = useState<Curso[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Curso | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [deleting, setDeleting] = useState<Curso | null>(null);
  const [removing, setRemoving] = useState(false);

  const [matriculaFor, setMatriculaFor] = useState<Curso | null>(null);
  const [matriculados, setMatriculados] = useState<Usuario[]>([]);
  const [matriculaLoading, setMatriculaLoading] = useState(false);
  const [allUsuarios, setAllUsuarios] = useState<Usuario[]>([]);
  const [selectedUsuarioId, setSelectedUsuarioId] = useState('');
  const [matriculaBusy, setMatriculaBusy] = useState(false);

  async function loadCursos() {
    setLoading(true);
    const result = await run(
      { method: 'GET', route: '/cursos' },
      () => listCursos(debouncedSearch || undefined),
    );
    setCursos(result ?? []);
    setLoading(false);
  }

  async function loadCategorias() {
    const result = await run({ method: 'GET', route: '/categorias' }, () => listCategorias());
    setCategorias(result ?? []);
  }

  useEffect(() => {
    loadCategorias();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    loadCursos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  function openCreate() {
    setEditing(null);
    setForm({ ...EMPTY_FORM, categoriaId: categorias[0] ? String(categorias[0].id) : '' });
    setFormOpen(true);
  }

  function openEdit(curso: Curso) {
    setEditing(curso);
    setForm({
      titulo: curso.titulo,
      descricao: curso.descricao,
      cargaHoraria: String(curso.cargaHoraria),
      categoriaId: String(curso.categoriaId),
    });
    setFormOpen(true);
  }

  async function submitForm() {
    setSaving(true);
    const payload = {
      titulo: form.titulo,
      descricao: form.descricao,
      cargaHoraria: Number(form.cargaHoraria),
      categoriaId: Number(form.categoriaId),
    };

    if (editing) {
      const result = await run(
        { method: 'PATCH', route: `/cursos/${editing.id}`, successMessage: 'Curso atualizado.' },
        () => updateCurso(editing.id, payload),
      );
      if (result) {
        setFormOpen(false);
        loadCursos();
      }
    } else {
      const result = await run(
        { method: 'POST', route: '/cursos', successMessage: 'Curso criado.' },
        () => createCurso(payload),
      );
      if (result) {
        setFormOpen(false);
        loadCursos();
      }
    }
    setSaving(false);
  }

  async function confirmDelete() {
    if (!deleting) return;
    setRemoving(true);
    const result = await run(
      { method: 'DELETE', route: `/cursos/${deleting.id}`, successMessage: 'Curso removido.' },
      () => deleteCurso(deleting.id),
    );
    setRemoving(false);
    if (result !== undefined) {
      setDeleting(null);
      loadCursos();
    }
  }

  async function openMatriculas(curso: Curso) {
    setMatriculaFor(curso);
    setSelectedUsuarioId('');
    setMatriculaLoading(true);
    const [matriculadosResult, usuariosResult] = await Promise.all([
      run({ method: 'GET', route: `/cursos/${curso.id}/usuarios` }, () => getCursoUsuarios(curso.id)),
      run({ method: 'GET', route: '/usuarios' }, () => listUsuarios()),
    ]);
    setMatriculados(matriculadosResult ?? []);
    setAllUsuarios(usuariosResult ?? []);
    setMatriculaLoading(false);
  }

  const usuariosDisponiveis = useMemo(() => {
    const matriculadosIds = new Set(matriculados.map((u) => u.id));
    return allUsuarios.filter((u) => !matriculadosIds.has(u.id));
  }, [allUsuarios, matriculados]);

  async function handleMatricular() {
    if (!matriculaFor || !selectedUsuarioId) return;
    setMatriculaBusy(true);
    const usuarioId = Number(selectedUsuarioId);
    const result = await run(
      {
        method: 'POST',
        route: `/cursos/${matriculaFor.id}/usuarios/${usuarioId}`,
        successMessage: 'Matricula realizada.',
      },
      () => matricularUsuario(matriculaFor.id, usuarioId),
    );
    if (result) {
      const usuario = allUsuarios.find((u) => u.id === usuarioId);
      if (usuario) setMatriculados((prev) => [...prev, usuario]);
      setSelectedUsuarioId('');
    }
    setMatriculaBusy(false);
  }

  async function handleCancelarMatricula(usuario: Usuario) {
    if (!matriculaFor) return;
    setMatriculaBusy(true);
    const result = await run(
      {
        method: 'DELETE',
        route: `/cursos/${matriculaFor.id}/usuarios/${usuario.id}`,
        successMessage: 'Matricula cancelada.',
      },
      () => cancelarMatricula(matriculaFor.id, usuario.id),
    );
    if (result !== undefined) {
      setMatriculados((prev) => prev.filter((u) => u.id !== usuario.id));
    }
    setMatriculaBusy(false);
  }

  return (
    <div>
      <PageHeader
        eyebrow="Cadastro"
        title="Cursos"
        description="Cursos oferecidos, organizados por categoria, com gestao de matriculas de usuarios."
        action={
          <Button onClick={openCreate} icon={<Plus size={16} />} disabled={categorias.length === 0}>
            Novo curso
          </Button>
        }
      />

      <div className="mb-4">
        <SearchInput value={search} onChange={setSearch} placeholder="Buscar por titulo..." />
      </div>

      {categorias.length === 0 && !loading ? (
        <p className="mb-4 rounded-lg border border-accent/30 bg-accent-soft px-3 py-2 text-xs text-ink">
          Cadastre ao menos uma categoria antes de criar cursos.
        </p>
      ) : null}

      {loading ? (
        <Spinner />
      ) : cursos.length === 0 ? (
        <EmptyState
          icon={GraduationCap}
          title="Nenhum curso encontrado"
          description="Ajuste a busca ou cadastre o primeiro curso."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line bg-surface">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-paper/60 text-xs uppercase tracking-wide text-muted">
                <th className="px-4 py-3 font-medium">ID</th>
                <th className="px-4 py-3 font-medium">Titulo</th>
                <th className="px-4 py-3 font-medium">Categoria</th>
                <th className="px-4 py-3 font-medium">Carga horaria</th>
                <th className="px-4 py-3 font-medium text-right">Acoes</th>
              </tr>
            </thead>
            <tbody>
              {cursos.map((curso) => (
                <tr key={curso.id} className="border-b border-line last:border-0 hover:bg-paper/40">
                  <td className="px-4 py-3 font-mono text-xs text-muted">#{curso.id}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-ink">{curso.titulo}</p>
                    <p className="mt-0.5 line-clamp-1 text-xs text-muted">{curso.descricao}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-primary-soft px-2.5 py-1 text-xs font-medium text-primary-dark">
                      {curso.categoria.nome}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-ink">{curso.cargaHoraria}h</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => openMatriculas(curso)}
                        className="rounded-lg p-2 text-muted transition hover:bg-paper hover:text-ink"
                        title="Gerenciar matriculas"
                      >
                        <UserPlus size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(curso)}
                        className="rounded-lg p-2 text-muted transition hover:bg-paper hover:text-ink"
                        title="Editar"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleting(curso)}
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
          title={editing ? 'Editar curso' : 'Novo curso'}
          description={editing ? `Atualizando ${editing.titulo}` : 'Preencha os dados do novo curso.'}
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
              label="Titulo"
              value={form.titulo}
              onChange={(e) => setForm((f) => ({ ...f, titulo: e.target.value }))}
              required
            />
            <TextAreaField
              label="Descricao"
              value={form.descricao}
              onChange={(e) => setForm((f) => ({ ...f, descricao: e.target.value }))}
              required
            />
            <div className="grid grid-cols-2 gap-3">
              <TextField
                label="Carga horaria (h)"
                type="number"
                min={1}
                value={form.cargaHoraria}
                onChange={(e) => setForm((f) => ({ ...f, cargaHoraria: e.target.value }))}
                required
              />
              <SelectField
                label="Categoria"
                value={form.categoriaId}
                onChange={(e) => setForm((f) => ({ ...f, categoriaId: e.target.value }))}
                required
              >
                {categorias.map((categoria) => (
                  <option key={categoria.id} value={categoria.id}>
                    {categoria.nome}
                  </option>
                ))}
              </SelectField>
            </div>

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
          title="Excluir curso"
          message={`Tem certeza que deseja excluir "${deleting.titulo}"? As matriculas associadas tambem serao removidas.`}
          confirmLabel="Excluir"
          busy={removing}
          onConfirm={confirmDelete}
          onCancel={() => setDeleting(null)}
        />
      ) : null}

      {matriculaFor ? (
        <Modal
          title={`Matriculas em ${matriculaFor.titulo}`}
          description="Adicione ou remova usuarios matriculados neste curso."
          onClose={() => setMatriculaFor(null)}
          widthClass="max-w-xl"
        >
          {matriculaLoading ? (
            <Spinner />
          ) : (
            <div className="space-y-5">
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <SelectField
                    label="Matricular usuario"
                    value={selectedUsuarioId}
                    onChange={(e) => setSelectedUsuarioId(e.target.value)}
                    disabled={usuariosDisponiveis.length === 0}
                  >
                    <option value="">
                      {usuariosDisponiveis.length === 0 ? 'Todos ja matriculados' : 'Selecione...'}
                    </option>
                    {usuariosDisponiveis.map((usuario) => (
                      <option key={usuario.id} value={usuario.id}>
                        {usuario.nome} ({usuario.email})
                      </option>
                    ))}
                  </SelectField>
                </div>
                <Button
                  type="button"
                  onClick={handleMatricular}
                  disabled={!selectedUsuarioId || matriculaBusy}
                  icon={<UserPlus size={15} />}
                >
                  Matricular
                </Button>
              </div>

              <div>
                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted">
                  Matriculados ({matriculados.length})
                </p>
                {matriculados.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-line px-3 py-4 text-center text-sm text-muted">
                    Nenhum usuario matriculado ainda.
                  </p>
                ) : (
                  <ul className="max-h-64 space-y-1.5 overflow-y-auto">
                    {matriculados.map((usuario) => (
                      <li
                        key={usuario.id}
                        className="flex items-center justify-between rounded-lg border border-line px-3 py-2"
                      >
                        <div>
                          <p className="text-sm font-medium text-ink">{usuario.nome}</p>
                          <p className="text-xs text-muted">{usuario.email}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCancelarMatricula(usuario)}
                          disabled={matriculaBusy}
                          className="rounded-lg p-2 text-muted transition hover:bg-danger-soft hover:text-danger disabled:opacity-50"
                          title="Cancelar matricula"
                        >
                          <UserMinus size={15} />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </Modal>
      ) : null}
    </div>
  );
}
