import { randomUUID } from 'crypto';
import { DomainError } from '../errors/DomainError';
import { Perfil } from '../enums/Perfil';

export interface UsuarioProps {
  id: string;
  nome: string;
  email: string;
  login: string;
  /** Hash bcrypt da senha. A senha em texto puro nunca chega à entidade. */
  senhaHash: string;
  perfil: Perfil;
  createdAt: Date;
  updatedAt: Date;
}

export type CriarUsuarioProps = Pick<UsuarioProps, 'nome' | 'email' | 'login' | 'senhaHash' | 'perfil'> & {
  id?: string;
};

export interface AlterarUsuarioProps {
  nome: string;
  email: string;
  senhaHash?: string;
}

/**
 * Entidade Usuario — administrador, operador ou despachante.
 *
 * Regras aplicadas:
 * - nome, e-mail, login e senha são obrigatórios;
 * - o login é guardado sem espaços nas pontas e em minúsculas, e é único no
 *   sistema inteiro (não só dentro do perfil): assim um login aponta para um
 *   único usuário, e o perfil pode ser descoberto a partir dele;
 * - o login e o perfil não mudam depois do cadastro;
 * - o hash da senha nunca sai na resposta (toJSON não o inclui).
 */
export class Usuario {
  readonly id: string;
  readonly login: string;
  readonly perfil: Perfil;
  readonly createdAt: Date;
  private _nome: string;
  private _email: string;
  private _senhaHash: string;
  private _updatedAt: Date;

  private constructor(props: UsuarioProps) {
    this.id = props.id;
    this.login = props.login;
    this.perfil = props.perfil;
    this.createdAt = props.createdAt;
    this._nome = props.nome;
    this._email = props.email;
    this._senhaHash = props.senhaHash;
    this._updatedAt = props.updatedAt;
  }

  /** Mesmo tratamento do cadastro, para buscar e comparar logins (ex.: na autenticação). */
  static normalizarLogin(login: string): string {
    return login.trim().toLowerCase();
  }

  static criar(props: CriarUsuarioProps): Usuario {
    const login = Usuario.normalizarLogin(props.login ?? '');
    if (!login) throw new DomainError('LOGIN_OBRIGATORIO', 'Usuário deve possuir um login.');
    if (!props.senhaHash) throw new DomainError('SENHA_OBRIGATORIA', 'Usuário deve possuir uma senha.');
    if (!Object.values(Perfil).includes(props.perfil)) {
      throw new DomainError('PERFIL_INVALIDO', 'Perfil de usuário inválido.');
    }

    const agora = new Date();
    return new Usuario({
      id: props.id ?? randomUUID(),
      nome: Usuario.validarNome(props.nome),
      email: Usuario.validarEmail(props.email),
      login,
      senhaHash: props.senhaHash,
      perfil: props.perfil,
      createdAt: agora,
      updatedAt: agora,
    });
  }

  /** Reconstrói uma instância a partir de dados já persistidos. */
  static reidratar(props: UsuarioProps): Usuario {
    return new Usuario(props);
  }

  get nome(): string {
    return this._nome;
  }
  get email(): string {
    return this._email;
  }
  get senhaHash(): string {
    return this._senhaHash;
  }
  get updatedAt(): Date {
    return this._updatedAt;
  }

  /** Edita nome e e-mail; troca a senha só se vier um novo hash. */
  alterar(dados: AlterarUsuarioProps): void {
    this._nome = Usuario.validarNome(dados.nome);
    this._email = Usuario.validarEmail(dados.email);
    if (dados.senhaHash) this._senhaHash = dados.senhaHash;
    this._updatedAt = new Date();
  }

  private static validarNome(nome: string): string {
    const limpo = nome?.trim();
    if (!limpo) throw new DomainError('NOME_OBRIGATORIO', 'Usuário deve possuir um nome.');
    return limpo;
  }

  private static validarEmail(email: string): string {
    const limpo = email?.trim().toLowerCase();
    if (!limpo) throw new DomainError('EMAIL_OBRIGATORIO', 'Usuário deve possuir um e-mail.');
    return limpo;
  }

  /** Formato devolvido pela API: sem a senha. */
  toJSON() {
    return {
      id: this.id,
      nome: this.nome,
      email: this.email,
      login: this.login,
      perfil: this.perfil,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}
