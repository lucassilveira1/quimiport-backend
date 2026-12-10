// Testes da autenticação (POST /.../autenticacao) e dos middlewares autenticar/autorizar.
import express from "express";
import jwt from "jsonwebtoken";
import request from "supertest";
import { Usuario } from "../../src/domain/entities/Usuario";
import { Perfil } from "../../src/domain/enums/Perfil";
import { autorizar, criarAutenticar, usuarioAutenticado } from "../../src/api/middlewares/autenticacao";
import { errorHandler } from "../../src/api/middlewares/errorHandler";
import { JwtTokenService } from "../../src/infra/security/JwtTokenService";
import {
  SEGREDO_JWT_TESTE,
  UsuarioRepositoryEmMemoria,
  criarAppDeTeste,
  senhaHasherDeTeste,
  tokenServiceDeTeste,
} from "./helpers";

const SENHA = "senhaSegura123";

async function cadastrar(repo: UsuarioRepositoryEmMemoria, perfil: Perfil, login: string) {
  return repo.criar(
    Usuario.criar({
      nome: `Usuário ${login}`,
      email: `${login}@quimiport.com.br`,
      login,
      senhaHash: await senhaHasherDeTeste.gerarHash(SENHA),
      perfil,
    })
  );
}

async function ambiente() {
  const usuarioRepository = new UsuarioRepositoryEmMemoria();
  const usuarios = {
    admin: await cadastrar(usuarioRepository, Perfil.ADMINISTRADOR, "admin"),
    operador: await cadastrar(usuarioRepository, Perfil.OPERADOR, "operador"),
    despachante: await cadastrar(usuarioRepository, Perfil.DESPACHANTE, "despachante"),
  };
  return { app: criarAppDeTeste({ usuarioRepository }), usuarioRepository, usuarios };
}

describe.each([
  ["/administradores/autenticacao", "admin", Perfil.ADMINISTRADOR],
  ["/operadores/autenticacao", "operador", Perfil.OPERADOR],
  ["/despachantes/autenticacao", "despachante", Perfil.DESPACHANTE],
] as const)("POST %s", (rota, login, perfil) => {
  it("com login e senha certos devolve um JWT com id e perfil (200)", async () => {
    const { app, usuarios } = await ambiente();
    const res = await request(app).post(rota).send({ login, senha: SENHA });

    expect(res.status).toBe(200);
    expect(res.body.dados).toMatchObject({ tipo: "Bearer", expiraEm: 8 * 60 * 60 });
    expect(res.body.dados.usuario).toMatchObject({ id: usuarios[login].id, login, perfil });
    expect(JSON.stringify(res.body.dados.usuario)).not.toMatch(/senha/i);

    const payload = jwt.verify(res.body.dados.token, SEGREDO_JWT_TESTE) as jwt.JwtPayload;
    expect(payload).toMatchObject({ id: usuarios[login].id, perfil, login, nome: `Usuário ${login}` });
    expect(payload.exp! - payload.iat!).toBe(8 * 60 * 60);
    expect(payload).not.toHaveProperty("senha");
    expect(payload).not.toHaveProperty("senhaHash");
  });

  it("aceita o login com outra caixa e espaços nas pontas", async () => {
    const { app } = await ambiente();
    const res = await request(app).post(rota).send({ login: `  ${login.toUpperCase()} `, senha: SENHA });
    expect(res.status).toBe(200);
  });

  it("senha errada → 401 CREDENCIAIS_INVALIDAS", async () => {
    const { app } = await ambiente();
    const res = await request(app).post(rota).send({ login, senha: "senhaErrada" });

    expect(res.status).toBe(401);
    expect(res.body.erro).toEqual({ codigo: "CREDENCIAIS_INVALIDAS", mensagem: "Login ou senha inválidos." });
    expect(res.headers["www-authenticate"]).toMatch(/^Bearer/);
  });

  it("login inexistente → mesma resposta da senha errada (401)", async () => {
    const { app } = await ambiente();
    const res = await request(app).post(rota).send({ login: "nao.existe", senha: SENHA });
    expect(res.status).toBe(401);
    expect(res.body.erro.codigo).toBe("CREDENCIAIS_INVALIDAS");
  });

  it("usuário de outro perfil não entra por esta rota (401)", async () => {
    const { app } = await ambiente();
    const outro = login === "operador" ? "despachante" : "operador";
    const res = await request(app).post(rota).send({ login: outro, senha: SENHA });
    expect(res.status).toBe(401);
    expect(res.body.erro.codigo).toBe("CREDENCIAIS_INVALIDAS");
  });

  it("sem login ou senha → 400", async () => {
    const { app } = await ambiente();
    const res = await request(app).post(rota).send({});
    expect(res.status).toBe(400);
    expect(res.body.erro.detalhes.map((d: { campo: string }) => d.campo).sort()).toEqual(["login", "senha"]);
  });
});

describe("Middlewares autenticar e autorizar", () => {
  /** App mínimo com uma rota protegida, como a proteção das rotas vai usar. */
  async function appProtegido(...perfis: Perfil[]) {
    const { usuarioRepository, usuarios } = await ambiente();
    const app = express();
    app.get(
      "/protegida",
      criarAutenticar(tokenServiceDeTeste, usuarioRepository),
      autorizar(...perfis),
      (_req, res) => {
        res.json({ usuario: usuarioAutenticado(res) });
      }
    );
    app.use(errorHandler);
    const tokenDe = (u: Usuario) =>
      tokenServiceDeTeste.gerar({ id: u.id, perfil: u.perfil, login: u.login, nome: u.nome }).token;
    return { app, usuarios, usuarioRepository, tokenDe };
  }

  it("token válido de perfil permitido passa e expõe o usuário em res.locals (200)", async () => {
    const { app, usuarios, tokenDe } = await appProtegido(Perfil.OPERADOR, Perfil.ADMINISTRADOR);
    const res = await request(app).get("/protegida").set("Authorization", `Bearer ${tokenDe(usuarios.operador)}`);

    expect(res.status).toBe(200);
    expect(res.body.usuario).toEqual({
      id: usuarios.operador.id,
      perfil: "operador",
      login: "operador",
      nome: "Usuário operador",
    });
  });

  it("perfil fora da lista → 403 ACESSO_NEGADO", async () => {
    const { app, usuarios, tokenDe } = await appProtegido(Perfil.OPERADOR, Perfil.ADMINISTRADOR);
    const res = await request(app).get("/protegida").set("Authorization", `Bearer ${tokenDe(usuarios.despachante)}`);

    expect(res.status).toBe(403);
    expect(res.body.erro.codigo).toBe("ACESSO_NEGADO");
  });

  it("sem header Authorization → 401 NAO_AUTENTICADO", async () => {
    const { app } = await appProtegido(Perfil.OPERADOR);
    const res = await request(app).get("/protegida");

    expect(res.status).toBe(401);
    expect(res.body.erro.codigo).toBe("NAO_AUTENTICADO");
    expect(res.headers["www-authenticate"]).toMatch(/^Bearer/);
  });

  it.each([
    ["sem o prefixo Bearer", (t: string) => t],
    ["Basic em vez de Bearer", (t: string) => `Basic ${t}`],
  ])("header %s → 401 NAO_AUTENTICADO", async (_caso, montar) => {
    const { app, usuarios, tokenDe } = await appProtegido(Perfil.OPERADOR);
    const res = await request(app).get("/protegida").set("Authorization", montar(tokenDe(usuarios.operador)));
    expect(res.status).toBe(401);
    expect(res.body.erro.codigo).toBe("NAO_AUTENTICADO");
  });

  it("aceita 'bearer' em minúsculas", async () => {
    const { app, usuarios, tokenDe } = await appProtegido(Perfil.OPERADOR);
    const res = await request(app).get("/protegida").set("Authorization", `bearer ${tokenDe(usuarios.operador)}`);
    expect(res.status).toBe(200);
  });

  it("token assinado com outra chave → 401 TOKEN_INVALIDO", async () => {
    const { app, usuarios } = await appProtegido(Perfil.OPERADOR);
    const falso = new JwtTokenService("outra-chave").gerar({ ...usuarios.operador.toJSON() }).token;
    const res = await request(app).get("/protegida").set("Authorization", `Bearer ${falso}`);

    expect(res.status).toBe(401);
    expect(res.body.erro.codigo).toBe("TOKEN_INVALIDO");
  });

  it("token com perfil adulterado no payload → 401", async () => {
    const { app, usuarios, tokenDe } = await appProtegido(Perfil.ADMINISTRADOR);
    const [cabecalho, , assinatura] = tokenDe(usuarios.despachante).split(".");
    const payload = Buffer.from(
      JSON.stringify({ id: usuarios.despachante.id, perfil: "administrador", login: "despachante" })
    ).toString("base64url");

    const res = await request(app).get("/protegida").set("Authorization", `Bearer ${cabecalho}.${payload}.${assinatura}`);
    expect(res.status).toBe(401);
  });

  it('token "alg: none" (sem assinatura) → 401', async () => {
    const { app, usuarios } = await appProtegido(Perfil.OPERADOR);
    const semAssinatura = jwt.sign({ id: usuarios.operador.id, perfil: "operador" }, "", { algorithm: "none" });
    const res = await request(app).get("/protegida").set("Authorization", `Bearer ${semAssinatura}`);
    expect(res.status).toBe(401);
  });

  it("token expirado → 401 TOKEN_EXPIRADO", async () => {
    const { app, usuarios } = await appProtegido(Perfil.OPERADOR);
    const expirado = jwt.sign(
      { id: usuarios.operador.id, perfil: "operador", exp: Math.floor(Date.now() / 1000) - 60 },
      SEGREDO_JWT_TESTE
    );
    const res = await request(app).get("/protegida").set("Authorization", `Bearer ${expirado}`);

    expect(res.status).toBe(401);
    expect(res.body.erro.codigo).toBe("TOKEN_EXPIRADO");
  });

  it("usuário excluído depois do login perde o acesso na hora (401)", async () => {
    const { app, usuarios, usuarioRepository, tokenDe } = await appProtegido(Perfil.OPERADOR);
    const token = tokenDe(usuarios.operador);
    await usuarioRepository.excluir(usuarios.operador.id);

    const res = await request(app).get("/protegida").set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(401);
    expect(res.body.erro.codigo).toBe("TOKEN_INVALIDO");
  });

  it("autorizar sem o autenticar antes falha fechado (401)", async () => {
    const app = express();
    app.get("/sem-autenticar", autorizar(Perfil.OPERADOR), (_req, res) => {
      res.json({ ok: true });
    });
    app.use(errorHandler);

    const res = await request(app).get("/sem-autenticar");
    expect(res.status).toBe(401);
  });

  it("o token do login serve no middleware (fluxo completo)", async () => {
    const { app: api, usuarioRepository } = await ambiente();
    const login = await request(api).post("/operadores/autenticacao").send({ login: "operador", senha: SENHA });

    const protegido = express();
    protegido.get("/protegida", criarAutenticar(tokenServiceDeTeste, usuarioRepository), autorizar(Perfil.OPERADOR), (_req, res) => {
      res.json({ ok: true });
    });
    protegido.use(errorHandler);

    const res = await request(protegido).get("/protegida").set("Authorization", `Bearer ${login.body.dados.token}`);
    expect(res.status).toBe(200);
  });
});
