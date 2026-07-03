import { api, toApiError } from './client';
import type { CreateUsuarioInput, Curso, UpdateUsuarioInput, Usuario } from './types';

export async function listUsuarios(nome?: string): Promise<Usuario[]> {
  try {
    const { data } = await api.get<Usuario[]>('/usuarios', {
      params: nome ? { nome } : undefined,
    });
    return data;
  } catch (error) {
    throw toApiError(error);
  }
}

export async function getUsuario(id: number): Promise<Usuario> {
  try {
    const { data } = await api.get<Usuario>(`/usuarios/${id}`);
    return data;
  } catch (error) {
    throw toApiError(error);
  }
}

export async function getUsuarioCursos(id: number): Promise<Curso[]> {
  try {
    const { data } = await api.get<Curso[]>(`/usuarios/${id}/cursos`);
    return data;
  } catch (error) {
    throw toApiError(error);
  }
}

export async function createUsuario(input: CreateUsuarioInput): Promise<Usuario> {
  try {
    const { data } = await api.post<Usuario>('/usuarios', input);
    return data;
  } catch (error) {
    throw toApiError(error);
  }
}

export async function updateUsuario(id: number, input: UpdateUsuarioInput): Promise<Usuario> {
  try {
    const { data } = await api.patch<Usuario>(`/usuarios/${id}`, input);
    return data;
  } catch (error) {
    throw toApiError(error);
  }
}

export async function deleteUsuario(id: number): Promise<void> {
  try {
    await api.delete(`/usuarios/${id}`);
  } catch (error) {
    throw toApiError(error);
  }
}
