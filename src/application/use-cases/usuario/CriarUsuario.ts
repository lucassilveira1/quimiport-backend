// Caso de uso: cadastrar operador ou despachante (administrador só por seed).

import { UsuarioRepository } from "../../repositories/UsuarioRepository";
import { SenhaHasher } from "../../services/SenhaHasher";
import { Usuario } from "../../../domain/entities/Usuario";
import { Perfil } from "../../../domain/enums/Perfil";
import { DomainError } from "../../../domain/errors/DomainError";

export interface CriarUsuarioInput {
  nome: string;
  email: string;
  login: string;
  senha: string;
}

export class CriarUsuario {
  constructor(
    private readonly usuarioRepository: UsuarioRepository,
    private readonly senhaHasher: SenhaHasher
  ) {}

  async executar(perfil: Perfil, dados: CriarUsuarioInput): Promise<Usuario> {
    const login = Usuario.normalizarLogin(dados.login);
    if (await this.usuarioRepository.buscarPorLogin(login)) {
      throw new DomainError("LOGIN_JA_CADASTRADO", `O login "${login}" já está em uso.`);
    }

    const usuario = Usuario.criar({
      nome: dados.nome,
      email: dados.email,
      login,
      senhaHash: await this.senhaHasher.gerarHash(dados.senha),
      perfil,
    });
    return this.usuarioRepository.criar(usuario);
  }
}
