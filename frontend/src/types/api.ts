export interface RespostaItem<T> {
  dados: T;
}

export interface RespostaLista<T> {
  dados: T[];
  total: number;
  pagina?: number;
  limite?: number;
}

export interface CorpoErroApi {
  erro: {
    codigo: string;
    mensagem: string;
    detalhes?: unknown;
  };
}
