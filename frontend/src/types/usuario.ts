export type Perfil = "administrador" | "operador" | "despachante";

export const PERFIS: Perfil[] = ["administrador", "operador", "despachante"];

export const NOME_PERFIL: Record<Perfil, string> = {
  administrador: "Administrador",
  operador: "Operador",
  despachante: "Despachante",
};

/** O que vem dentro do JWT devolvido pelas rotas /.../autenticacao. */
export interface PayloadToken {
  id: string;
  perfil: Perfil;
  login?: string;
  nome?: string;
  /** Expiração em segundos (padrão JWT). */
  exp?: number;
  iat?: number;
}

/** Usuário logado, como o front enxerga. */
export interface UsuarioLogado {
  id: string;
  perfil: Perfil;
  login?: string;
  nome?: string;
}

/** Usuário como vem das rotas /administradores, /operadores e /despachantes (sem senha). */
export interface Usuario {
  id: string;
  nome: string;
  email: string;
  login: string;
  perfil: Perfil;
  createdAt?: string;
  updatedAt?: string;
}

export interface CredenciaisLogin {
  login: string;
  senha: string;
  perfil: Perfil;
}
