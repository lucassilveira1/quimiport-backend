import { AxiosError, AxiosHeaders, type InternalAxiosRequestConfig } from "axios";
import { adicionarToken, registrarHandlersDeAuth, tratarErroResposta } from "./api";
import { ErroApi, errosPorCampo } from "./ErroApi";
import { lerToken, salvarToken } from "./token";

function erroHttp(status: number, data?: unknown, config: Partial<InternalAxiosRequestConfig> = {}) {
  const cfg = { headers: new AxiosHeaders(), ...config } as InternalAxiosRequestConfig;
  return new AxiosError("falhou", "ERR", cfg, null, { status, data, statusText: "", headers: {}, config: cfg });
}

describe("interceptor de requisição", () => {
  it("envia o token no Authorization", () => {
    salvarToken("abc.def.ghi");
    const config = adicionarToken({ headers: new AxiosHeaders() } as InternalAxiosRequestConfig);
    expect(config.headers.get("Authorization")).toBe("Bearer abc.def.ghi");
  });

  it("não envia Authorization sem token", () => {
    const config = adicionarToken({ headers: new AxiosHeaders() } as InternalAxiosRequestConfig);
    expect(config.headers.has("Authorization")).toBe(false);
  });
});

describe("interceptor de resposta", () => {
  const onNaoAutenticado = vi.fn();
  const onSemPermissao = vi.fn();
  beforeEach(() => {
    vi.clearAllMocks();
    registrarHandlersDeAuth({ onNaoAutenticado, onSemPermissao });
  });

  it("401: apaga o token e chama o redirecionamento para o login", async () => {
    salvarToken("abc.def.ghi");
    await expect(tratarErroResposta(erroHttp(401))).rejects.toBeInstanceOf(ErroApi);
    expect(lerToken()).toBeNull();
    expect(onNaoAutenticado).toHaveBeenCalledTimes(1);
  });

  it("401 na chamada de login não redireciona", async () => {
    salvarToken("abc.def.ghi");
    await expect(tratarErroResposta(erroHttp(401, undefined, { semRedirecionar401: true }))).rejects.toMatchObject({ status: 401 });
    expect(onNaoAutenticado).not.toHaveBeenCalled();
    expect(lerToken()).toBe("abc.def.ghi");
  });

  it("403: avisa sem deslogar", async () => {
    salvarToken("abc.def.ghi");
    const corpo = { erro: { codigo: "SEM_PERMISSAO", mensagem: "Apenas operador ou administrador." } };
    await expect(tratarErroResposta(erroHttp(403, corpo))).rejects.toMatchObject({ codigo: "SEM_PERMISSAO" });
    expect(onSemPermissao).toHaveBeenCalledWith(expect.objectContaining({ mensagem: "Apenas operador ou administrador." }));
    expect(lerToken()).toBe("abc.def.ghi");
  });

  it("mantém a mensagem de regra de negócio da API (422)", async () => {
    const corpo = { erro: { codigo: "TRANSICAO_INVALIDA", mensagem: "Não é possível transicionar." } };
    const erro = await tratarErroResposta(erroHttp(422, corpo)).catch((e) => e);
    expect(erro).toMatchObject({ status: 422, codigo: "TRANSICAO_INVALIDA", mensagem: "Não é possível transicionar." });
    expect(erro.ehRegraDeNegocio).toBe(true);
  });

  it("sem resposta do servidor vira SEM_CONEXAO", async () => {
    const semResposta = new AxiosError("Network Error", "ERR_NETWORK", { headers: new AxiosHeaders() } as InternalAxiosRequestConfig);
    await expect(tratarErroResposta(semResposta)).rejects.toMatchObject({ status: 0, codigo: "SEM_CONEXAO" });
  });

  it("errosPorCampo mapeia os detalhes de DADOS_INVALIDOS", () => {
    const erro = new ErroApi(400, "DADOS_INVALIDOS", "Dados inválidos", [
      { local: "body", campo: "quantidade", mensagem: "quantidade deve ser maior que zero" },
    ]);
    expect(errosPorCampo(erro)).toEqual({ quantidade: "quantidade deve ser maior que zero" });
  });
});
