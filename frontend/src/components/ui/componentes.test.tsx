import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BadgeStatus, Input, MensagemErro, Paginacao, Tabela, paginar } from ".";
import { ErroApi } from "../../services/ErroApi";
import { comTema } from "../../test/utils";

describe("componentes compartilhados", () => {
  it("Badge mostra o nome legível do status", () => {
    comTema(<BadgeStatus status="em_inspecao" />);
    expect(screen.getByText("Em inspeção")).toBeInTheDocument();
  });

  it("Input liga rótulo e erro", () => {
    comTema(<Input rotulo="Quantidade" erro="deve ser maior que zero" />);
    const campo = screen.getByLabelText("Quantidade");
    expect(campo).toHaveAttribute("aria-invalid", "true");
    expect(campo).toHaveAccessibleDescription("deve ser maior que zero");
  });

  it("MensagemErro mostra a mensagem da API e os detalhes", () => {
    const erro = new ErroApi(400, "DADOS_INVALIDOS", "Dados inválidos", [{ campo: "nome", mensagem: "nome é obrigatório" }]);
    comTema(<MensagemErro erro={erro} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Dados inválidos");
    expect(screen.getByText("nome é obrigatório")).toBeInTheDocument();
  });

  it("Tabela mostra texto de vazio", () => {
    comTema(<Tabela legenda="x" colunas={[{ chave: "a", titulo: "A" }]} dados={[]} chaveLinha={() => "1"} textoVazio="Nada aqui" />);
    expect(screen.getByText("Nada aqui")).toBeInTheDocument();
  });

  it("Paginação navega e desabilita nas pontas", async () => {
    const user = userEvent.setup();
    const onMudar = vi.fn();
    comTema(<Paginacao pagina={1} limite={10} total={25} onMudarPagina={onMudar} />);
    expect(screen.getByText("Página 1 de 3")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Página anterior" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Próxima página" }));
    expect(onMudar).toHaveBeenCalledWith(2);
  });

  it("paginar corta a página certa", () => {
    expect(paginar([1, 2, 3, 4, 5], 2, 2)).toEqual([3, 4]);
  });
});
