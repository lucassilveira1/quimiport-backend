// Controller das rotas de usuários. Uma instância por perfil: o mesmo código
// atende /administradores, /operadores e /despachantes.

import { Request, Response } from "express";
import { CriarUsuario } from "../../application/use-cases/usuario/CriarUsuario";
import { ListarUsuarios } from "../../application/use-cases/usuario/ListarUsuarios";
import { AtualizarUsuario } from "../../application/use-cases/usuario/AtualizarUsuario";
import { ExcluirUsuario } from "../../application/use-cases/usuario/ExcluirUsuario";
import { AutenticarUsuario } from "../../application/use-cases/usuario/AutenticarUsuario";
import { Perfil } from "../../domain/enums/Perfil";
import { IdParamsDTO } from "../dtos/common.dto";
import { AtualizarUsuarioDTO, AutenticacaoDTO, CriarUsuarioDTO, ListarUsuariosQueryDTO } from "../dtos/usuario.dto";
import { validated } from "../middlewares/validate";

export interface UsuarioControllerDeps {
  criarUsuario: CriarUsuario;
  listarUsuarios: ListarUsuarios;
  atualizarUsuario: AtualizarUsuario;
  excluirUsuario: ExcluirUsuario;
  autenticarUsuario: AutenticarUsuario;
}

export class UsuarioController {
  constructor(
    private readonly perfil: Perfil,
    /** Caminho base da rota, para o header Location (ex.: "/operadores"). */
    private readonly caminho: string,
    private readonly deps: UsuarioControllerDeps
  ) {}

  criar = async (_req: Request, res: Response): Promise<void> => {
    const dados = validated<CriarUsuarioDTO>(res, "body");
    const usuario = await this.deps.criarUsuario.executar(this.perfil, dados);
    res.status(201).location(`${this.caminho}/${usuario.id}`).json({ dados: usuario });
  };

  listar = async (_req: Request, res: Response): Promise<void> => {
    const { pagina, limite, login } = validated<ListarUsuariosQueryDTO>(res, "query");
    const { itens, total } = await this.deps.listarUsuarios.executar({ perfil: this.perfil, login, pagina, limite });
    res.json({ dados: itens, total, pagina, limite });
  };

  atualizar = async (_req: Request, res: Response): Promise<void> => {
    const { id } = validated<IdParamsDTO>(res, "params");
    const dados = validated<AtualizarUsuarioDTO>(res, "body");
    res.json({ dados: await this.deps.atualizarUsuario.executar(this.perfil, id, dados) });
  };

  excluir = async (_req: Request, res: Response): Promise<void> => {
    const { id } = validated<IdParamsDTO>(res, "params");
    await this.deps.excluirUsuario.executar(this.perfil, id);
    res.status(204).end();
  };

  autenticar = async (_req: Request, res: Response): Promise<void> => {
    const credenciais = validated<AutenticacaoDTO>(res, "body");
    const { token, expiraEm, usuario } = await this.deps.autenticarUsuario.executar(this.perfil, credenciais);
    res.json({ dados: { token, tipo: "Bearer", expiraEm, usuario } });
  };
}
