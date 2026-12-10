// Rotas de usuários: /administradores, /operadores e /despachantes.
// Administradores não têm POST: o primeiro é criado pelo seed (npm run db:seed).
//
// Proteção:
// - POST /autenticacao: pública (é onde se obtém o token);
// - POST /operadores: só administrador;
// - POST /despachantes: operador ou administrador;
// - listar, atualizar e excluir (em todos os perfis): só administrador.
import { RequestHandler, Router } from "express";
import { Perfil } from "../../domain/enums/Perfil";
import { UsuarioController } from "../controllers/UsuarioController";
import { idParamsSchema } from "../dtos/common.dto";
import {
  atualizarUsuarioSchema,
  autenticacaoSchema,
  criarUsuarioSchema,
  listarUsuariosQuerySchema,
} from "../dtos/usuario.dto";
import { asyncHandler } from "../middlewares/asyncHandler";
import { autorizar } from "../middlewares/autenticacao";
import { validate } from "../middlewares/validate";

export interface OpcoesRotasUsuario {
  /** Perfil dos usuários gerenciados por este router. */
  perfil: Perfil;
  /** false em /administradores (não há rota de cadastro de administrador). */
  permitirCadastro: boolean;
  /** Middleware que exige token válido (criado no app.ts). */
  autenticar: RequestHandler;
}

/** Quem pode cadastrar cada perfil. */
const QUEM_CADASTRA: Partial<Record<Perfil, Perfil[]>> = {
  [Perfil.OPERADOR]: [Perfil.ADMINISTRADOR],
  [Perfil.DESPACHANTE]: [Perfil.OPERADOR, Perfil.ADMINISTRADOR],
};

export function usuarioRoutes(
  controller: UsuarioController,
  { perfil, permitirCadastro, autenticar }: OpcoesRotasUsuario
): Router {
  const router = Router();
  const params = idParamsSchema;

  // Pública: é aqui que se obtém o token.
  router.post("/autenticacao", validate({ body: autenticacaoSchema }), asyncHandler(controller.autenticar));

  if (permitirCadastro) {
    const perfisQueCadastram = QUEM_CADASTRA[perfil] ?? [Perfil.ADMINISTRADOR];
    router.post(
      "/",
      autenticar,
      autorizar(...perfisQueCadastram),
      validate({ body: criarUsuarioSchema }),
      asyncHandler(controller.criar)
    );
  }

  const soAdministrador = [autenticar, autorizar(Perfil.ADMINISTRADOR)];

  router.get("/", ...soAdministrador, validate({ query: listarUsuariosQuerySchema }), asyncHandler(controller.listar));
  router.put(
    "/:id",
    ...soAdministrador,
    validate({ params, body: atualizarUsuarioSchema }),
    asyncHandler(controller.atualizar)
  );
  router.delete("/:id", ...soAdministrador, validate({ params }), asyncHandler(controller.excluir));

  return router;
}