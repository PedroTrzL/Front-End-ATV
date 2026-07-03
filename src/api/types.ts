export type TipoAcesso = 'ADMIN' | 'USUARIO';

export interface Usuario {
  id: number;
  nome: string;
  email: string;
  tipoAcesso: TipoAcesso;
  createdAt: string;
  updatedAt: string;
}

export interface Categoria {
  id: number;
  nome: string;
  descricao: string;
  createdAt: string;
  updatedAt: string;
}

export interface Curso {
  id: number;
  titulo: string;
  descricao: string;
  cargaHoraria: number;
  categoriaId: number;
  categoria: {
    id: number;
    nome: string;
    descricao: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface CreateUsuarioInput {
  nome: string;
  email: string;
  tipoAcesso?: TipoAcesso;
}

export type UpdateUsuarioInput = Partial<CreateUsuarioInput>;

export interface CreateCategoriaInput {
  nome: string;
  descricao: string;
}

export type UpdateCategoriaInput = Partial<CreateCategoriaInput>;

export interface CreateCursoInput {
  titulo: string;
  descricao: string;
  cargaHoraria: number;
  categoriaId: number;
}

export type UpdateCursoInput = Partial<CreateCursoInput>;

export interface ApiErrorBody {
  message: string | string[];
  error?: string;
  statusCode?: number;
}
