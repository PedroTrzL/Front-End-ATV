import axios, { AxiosError } from 'axios';
import type { ApiErrorBody } from './types';

// O backend nao tem autenticacao por senha: ele identifica quem esta
// fazendo a requisicao pelo header `x-usuario-id`. Como este painel
// sempre opera como administrador, fixamos o id do admin (criado pelo
// seed do backend) em todas as chamadas.
export const ADMIN_ID = Number(import.meta.env.VITE_ADMIN_ID ?? 1);

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000',
  headers: {
    'x-usuario-id': String(ADMIN_ID),
  },
});

export class ApiError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function toApiError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<ApiErrorBody>;
    const body = axiosError.response?.data;
    const rawMessage = body?.message;
    const message = Array.isArray(rawMessage)
      ? rawMessage.join(' ')
      : (rawMessage ?? axiosError.message ?? 'Erro inesperado ao falar com a API.');

    return new ApiError(message, axiosError.response?.status);
  }

  if (error instanceof Error) {
    return new ApiError(error.message);
  }

  return new ApiError('Erro inesperado ao falar com a API.');
}
