// Caso de uso: editar nome, e-mail e (opcionalmente) a senha de um usuário.
// Login e perfil não mudam.

import { UsuarioRepository } from "../../repositories/UsuarioRepository";
import { SenhaHasher } from "../../services/SenhaHasher";
import { Usuario } from "../../../domain/entities/Usuario";
import { Perfil } from "../../../domain/enums/Perfil";
import { buscarUsuarioDoPerfil } from "./buscarUsuarioDoPerfil";

export interface AtualizarUsuarioInput {
  nome: string;
  email: string;
  senha?: string;
}

export class AtualizarUsuario {
  constructor(
    private readonly usuarioRepository: UsuarioRepository,
    private readonly senhaHasher: SenhaHasher
  ) {}

  async executar(perfil: Perfil, id: string, dados: AtualizarUsuarioInput): Promise<Usuario> {
    const usuario = await buscarUsuarioDoPerfil(this.usuarioRepository, perfil, id);
    usuario.alterar({
      nome: dados.nome,
      email: dados.email,
      senhaHash: dados.senha ? await this.senhaHasher.gerarHash(dados.senha) : undefined,
    });
    return this.usuarioRepository.atualizar(usuario);
  }
}
