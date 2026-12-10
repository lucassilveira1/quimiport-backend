// Rotas de usuários: /administradores, /operadores e /despachantes.
// Administradores não têm POST: o primeiro é criado pelo seed (npm run db:seed).
//
// TODO (Amanda, proteção das rotas): usar os middlewares de ../middlewares/autenticacao.ts:
// - /administradores: só administrador;
// - POST /operadores: só administrador;
// - POST /despachantes: operador ou administrador.
import { Router } from "express";
import { UsuarioController } from "../controllers/UsuarioController";
import { idParamsSchema } from "../dtos/common.dto";
import {
  atualizarUsuarioSchema,
  autenticacaoSchema,
  criarUsuarioSchema,
  listarUsuariosQuerySchema,
} from "../dtos/usuario.dto";
import { asyncHandler } from "../middlewares/asyncHandler";
import { validate } from "../middlewares/validate";

export interface OpcoesRotasUsuario {
  /** false em /administradores (não há rota de cadastro de administrador). */
  permitirCadastro: boolean;
}

export function usuarioRoutes(controller: UsuarioController, { permitirCadastro }: OpcoesRotasUsuario): Router {
  const router = Router();
  const params = idParamsSchema;

  // Pública: é aqui que se obtém o token.
  router.post("/autenticacao", validate({ body: autenticacaoSchema }), asyncHandler(controller.autenticar));

  if (permitirCadastro) {
    router.post("/", validate({ body: criarUsuarioSchema }), asyncHandler(controller.criar));
  }
  router.get("/", validate({ query: listarUsuariosQuerySchema }), asyncHandler(controller.listar));
  router.put("/:id", validate({ params, body: atualizarUsuarioSchema }), asyncHandler(controller.atualizar));
  router.delete("/:id", validate({ params }), asyncHandler(controller.excluir));

  return router;
}
