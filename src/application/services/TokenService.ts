// Contrato para gerar e validar o token de acesso.
// Implementado com JWT em src/infra/security/JwtTokenService.ts.

import { Perfil } from "../../domain/enums/Perfil";

/** O que vai dentro do token (o front lê id e perfil para montar menu e rotas). */
export interface PayloadToken {
  id: string;
  perfil: Perfil;
  login: string;
  nome: string;
}

export interface TokenGerado {
  token: string;
  /** Validade em segundos a partir de agora. */
  expiraEm: number;
}

export interface TokenService {
  gerar(payload: PayloadToken): TokenGerado;
  /**
   * Valida assinatura e expiração. Lança DomainError TOKEN_EXPIRADO ou
   * TOKEN_INVALIDO se o token não servir.
   */
  verificar(token: string): PayloadToken;
}
