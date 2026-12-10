// Token de acesso em JWT, assinado com HS256 e a chave JWT_SECRET.
import jwt from "jsonwebtoken";
import { PayloadToken, TokenGerado, TokenService } from "../../application/services/TokenService";
import { Perfil } from "../../domain/enums/Perfil";
import { DomainError } from "../../domain/errors/DomainError";

const ALGORITMO = "HS256";

export class JwtTokenService implements TokenService {
  constructor(
    private readonly segredo: string,
    /** Validade do token em segundos (padrão: 8 horas, um turno de trabalho). */
    private readonly validadeSegundos = 8 * 60 * 60
  ) {
    if (!segredo) throw new Error("JwtTokenService: a chave de assinatura (JWT_SECRET) é obrigatória.");
  }

  gerar({ id, perfil, login, nome }: PayloadToken): TokenGerado {
    const token = jwt.sign({ id, perfil, login, nome }, this.segredo, {
      algorithm: ALGORITMO,
      expiresIn: this.validadeSegundos,
    });
    return { token, expiraEm: this.validadeSegundos };
  }

  verificar(token: string): PayloadToken {
    let payload: jwt.JwtPayload | string;
    try {
      // algorithms fixo: recusa tokens "alg: none" ou assinados com outro algoritmo.
      payload = jwt.verify(token, this.segredo, { algorithms: [ALGORITMO] });
    } catch (err) {
      if (err instanceof jwt.TokenExpiredError) {
        throw new DomainError("TOKEN_EXPIRADO", "Token de acesso expirado. Faça login novamente.");
      }
      throw new DomainError("TOKEN_INVALIDO", "Token de acesso inválido.");
    }

    if (
      typeof payload !== "object" ||
      typeof payload.id !== "string" ||
      !Object.values(Perfil).includes(payload.perfil)
    ) {
      throw new DomainError("TOKEN_INVALIDO", "Token de acesso inválido.");
    }
    return { id: payload.id, perfil: payload.perfil, login: payload.login, nome: payload.nome };
  }
}
