import { api, toApiError } from './client';
import type { Categoria, CreateCategoriaInput, Curso, UpdateCategoriaInput } from './types';

export async function listCategorias(nome?: string): Promise<Categoria[]> {
  try {
    const { data } = await api.get<Categoria[]>('/categorias', {
      params: nome ? { nome } : undefined,
    });
    return data;
  } catch (error) {
    throw toApiError(error);
  }
}

export async function getCategoria(id: number): Promise<Categoria> {
  try {
    const { data } = await api.get<Categoria>(`/categorias/${id}`);
    return data;
  } catch (error) {
    throw toApiError(error);
  }
}

export async function getCategoriaCursos(id: number): Promise<Curso[]> {
  try {
    const { data } = await api.get<Curso[]>(`/categorias/${id}/cursos`);
    return data;
  } catch (error) {
    throw toApiError(error);
  }
}

export async function createCategoria(input: CreateCategoriaInput): Promise<Categoria> {
  try {
    const { data } = await api.post<Categoria>('/categorias', input);
    return data;
  } catch (error) {
    throw toApiError(error);
  }
}

export async function updateCategoria(id: number, input: UpdateCategoriaInput): Promise<Categoria> {
  try {
    const { data } = await api.patch<Categoria>(`/categorias/${id}`, input);
    return data;
  } catch (error) {
    throw toApiError(error);
  }
}

export async function deleteCategoria(id: number): Promise<void> {
  try {
    await api.delete(`/categorias/${id}`);
  } catch (error) {
    throw toApiError(error);
  }
}
