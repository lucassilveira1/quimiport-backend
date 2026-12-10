import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AppRotas } from "./AppRotas";
import { renderizarApp, tokenFalso } from "../test/utils";
import { salvarToken } from "../services/token";
import * as authService from "../services/authService";

function logarComo(perfil: string) {
  salvarToken(tokenFalso({ id: "u1", perfil, login: "teste", exp: Math.floor(Date.now() / 1000) + 3600 }));
}

describe("rotas e RotaProtegida", () => {
  it("sem login, manda para a tela de login", () => {
    renderizarApp(<AppRotas />, "/cargas");
    expect(screen.getByRole("heading", { name: "Entrar" })).toBeInTheDocument();
  });

  it("despachante não abre a página de registrar carga", () => {
    logarComo("despachante");
    renderizarApp(<AppRotas />, "/cargas/nova");
    expect(screen.getByRole("heading", { name: "Acesso negado" })).toBeInTheDocument();
  });

  it("menu do despachante não mostra Administração", () => {
    logarComo("despachante");
    renderizarApp(<AppRotas />, "/cargas");
    const menu = screen.getByRole("navigation", { name: "Menu principal" });
    expect(within(menu).getByRole("link", { name: "Cargas" })).toBeInTheDocument();
    expect(within(menu).queryByRole("link", { name: "Administração" })).not.toBeInTheDocument();
  });

  it("operador abre a administração", () => {
    logarComo("operador");
    renderizarApp(<AppRotas />, "/administracao");
    expect(screen.getByRole("heading", { name: "Administração" })).toBeInTheDocument();
  });

  it("login leva de volta para a página pedida", async () => {
    const user = userEvent.setup();
    vi.spyOn(authService, "autenticar").mockResolvedValue(
      tokenFalso({ id: "u9", perfil: "operador", login: "ana", exp: Math.floor(Date.now() / 1000) + 3600 }),
    );
    renderizarApp(<AppRotas />, "/produtos");

    await user.type(screen.getByLabelText(/Login/), "ana");
    await user.type(screen.getByLabelText(/Senha/), "123");
    await user.click(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByRole("heading", { name: "Produtos químicos" })).toBeInTheDocument();
    expect(authService.autenticar).toHaveBeenCalledWith({ login: "ana", senha: "123", perfil: "operador" });
  });

  it("login valida campos vazios sem chamar a API", async () => {
    const user = userEvent.setup();
    const spy = vi.spyOn(authService, "autenticar");
    renderizarApp(<AppRotas />, "/login");
    await user.click(screen.getByRole("button", { name: "Entrar" }));
    expect(screen.getByText("Informe o login.")).toBeInTheDocument();
    expect(spy).not.toHaveBeenCalled();
  });
});
