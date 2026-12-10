// Contrato do repositório de usuários (administradores, operadores e despachantes).
// Todos ficam na mesma tabela, separados pelo perfil.

import { Usuario } from "../../domain/entities/Usuario";
import { Perfil } from "../../domain/enums/Perfil";

export interface FiltroUsuarios {
  perfil: Perfil;
  /** Trecho do login (sem diferenciar maiúsculas). */
  login?: string;
  pagina: number;
  limite: number;
}

export interface PaginaUsuarios {
  itens: Usuario[];
  /** Total de usuários que atendem ao filtro, somando todas as páginas. */
  total: number;
}

export interface UsuarioRepository {
  /** Lança DomainError LOGIN_JA_CADASTRADO se o login já existir. */
  criar(usuario: Usuario): Promise<Usuario>;
  buscarPorId(id: string): Promise<Usuario | null>;
  /** Busca pelo login já normalizado (ver Usuario.normalizarLogin), em qualquer perfil. */
  buscarPorLogin(login: string): Promise<Usuario | null>;
  listar(filtro: FiltroUsuarios): Promise<PaginaUsuarios>;
  contarPorPerfil(perfil: Perfil): Promise<number>;
  /** Grava nome, e-mail, hash da senha e updatedAt da entidade já alterada. */
  atualizar(usuario: Usuario): Promise<Usuario>;
  excluir(id: string): Promise<void>;
}
