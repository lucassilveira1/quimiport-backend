// Testes de integração das rotas de usuários, com o Postgres de verdade.
// Rodar com: npm run test:integration (precisa do banco no ar: docker compose up -d db)
import request from "supertest";
import { eq, like } from "drizzle-orm";
import { createApp } from "../../src/api/app";
import { ProdutoRepositoryImpl } from "../../src/infra/repositories/ProdutoRepositoryImpl";
import { CargaRepositoryImpl } from "../../src/infra/repositories/CargaRepositoryImpl";
import { ClasseRiscoRepositoryImpl } from "../../src/infra/repositories/ClasseRiscoRepositoryImpl";
import { GrupoCompatibilidadeRepositoryImpl } from "../../src/infra/repositories/GrupoCompatibilidadeRepositoryImpl";
import { ResponsavelTecnicoRepositoryImpl } from "../../src/infra/repositories/ResponsavelTecnicoRepositoryImpl";
import { UsuarioRepositoryImpl } from "../../src/infra/repositories/UsuarioRepositoryImpl";
import { BcryptSenhaHasher } from "../../src/infra/security/BcryptSenhaHasher";
import { JwtTokenService } from "../../src/infra/security/JwtTokenService";
import { db } from "../../src/infra/database";
import { usuario } from "../../src/infra/database/schema";

const app = createApp({
  produtoRepository: new ProdutoRepositoryImpl(),
  cargaRepository: new CargaRepositoryImpl(),
  classeRiscoRepository: new ClasseRiscoRepositoryImpl(),
  grupoCompatibilidadeRepository: new GrupoCompatibilidadeRepositoryImpl(),
  responsavelTecnicoRepository: new ResponsavelTecnicoRepositoryImpl(),
  usuarioRepository: new UsuarioRepositoryImpl(),
  senhaHasher: new BcryptSenhaHasher(4),
  tokenService: new JwtTokenService("segredo-de-teste"),
});

// Prefixo único por execução: os testes só enxergam e apagam os próprios usuários.
const PREFIXO = `it${Date.now().toString(36)}`;
const loginDe = (nome: string) => `${PREFIXO}.${nome}`;

const novoUsuario = (nome: string) => ({
  nome: `Teste ${nome}`,
  email: `${nome}@teste.quimiport.local`,
  login: loginDe(nome),
  senha: "senhaSegura123",
});

afterAll(async () => {
  await db.delete(usuario).where(like(usuario.login, `${PREFIXO}.%`));
  await db.$client.end();
});

describe("Integração - usuários", () => {
  it("cadastra operador e grava só o hash bcrypt no banco", async () => {
    const res = await request(app).post("/operadores").send(novoUsuario("op1"));
    expect(res.status).toBe(201);

    const [linha] = await db.select().from(usuario).where(eq(usuario.id, res.body.dados.id));
    expect(linha).toMatchObject({ login: loginDe("op1"), perfil: "operador" });
    expect(linha.senhaHash).toMatch(/^\$2[aby]\$04\$/);
    expect(linha.senhaHash).not.toContain("senhaSegura123");
  });

  it("o UNIQUE do banco garante login único entre perfis (409)", async () => {
    await request(app).post("/operadores").send(novoUsuario("dup"));
    const res = await request(app).post("/despachantes").send({ ...novoUsuario("dup"), login: loginDe("DUP") });

    expect(res.status).toBe(409);
    expect(res.body.erro.codigo).toBe("LOGIN_JA_CADASTRADO");
  });

  it("dois cadastros simultâneos com o mesmo login: um 201 e um 409", async () => {
    const respostas = await Promise.all([
      request(app).post("/despachantes").send(novoUsuario("corrida")),
      request(app).post("/despachantes").send(novoUsuario("corrida")),
    ]);
    expect(respostas.map((r) => r.status).sort()).toEqual([201, 409]);
  });

  it("lista com paginação, filtro por login e total no banco", async () => {
    for (const nome of ["lista.a", "lista.b", "lista.c"]) {
      await request(app).post("/despachantes").send(novoUsuario(nome));
    }

    const res = await request(app)
      .get("/despachantes")
      .query({ login: `${PREFIXO}.lista`, pagina: 2, limite: 2 });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ total: 3, pagina: 2, limite: 2 });
    expect(res.body.dados.map((u: { login: string }) => u.login)).toEqual([loginDe("lista.c")]);
  });

  it("filtro trata % e _ como texto, não como curinga", async () => {
    const res = await request(app).get("/despachantes").query({ login: "%" });
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(0);
  });

  it("edita (com troca de senha) e exclui", async () => {
    const { body } = await request(app).post("/operadores").send(novoUsuario("editar"));
    const id = body.dados.id;
    const [antes] = await db.select().from(usuario).where(eq(usuario.id, id));

    const put = await request(app)
      .put(`/operadores/${id}`)
      .send({ nome: "Novo Nome", email: "novo@teste.quimiport.local", senha: "outraSenha789" });
    expect(put.status).toBe(200);

    const [depois] = await db.select().from(usuario).where(eq(usuario.id, id));
    expect(depois).toMatchObject({ nome: "Novo Nome", email: "novo@teste.quimiport.local" });
    expect(depois.senhaHash).not.toBe(antes.senhaHash);

    expect((await request(app).delete(`/operadores/${id}`)).status).toBe(204);
    expect(await db.select().from(usuario).where(eq(usuario.id, id))).toEqual([]);
  });
});
