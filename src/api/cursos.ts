import { api, toApiError } from './client';
import type { CreateCursoInput, Curso, UpdateCursoInput, Usuario } from './types';

export async function listCursos(titulo?: string): Promise<Curso[]> {
  try {
    const { data } = await api.get<Curso[]>('/cursos', {
      params: titulo ? { titulo } : undefined,
    });
    return data;
  } catch (error) {
    throw toApiError(error);
  }
}

export async function getCurso(id: number): Promise<Curso> {
  try {
    const { data } = await api.get<Curso>(`/cursos/${id}`);
    return data;
  } catch (error) {
    throw toApiError(error);
  }
}

export async function getCursoUsuarios(id: number): Promise<Usuario[]> {
  try {
    const { data } = await api.get<Usuario[]>(`/cursos/${id}/usuarios`);
    return data;
  } catch (error) {
    throw toApiError(error);
  }
}

export async function createCurso(input: CreateCursoInput): Promise<Curso> {
  try {
    const { data } = await api.post<Curso>('/cursos', input);
    return data;
  } catch (error) {
    throw toApiError(error);
  }
}

export async function updateCurso(id: number, input: UpdateCursoInput): Promise<Curso> {
  try {
    const { data } = await api.patch<Curso>(`/cursos/${id}`, input);
    return data;
  } catch (error) {
    throw toApiError(error);
  }
}

export async function deleteCurso(id: number): Promise<void> {
  try {
    await api.delete(`/cursos/${id}`);
  } catch (error) {
    throw toApiError(error);
  }
}

export async function matricularUsuario(cursoId: number, usuarioId: number): Promise<Curso> {
  try {
    const { data } = await api.post<Curso>(`/cursos/${cursoId}/usuarios/${usuarioId}`);
    return data;
  } catch (error) {
    throw toApiError(error);
  }
}

export async function cancelarMatricula(cursoId: number, usuarioId: number): Promise<void> {
  try {
    await api.delete(`/cursos/${cursoId}/usuarios/${usuarioId}`);
  } catch (error) {
    throw toApiError(error);
  }
}
