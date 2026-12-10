import { criarTokenMock, decodificarToken, tokenExpirado, usuarioDoToken } from "./token";
import { tokenFalso } from "../test/utils";

describe("token", () => {
  it("lê id e perfil do payload", () => {
    const token = tokenFalso({ id: "u1", perfil: "operador", login: "joao" });
    expect(usuarioDoToken(token)).toEqual({ id: "u1", perfil: "operador", login: "joao", nome: undefined });
  });

  it("recusa token sem perfil conhecido", () => {
    expect(decodificarToken(tokenFalso({ id: "u1", perfil: "aluno" }))).toBeNull();
    expect(decodificarToken("lixo")).toBeNull();
  });

  it("considera expirado quando exp já passou", () => {
    const exp = Math.floor(Date.now() / 1000) - 10;
    expect(tokenExpirado({ id: "u1", perfil: "operador", exp })).toBe(true);
    expect(usuarioDoToken(tokenFalso({ id: "u1", perfil: "operador", exp }))).toBeNull();
  });

  it("decodifica nomes com acento", () => {
    expect(usuarioDoToken(criarTokenMock("joão", "despachante"))?.login).toBe("joão");
  });
});
