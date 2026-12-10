// Testes HTTP das rotas de usuários: /administradores, /operadores e /despachantes.
import express, { Express } from "express";
import request from "supertest";
import bcrypt from "bcryptjs";
import { Usuario } from "../../src/domain/entities/Usuario";
import { Perfil } from "../../src/domain/enums/Perfil";
import {
  UsuarioRepositoryEmMemoria,
  criarAppDeTeste,
  senhaHasherDeTeste,
  tokenServiceDeTeste,
} from "./helpers";


const ID_INEXISTENTE = "6f1c2d3e-4b5a-4c6d-8e7f-9a0b1c2d3e4f";

const novoUsuario = (login = "ana.souza") => ({
  nome: "Ana Souza",
  email: "ana.souza@quimiport.com.br",
  login,
  senha: "senhaSegura123",
});

function comAdministrador(app: Express, repo: UsuarioRepositoryEmMemoria): Express {
  const wrapper = express();
  wrapper.use(async (req, _res, next) => {
    try {
      let admin = [...repo.usuarios.values()].find((u) => u.perfil === Perfil.ADMINISTRADOR);
      if (!admin) admin = await cadastrarDireto(repo, Perfil.ADMINISTRADOR, "admin.auto");
      const { token } = tokenServiceDeTeste.gerar({
        id: admin.id,
        perfil: admin.perfil,
        login: admin.login,
        nome: admin.nome,
      });
      req.headers.authorization = `Bearer ${token}`;
      next();
    } catch (erro) {
      next(erro);
    }
  });
  wrapper.use(app);
  return wrapper;
}

function criarAmbiente() {
  const usuarioRepository = new UsuarioRepositoryEmMemoria();
  const app = comAdministrador(criarAppDeTeste({ usuarioRepository }), usuarioRepository);
  return { app, usuarioRepository };
}

/** Grava um usuário direto no repositório (ex.: administradores, que não têm POST). */
async function cadastrarDireto(repo: UsuarioRepositoryEmMemoria, perfil: Perfil, login: string) {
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

describe.each([
  ["/operadores", Perfil.OPERADOR, "Operador"],
  ["/despachantes", Perfil.DESPACHANTE, "Despachante"],
])("API - %s", (rota, perfil, nomePerfil) => {
  describe(`POST ${rota}`, () => {
    it("cadastra (201) com o perfil da rota e sem devolver a senha", async () => {
      const { app } = criarAmbiente();
      const res = await request(app).post(rota).send(novoUsuario());

      expect(res.status).toBe(201);
      expect(res.headers.location).toBe(`${rota}/${res.body.dados.id}`);
      expect(res.body.dados).toEqual({
        id: expect.any(String),
        nome: "Ana Souza",
        email: "ana.souza@quimiport.com.br",
        login: "ana.souza",
        perfil,
        createdAt: expect.any(String),
        updatedAt: expect.any(String),
      });
      expect(JSON.stringify(res.body)).not.toMatch(/senha/i);
    });

    it("guarda a senha como hash bcrypt, nunca em texto puro", async () => {
      const { app, usuarioRepository } = criarAmbiente();
      const res = await request(app).post(rota).send(novoUsuario());

      const salvo = await usuarioRepository.buscarPorId(res.body.dados.id);
      expect(salvo!.senhaHash).not.toBe("senhaSegura123");
      expect(salvo!.senhaHash).toMatch(/^\$2[aby]\$/);
      expect(await bcrypt.compare("senhaSegura123", salvo!.senhaHash)).toBe(true);
    });

    it("grava o login em minúsculas e sem espaços nas pontas", async () => {
      const { app } = criarAmbiente();
      const res = await request(app).post(rota).send(novoUsuario("  Ana.Souza "));
      expect(res.status).toBe(201);
      expect(res.body.dados.login).toBe("ana.souza");
    });

    it("recusa login repetido (409), mesmo com outra caixa", async () => {
      const { app } = criarAmbiente();
      await request(app).post(rota).send(novoUsuario("ana.souza"));
      const res = await request(app).post(rota).send(novoUsuario("ANA.SOUZA"));

      expect(res.status).toBe(409);
      expect(res.body.erro.codigo).toBe("LOGIN_JA_CADASTRADO");
    });

    it("recusa login já usado por outro perfil (409): o login é único no sistema", async () => {
      const { app, usuarioRepository } = criarAmbiente();
      await cadastrarDireto(usuarioRepository, Perfil.ADMINISTRADOR, "ana.souza");

      const res = await request(app).post(rota).send(novoUsuario("ana.souza"));
      expect(res.status).toBe(409);
    });

    it("exige nome, email, login e senha (400, lista todos os campos)", async () => {
      const { app } = criarAmbiente();
      const res = await request(app).post(rota).send({});

      expect(res.status).toBe(400);
      expect(res.body.erro.codigo).toBe("DADOS_INVALIDOS");
      expect(res.body.erro.detalhes.map((d: { campo: string }) => d.campo).sort()).toEqual([
        "email",
        "login",
        "nome",
        "senha",
      ]);
    });

    it.each([
      ["email inválido", { email: "nao-e-email" }, "email"],
      ["senha curta", { senha: "1234567" }, "senha"],
      ["senha acima de 72 bytes", { senha: "a".repeat(73) }, "senha"],
      ["login com espaço", { login: "ana souza" }, "login"],
      ["login com acento", { login: "joão" }, "login"],
      ["login curto", { login: "ab" }, "login"],
    ])("recusa %s (400)", async (_caso, extra, campo) => {
      const { app } = criarAmbiente();
      const res = await request(app).post(rota).send({ ...novoUsuario(), ...extra });

      expect(res.status).toBe(400);
      expect(res.body.erro.detalhes[0].campo).toBe(campo);
    });

    it("não aceita perfil nem id no corpo (400)", async () => {
      const { app } = criarAmbiente();
      const res = await request(app)
        .post(rota)
        .send({ ...novoUsuario(), perfil: "administrador", id: ID_INEXISTENTE });

      expect(res.status).toBe(400);
      expect(res.body.erro.detalhes[0].campo).toBe("perfil, id");
    });
  });

  describe(`GET ${rota}`, () => {
    async function comUsuarios(...logins: string[]) {
      const ambiente = criarAmbiente();
      for (const login of logins) await request(ambiente.app).post(rota).send(novoUsuario(login));
      return ambiente;
    }

    it("lista só os usuários do perfil, ordenados por login, com paginação padrão (200)", async () => {
      const { app, usuarioRepository } = await comUsuarios("carla", "bruno", "ana");
      const outroPerfil = perfil === Perfil.OPERADOR ? Perfil.DESPACHANTE : Perfil.OPERADOR;
      await cadastrarDireto(usuarioRepository, outroPerfil, "de.outro.perfil");

      const res = await request(app).get(rota);

      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({ total: 3, pagina: 1, limite: 10 });
      expect(res.body.dados.map((u: { login: string }) => u.login)).toEqual(["ana", "bruno", "carla"]);
      expect(JSON.stringify(res.body)).not.toMatch(/senha/i);
    });

    it("pagina com ?pagina e ?limite; total conta todas as páginas", async () => {
      const { app } = await comUsuarios("ana", "bruno", "carla", "diego", "eva");

      const res = await request(app).get(rota).query({ pagina: 2, limite: 2 });

      expect(res.body).toMatchObject({ total: 5, pagina: 2, limite: 2 });
      expect(res.body.dados.map((u: { login: string }) => u.login)).toEqual(["carla", "diego"]);
    });

    it("página depois da última volta vazia (200)", async () => {
      const { app } = await comUsuarios("ana");
      const res = await request(app).get(rota).query({ pagina: 5 });
      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({ dados: [], total: 1 });
    });

    it("filtra por trecho do login, sem diferenciar maiúsculas", async () => {
      const { app } = await comUsuarios("ana.souza", "bruno.lima", "mariana");

      const res = await request(app).get(rota).query({ login: "ANA" });

      expect(res.body.total).toBe(2);
      expect(res.body.dados.map((u: { login: string }) => u.login)).toEqual(["ana.souza", "mariana"]);
    });

    it.each([
      [{ pagina: 0 }, "pagina"],
      [{ pagina: "abc" }, "pagina"],
      [{ limite: 101 }, "limite"],
      [{ limite: 1.5 }, "limite"],
    ])("recusa query inválida %j (400)", async (query, campo) => {
      const { app } = criarAmbiente();
      const res = await request(app).get(rota).query(query);
      expect(res.status).toBe(400);
      expect(res.body.erro.detalhes[0]).toMatchObject({ local: "query", campo });
    });
  });

  describe(`PUT ${rota}/:id`, () => {
    it("edita nome e email, sem mexer no login nem na senha (200)", async () => {
      const { app, usuarioRepository } = criarAmbiente();
      const { body } = await request(app).post(rota).send(novoUsuario());
      const hashAntes = (await usuarioRepository.buscarPorId(body.dados.id))!.senhaHash;

      const res = await request(app)
        .put(`${rota}/${body.dados.id}`)
        .send({ nome: "Ana Lima", email: "ana.lima@quimiport.com.br" });

      expect(res.status).toBe(200);
      expect(res.body.dados).toMatchObject({ nome: "Ana Lima", email: "ana.lima@quimiport.com.br", login: "ana.souza" });
      expect((await usuarioRepository.buscarPorId(body.dados.id))!.senhaHash).toBe(hashAntes);
    });

    it("troca a senha quando ela vem no corpo (guardada como hash)", async () => {
      const { app, usuarioRepository } = criarAmbiente();
      const { body } = await request(app).post(rota).send(novoUsuario());

      const res = await request(app)
        .put(`${rota}/${body.dados.id}`)
        .send({ nome: "Ana", email: "ana@quimiport.com.br", senha: "novaSenha456" });

      expect(res.status).toBe(200);
      expect(JSON.stringify(res.body)).not.toMatch(/senha/i);
      const salvo = await usuarioRepository.buscarPorId(body.dados.id);
      expect(await bcrypt.compare("novaSenha456", salvo!.senhaHash)).toBe(true);
    });

    it("não aceita trocar login (400)", async () => {
      const { app } = criarAmbiente();
      const { body } = await request(app).post(rota).send(novoUsuario());
      const res = await request(app)
        .put(`${rota}/${body.dados.id}`)
        .send({ nome: "Ana", email: "ana@quimiport.com.br", login: "outro" });
      expect(res.status).toBe(400);
    });

    it("exige nome e email (400)", async () => {
      const { app } = criarAmbiente();
      const { body } = await request(app).post(rota).send(novoUsuario());
      const res = await request(app).put(`${rota}/${body.dados.id}`).send({ senha: "novaSenha456" });
      expect(res.status).toBe(400);
    });

    it(`id inexistente → 404 "${nomePerfil} não encontrado."`, async () => {
      const { app } = criarAmbiente();
      const res = await request(app).put(`${rota}/${ID_INEXISTENTE}`).send({ nome: "X", email: "x@x.com" });

      expect(res.status).toBe(404);
      expect(res.body.erro).toEqual({ codigo: "USUARIO_NAO_ENCONTRADO", mensagem: `${nomePerfil} não encontrado.` });
    });

    it("id de usuário de outro perfil → 404", async () => {
      const { app, usuarioRepository } = criarAmbiente();
      const admin = await cadastrarDireto(usuarioRepository, Perfil.ADMINISTRADOR, "admin");

      const res = await request(app).put(`${rota}/${admin.id}`).send({ nome: "X", email: "x@x.com" });
      expect(res.status).toBe(404);
    });

    it("id que não é UUID → 400", async () => {
      const { app } = criarAmbiente();
      const res = await request(app).put(`${rota}/123`).send({ nome: "X", email: "x@x.com" });
      expect(res.status).toBe(400);
    });
  });

  describe(`DELETE ${rota}/:id`, () => {
    it("exclui (204) e o usuário some da listagem", async () => {
      const { app } = criarAmbiente();
      const { body } = await request(app).post(rota).send(novoUsuario());

      const res = await request(app).delete(`${rota}/${body.dados.id}`);
      expect(res.status).toBe(204);
      expect(res.text).toBe("");

      const lista = await request(app).get(rota);
      expect(lista.body.total).toBe(0);
    });

    it("libera o login para um novo cadastro", async () => {
      const { app } = criarAmbiente();
      const { body } = await request(app).post(rota).send(novoUsuario());
      await request(app).delete(`${rota}/${body.dados.id}`);

      const res = await request(app).post(rota).send(novoUsuario());
      expect(res.status).toBe(201);
    });

    it("id inexistente → 404", async () => {
      const { app } = criarAmbiente();
      const res = await request(app).delete(`${rota}/${ID_INEXISTENTE}`);
      expect(res.status).toBe(404);
    });

    it("id de usuário de outro perfil → 404 e não exclui", async () => {
      const { app, usuarioRepository } = criarAmbiente();
      const admin = await cadastrarDireto(usuarioRepository, Perfil.ADMINISTRADOR, "admin");

      const res = await request(app).delete(`${rota}/${admin.id}`);
      expect(res.status).toBe(404);
      expect(await usuarioRepository.buscarPorId(admin.id)).not.toBeNull();
    });
  });
});

describe("API - /administradores", () => {
  it("não tem rota de cadastro: POST /administradores → 404", async () => {
    const { app } = criarAmbiente();
    const res = await request(app).post("/administradores").send(novoUsuario());
    expect(res.status).toBe(404);
  });

  it("GET lista os administradores com paginação, sem senha (200)", async () => {
    const { app, usuarioRepository } = criarAmbiente();
    await cadastrarDireto(usuarioRepository, Perfil.ADMINISTRADOR, "admin");
    await cadastrarDireto(usuarioRepository, Perfil.ADMINISTRADOR, "admin2");
    await cadastrarDireto(usuarioRepository, Perfil.OPERADOR, "operador");

    const res = await request(app).get("/administradores").query({ limite: 1 });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ total: 2, pagina: 1, limite: 1 });
    expect(res.body.dados).toEqual([expect.objectContaining({ login: "admin", perfil: "administrador" })]);
    expect(JSON.stringify(res.body)).not.toMatch(/senha/i);
  });

  it("PUT edita nome e email (200)", async () => {
    const { app, usuarioRepository } = criarAmbiente();
    const admin = await cadastrarDireto(usuarioRepository, Perfil.ADMINISTRADOR, "admin");

    const res = await request(app)
      .put(`/administradores/${admin.id}`)
      .send({ nome: "Chefe do Terminal", email: "chefe@quimiport.com.br" });

    expect(res.status).toBe(200);
    expect(res.body.dados).toMatchObject({ nome: "Chefe do Terminal", email: "chefe@quimiport.com.br" });
  });

  it("PUT com id de operador → 404", async () => {
    const { app, usuarioRepository } = criarAmbiente();
    const operador = await cadastrarDireto(usuarioRepository, Perfil.OPERADOR, "operador");
    const res = await request(app).put(`/administradores/${operador.id}`).send({ nome: "X", email: "x@x.com" });
    expect(res.status).toBe(404);
    expect(res.body.erro.mensagem).toBe("Administrador não encontrado.");
  });

  it("DELETE exclui um administrador quando há outro (204)", async () => {
    const { app, usuarioRepository } = criarAmbiente();
    const admin = await cadastrarDireto(usuarioRepository, Perfil.ADMINISTRADOR, "admin");
    await cadastrarDireto(usuarioRepository, Perfil.ADMINISTRADOR, "admin2");

    const res = await request(app).delete(`/administradores/${admin.id}`);
    expect(res.status).toBe(204);
  });

  it("DELETE do último administrador é recusado (409)", async () => {
    const { app, usuarioRepository } = criarAmbiente();
    const admin = await cadastrarDireto(usuarioRepository, Perfil.ADMINISTRADOR, "admin");

    const res = await request(app).delete(`/administradores/${admin.id}`);

    expect(res.status).toBe(409);
    expect(res.body.erro.codigo).toBe("ULTIMO_ADMINISTRADOR");
    expect(await usuarioRepository.buscarPorId(admin.id)).not.toBeNull();
  });
});
