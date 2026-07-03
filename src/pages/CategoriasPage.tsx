import { GraduationCap, Pencil, Plus, Tags, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  createCategoria,
  deleteCategoria,
  getCategoriaCursos,
  listCategorias,
  updateCategoria,
} from '../api/categorias';
import type { Categoria, Curso } from '../api/types';
import { Button } from '../components/Button';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { TextAreaField, TextField } from '../components/FormField';
import { Modal } from '../components/Modal';
import { PageHeader } from '../components/PageHeader';
import { SearchInput } from '../components/SearchInput';
import { Spinner } from '../components/Spinner';
import { useAction } from '../hooks/useAction';
import { useDebouncedValue } from '../hooks/useDebouncedValue';

interface FormState {
  nome: string;
  descricao: string;
}

const EMPTY_FORM: FormState = { nome: '', descricao: '' };

export function CategoriasPage() {
  const { run } = useAction();
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Categoria | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [deleting, setDeleting] = useState<Categoria | null>(null);
  const [removing, setRemoving] = useState(false);

  const [coursesFor, setCoursesFor] = useState<Categoria | null>(null);
  const [courses, setCourses] = useState<Curso[]>([]);
  const [coursesLoading, setCoursesLoading] = useState(false);

  async function load() {
    setLoading(true);
    const result = await run(
      { method: 'GET', route: '/categorias' },
      () => listCategorias(debouncedSearch || undefined),
    );
    setCategorias(result ?? []);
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

  function openEdit(categoria: Categoria) {
    setEditing(categoria);
    setForm({ nome: categoria.nome, descricao: categoria.descricao });
    setFormOpen(true);
  }

  async function submitForm() {
    setSaving(true);
    if (editing) {
      const result = await run(
        { method: 'PATCH', route: `/categorias/${editing.id}`, successMessage: 'Categoria atualizada.' },
        () => updateCategoria(editing.id, form),
      );
      if (result) {
        setFormOpen(false);
        load();
      }
    } else {
      const result = await run(
        { method: 'POST', route: '/categorias', successMessage: 'Categoria criada.' },
        () => createCategoria(form),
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
      {
        method: 'DELETE',
        route: `/categorias/${deleting.id}`,
        successMessage: 'Categoria removida.',
      },
      () => deleteCategoria(deleting.id),
    );
    setRemoving(false);
    if (result !== undefined) {
      setDeleting(null);
      load();
    }
  }

  async function openCourses(categoria: Categoria) {
    setCoursesFor(categoria);
    setCoursesLoading(true);
    const result = await run(
      { method: 'GET', route: `/categorias/${categoria.id}/cursos` },
      () => getCategoriaCursos(categoria.id),
    );
    setCourses(result ?? []);
    setCoursesLoading(false);
  }

  return (
    <div>
      <PageHeader
        eyebrow="Cadastro"
        title="Categorias"
        description="Agrupam os cursos por area de conhecimento. Excluir uma categoria remove os cursos vinculados a ela."
        action={
          <Button onClick={openCreate} icon={<Plus size={16} />}>
            Nova categoria
          </Button>
        }
      />

      <div className="mb-4">
        <SearchInput value={search} onChange={setSearch} placeholder="Buscar por nome..." />
      </div>

      {loading ? (
        <Spinner />
      ) : categorias.length === 0 ? (
        <EmptyState
          icon={Tags}
          title="Nenhuma categoria encontrada"
          description="Ajuste a busca ou cadastre a primeira categoria."
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categorias.map((categoria) => (
            <div key={categoria.id} className="flex flex-col rounded-2xl border border-line bg-surface p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-[11px] text-muted">#{categoria.id}</p>
                  <h3 className="font-display text-sm font-semibold text-ink">{categoria.nome}</h3>
                </div>
              </div>
              <p className="mt-2 flex-1 text-sm text-muted">{categoria.descricao}</p>
              <div className="mt-4 flex justify-between gap-1 border-t border-line pt-3">
                <button
                  type="button"
                  onClick={() => openCourses(categoria)}
                  className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-primary-dark transition hover:bg-primary-soft"
                >
                  <GraduationCap size={14} />
                  Ver cursos
                </button>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(categoria)}
                    className="rounded-lg p-2 text-muted transition hover:bg-paper hover:text-ink"
                    title="Editar"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleting(categoria)}
                    className="rounded-lg p-2 text-muted transition hover:bg-danger-soft hover:text-danger"
                    title="Excluir"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {formOpen ? (
        <Modal
          title={editing ? 'Editar categoria' : 'Nova categoria'}
          description={editing ? `Atualizando ${editing.nome}` : 'Preencha os dados da nova categoria.'}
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
            <TextAreaField
              label="Descricao"
              value={form.descricao}
              onChange={(e) => setForm((f) => ({ ...f, descricao: e.target.value }))}
              required
            />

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
          title="Excluir categoria"
          message={`Tem certeza que deseja excluir "${deleting.nome}"? Os cursos vinculados a ela tambem serao removidos.`}
          confirmLabel="Excluir"
          busy={removing}
          onConfirm={confirmDelete}
          onCancel={() => setDeleting(null)}
        />
      ) : null}

      {coursesFor ? (
        <Modal
          title={`Cursos em ${coursesFor.nome}`}
          description="Cursos cadastrados nesta categoria."
          onClose={() => setCoursesFor(null)}
        >
          {coursesLoading ? (
            <Spinner />
          ) : courses.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted">Nenhum curso cadastrado nesta categoria.</p>
          ) : (
            <ul className="space-y-2">
              {courses.map((curso) => (
                <li key={curso.id} className="rounded-lg border border-line px-3 py-2.5">
                  <p className="text-sm font-medium text-ink">{curso.titulo}</p>
                  <p className="mt-0.5 text-xs text-muted">{curso.cargaHoraria}h de carga horaria</p>
                </li>
              ))}
            </ul>
          )}
        </Modal>
      ) : null}
    </div>
  );
}
