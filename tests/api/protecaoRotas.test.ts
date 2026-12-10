// Testes da proteção das rotas de usuário (autenticar + autorizar aplicados nas rotas).
import request from "supertest";
import { Usuario } from "../../src/domain/entities/Usuario";
import { Perfil } from "../../src/domain/enums/Perfil";
import {
  UsuarioRepositoryEmMemoria,
  criarAppDeTeste,
  senhaHasherDeTeste,
  tokenServiceDeTeste,
} from "./helpers";

async function cadastrar(repo: UsuarioRepositoryEmMemoria, perfil: Perfil, login: string) {
  return repo.criar(
    Usuario.criar({
      nome: `Usuário ${login}`,
      email: `${login}@quimiport.com.br`,
      login,
      senhaHash: await senhaHasherDeTeste.gerarHash("senhaSegura123"),
      perfil,
    })
  );
}

async function ambiente() {
  const usuarioRepository = new UsuarioRepositoryEmMemoria();
  const admin = await cadastrar(usuarioRepository, Perfil.ADMINISTRADOR, "admin");
  const operador = await cadastrar(usuarioRepository, Perfil.OPERADOR, "operador");
  const despachante = await cadastrar(usuarioRepository, Perfil.DESPACHANTE, "despachante");

  const bearer = (u: Usuario) =>
    `Bearer ${tokenServiceDeTeste.gerar({ id: u.id, perfil: u.perfil, login: u.login, nome: u.nome }).token}`;

  return {
    app: criarAppDeTeste({ usuarioRepository }),
    tokens: { admin: bearer(admin), operador: bearer(operador), despachante: bearer(despachante) },
  };
}

const ID = "6f1c2d3e-4b5a-4c6d-8e7f-9a0b1c2d3e4f";

describe("Proteção das rotas de usuário", () => {
  it.each(["/administradores", "/operadores", "/despachantes"])("GET %s sem token → 401", async (rota) => {
    const { app } = await ambiente();
    const res = await request(app).get(rota);
    expect(res.status).toBe(401);
    expect(res.body.erro.codigo).toBe("NAO_AUTENTICADO");
  });

  it.each(["/administradores", "/operadores", "/despachantes"])(
    "GET %s: só administrador lista (operador → 403, admin → 200)",
    async (rota) => {
      const { app, tokens } = await ambiente();

      const negado = await request(app).get(rota).set("Authorization", tokens.operador);
      expect(negado.status).toBe(403);
      expect(negado.body.erro.codigo).toBe("ACESSO_NEGADO");

      const ok = await request(app).get(rota).set("Authorization", tokens.admin);
      expect(ok.status).toBe(200);
    }
  );

  it("POST /operadores: só administrador cadastra", async () => {
    const { app, tokens } = await ambiente();

    expect((await request(app).post("/operadores").send({})).status).toBe(401);
    expect((await request(app).post("/operadores").set("Authorization", tokens.operador).send({})).status).toBe(403);
    expect((await request(app).post("/operadores").set("Authorization", tokens.despachante).send({})).status).toBe(403);

    // o administrador passa pela autorização e só então esbarra na validação do corpo vazio
    expect((await request(app).post("/operadores").set("Authorization", tokens.admin).send({})).status).toBe(400);
  });

  it("POST /despachantes: operador e administrador cadastram, despachante não", async () => {
    const { app, tokens } = await ambiente();

    expect((await request(app).post("/despachantes").send({})).status).toBe(401);
    expect((await request(app).post("/despachantes").set("Authorization", tokens.despachante).send({})).status).toBe(403);

    expect((await request(app).post("/despachantes").set("Authorization", tokens.operador).send({})).status).toBe(400);
    expect((await request(app).post("/despachantes").set("Authorization", tokens.admin).send({})).status).toBe(400);
  });

  it.each(["put", "delete"] as const)("%s /operadores/:id: operador → 403", async (metodo) => {
    const { app, tokens } = await ambiente();
    const res = await request(app)[metodo](`/operadores/${ID}`).set("Authorization", tokens.operador);
    expect(res.status).toBe(403);
  });

  it.each(["/administradores", "/operadores", "/despachantes"])(
    "POST %s/autenticacao continua pública (sem token não dá 401)",
    async (base) => {
      const { app } = await ambiente();
      const res = await request(app).post(`${base}/autenticacao`).send({});
      expect(res.status).toBe(400); // erro de validação do corpo, não de autenticação
    }
  );
});