// Caso de uso: autenticar um usuário do perfil da rota e devolver o token de acesso.
//
// Login inexistente, senha errada ou usuário de outro perfil dão o MESMO erro
// (401 CREDENCIAIS_INVALIDAS): a resposta não revela quais logins existem.

import { UsuarioRepository } from "../../repositories/UsuarioRepository";
import { SenhaHasher } from "../../services/SenhaHasher";
import { TokenGerado, TokenService } from "../../services/TokenService";
import { Usuario } from "../../../domain/entities/Usuario";
import { Perfil } from "../../../domain/enums/Perfil";
import { DomainError } from "../../../domain/errors/DomainError";

export interface AutenticarUsuarioInput {
  login: string;
  senha: string;
}

export interface ResultadoAutenticacao extends TokenGerado {
  usuario: Usuario;
}

export class AutenticarUsuario {
  /** Hash de uma senha qualquer, conferido quando o login não existe (ver executar). */
  private hashFalso?: Promise<string>;

  constructor(
    private readonly usuarioRepository: UsuarioRepository,
    private readonly senhaHasher: SenhaHasher,
    private readonly tokenService: TokenService
  ) {}

  async executar(perfil: Perfil, { login, senha }: AutenticarUsuarioInput): Promise<ResultadoAutenticacao> {
    const usuario = await this.usuarioRepository.buscarPorLogin(Usuario.normalizarLogin(login));

    // Confere a senha mesmo quando o login não existe, para a resposta demorar o
    // mesmo tempo nos dois casos (senão o tempo revelaria quais logins existem).
    this.hashFalso ??= this.senhaHasher.gerarHash("senha-que-nunca-confere");
    const senhaConfere = await this.senhaHasher.conferir(senha, usuario?.senhaHash ?? (await this.hashFalso));

    if (!usuario || !senhaConfere || usuario.perfil !== perfil) {
      throw new DomainError("CREDENCIAIS_INVALIDAS", "Login ou senha inválidos.");
    }

    const token = this.tokenService.gerar({
      id: usuario.id,
      perfil: usuario.perfil,
      login: usuario.login,
      nome: usuario.nome,
    });
    return { ...token, usuario };
  }
}
