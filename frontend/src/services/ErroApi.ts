import type { CorpoErroApi } from "../types";

export class ErroApi extends Error {
  constructor(
    public readonly status: number,
    public readonly codigo: string,
    mensagem: string,
    public readonly detalhes?: unknown,
  ) {
    super(mensagem);
    this.name = "ErroApi";
  }

  get mensagem(): string {
    return this.message;
  }

  get ehRegraDeNegocio(): boolean {
    return this.status === 422 || this.status === 409;
  }
}

const MENSAGENS_PADRAO: Record<number, string> = {
  0: "Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.",
  400: "Os dados enviados são inválidos.",
  401: "Sua sessão expirou. Faça login novamente.",
  403: "Você não tem permissão para realizar esta ação.",
  404: "Registro não encontrado.",
  500: "Erro inesperado no servidor. Tente novamente em instantes.",
};

function corpoEhErroApi(corpo: unknown): corpo is CorpoErroApi {
  return (
    typeof corpo === "object" &&
    corpo !== null &&
    "erro" in corpo &&
    typeof (corpo as CorpoErroApi).erro?.mensagem === "string"
  );
}

export function criarErroApi(status: number, corpo: unknown): ErroApi {
  if (corpoEhErroApi(corpo)) {
    const { codigo, mensagem, detalhes } = corpo.erro;
    return new ErroApi(status, codigo ?? "ERRO", mensagem, detalhes);
  }
  const mensagem = MENSAGENS_PADRAO[status] ?? MENSAGENS_PADRAO[status >= 500 ? 500 : 400];
  const codigo = status === 0 ? "SEM_CONEXAO" : `HTTP_${status}`;
  return new ErroApi(status, codigo, mensagem);
}

export function mensagemDeErro(erro: unknown): string {
  if (erro instanceof ErroApi) return erro.mensagem;
  if (erro instanceof Error && erro.message) return erro.message;
  return MENSAGENS_PADRAO[500];
}

// { campo: mensagem } a partir dos detalhes de DADOS_INVALIDOS
export function errosPorCampo(erro: unknown): Record<string, string> {
  if (!(erro instanceof ErroApi) || !Array.isArray(erro.detalhes)) return {};
  const resultado: Record<string, string> = {};
  for (const d of erro.detalhes as Array<{ campo?: string | null; mensagem?: string }>) {
    if (d?.campo && d.mensagem && !resultado[d.campo]) resultado[d.campo] = d.mensagem;
  }
  return resultado;
}
