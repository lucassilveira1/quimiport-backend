import { PAGINAS, caminhoPara, paginaInicial, paginasDoMenu, podeAlterar } from "./permissoes";

const titulos = (perfil: Parameters<typeof paginasDoMenu>[0]) => paginasDoMenu(perfil).map((p) => p.titulo);

describe("permissões por perfil", () => {
  it("despachante só vê páginas de consulta", () => {
    expect(titulos("despachante")).toEqual(["Cargas", "Produtos químicos"]);
    expect(podeAlterar("despachante")).toBe(false);
  });

  it("operador e administrador veem tudo", () => {
    const todas = ["Cargas", "Registrar carga", "Produtos químicos", "Administração"];
    expect(titulos("operador")).toEqual(todas);
    expect(titulos("administrador")).toEqual(todas);
    expect(podeAlterar("operador")).toBe(true);
  });

  it("sem usuário, nenhum item", () => {
    expect(paginasDoMenu(undefined)).toEqual([]);
    expect(paginaInicial(undefined)).toBe("/login");
  });

  it("monta caminho com parâmetro", () => {
    expect(caminhoPara(PAGINAS.statusCarga, { id: "abc" })).toBe("/cargas/abc/status");
  });
});
