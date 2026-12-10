// Caso de uso: listar usuários de um perfil, com paginação e filtro por login.

import { FiltroUsuarios, PaginaUsuarios, UsuarioRepository } from "../../repositories/UsuarioRepository";

export class ListarUsuarios {
  constructor(private readonly usuarioRepository: UsuarioRepository) {}

  async executar(filtro: FiltroUsuarios): Promise<PaginaUsuarios> {
    const login = filtro.login?.trim().toLowerCase();
    return this.usuarioRepository.listar({ ...filtro, login: login || undefined });
  }
}
