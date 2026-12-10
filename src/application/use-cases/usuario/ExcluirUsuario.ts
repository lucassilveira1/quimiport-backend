// Caso de uso: excluir um usuário.
// O último administrador não pode ser excluído: sem ele, ninguém mais conseguiria
// cadastrar operadores (não há rota de cadastro de administradores).

import { UsuarioRepository } from "../../repositories/UsuarioRepository";
import { Perfil } from "../../../domain/enums/Perfil";
import { DomainError } from "../../../domain/errors/DomainError";
import { buscarUsuarioDoPerfil } from "./buscarUsuarioDoPerfil";

export class ExcluirUsuario {
  constructor(private readonly usuarioRepository: UsuarioRepository) {}

  async executar(perfil: Perfil, id: string): Promise<void> {
    await buscarUsuarioDoPerfil(this.usuarioRepository, perfil, id);

    if (perfil === Perfil.ADMINISTRADOR && (await this.usuarioRepository.contarPorPerfil(perfil)) <= 1) {
      throw new DomainError("ULTIMO_ADMINISTRADOR", "O último administrador do sistema não pode ser excluído.");
    }

    await this.usuarioRepository.excluir(id);
  }
}
