// Middlewares de autenticação e autorização.
//
// Uso nas rotas (o `autenticar` é criado no app.ts, com o tokenService e o usuarioRepository):
//   router.post("/", autenticar, autorizar(Perfil.OPERADOR, Perfil.ADMINISTRADOR), ...)
//   router.use(autenticar)                     // todas as rotas do router exigem login
//
// - autenticar: exige "Authorization: Bearer <token>", valida o token e confere se o
//   usuário ainda existe (excluído → o token deixa de valer na hora). Sem token ou com
//   token inválido/expirado → 401. Deixa o usuário em res.locals.usuario.
// - autorizar(...perfis): depois do autenticar; perfil fora da lista → 403.
import { NextFunction, Request, RequestHandler, Response } from "express";
import { UsuarioRepository } from "../../application/repositories/UsuarioRepository";
import { PayloadToken, TokenService } from "../../application/services/TokenService";
import { Perfil } from "../../domain/enums/Perfil";
import { DomainError } from "../../domain/errors/DomainError";

/** Usuário da requisição, como o `autenticar` deixa em res.locals.usuario. */
export type UsuarioAutenticado = PayloadToken;

export function usuarioAutenticado(res: Response): UsuarioAutenticado | undefined {
  return res.locals.usuario;
}

function lerToken(req: Request): string | null {
  const [tipo, token] = (req.headers.authorization ?? "").trim().split(/\s+/);
  return tipo?.toLowerCase() === "bearer" && token ? token : null;
}

export function criarAutenticar(tokenService: TokenService, usuarioRepository: UsuarioRepository): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    const token = lerToken(req);
    if (!token) {
      return next(
        new DomainError("NAO_AUTENTICADO", "É preciso estar autenticado. Envie o header Authorization: Bearer <token>.")
      );
    }

    let payload: PayloadToken;
    try {
      payload = tokenService.verificar(token);
    } catch (err) {
      return next(err);
    }

    usuarioRepository
      .buscarPorId(payload.id)
      .then((usuario) => {
        // Excluído depois do login, ou o perfil não bate: o token não vale mais.
        if (!usuario || usuario.perfil !== payload.perfil) {
          throw new DomainError("TOKEN_INVALIDO", "Token de acesso inválido.");
        }
        const atual: UsuarioAutenticado = { id: usuario.id, perfil: usuario.perfil, login: usuario.login, nome: usuario.nome };
        res.locals.usuario = atual;
        next();
      })
      .catch(next);
  };
}

export function autorizar(...perfis: Perfil[]): RequestHandler {
  return (_req: Request, res: Response, next: NextFunction) => {
    const usuario = usuarioAutenticado(res);
    if (!usuario) {
      // autorizar usado sem o autenticar antes: falha fechada.
      return next(new DomainError("NAO_AUTENTICADO", "É preciso estar autenticado."));
    }
    if (!perfis.includes(usuario.perfil)) {
      return next(new DomainError("ACESSO_NEGADO", "Seu perfil não tem permissão para esta operação."));
    }
    next();
  };
}
