export type StatusCarga =
  | "registrada"
  | "em_analise"
  | "em_inspecao"
  | "liberada"
  | "bloqueada"
  | "em_movimentacao"
  | "finalizada"
  | "cancelada";

export const STATUS_CARGA: StatusCarga[] = [
  "registrada",
  "em_analise",
  "em_inspecao",
  "liberada",
  "bloqueada",
  "em_movimentacao",
  "finalizada",
  "cancelada",
];

export const NOME_STATUS_CARGA: Record<StatusCarga, string> = {
  registrada: "Registrada",
  em_analise: "Em análise",
  em_inspecao: "Em inspeção",
  liberada: "Liberada",
  bloqueada: "Bloqueada",
  em_movimentacao: "Em movimentação",
  finalizada: "Finalizada",
  cancelada: "Cancelada",
};

export type UnidadeMedida = "kg" | "tonelada" | "litro" | "metro_cubico";

export const NOME_UNIDADE: Record<UnidadeMedida, string> = {
  kg: "kg",
  tonelada: "t",
  litro: "L",
  metro_cubico: "m³",
};

export interface ProdutoDaCarga {
  id: string;
  nome: string;
  numeroONU?: string | null;
  /** código da classe, ex.: "classe_8_corrosivos" */
  classeRisco: string;
}

export interface ResponsavelTecnico {
  id: string;
  nome: string;
  telefone?: string | null;
  email?: string | null;
  cpf?: string | null;
  registroCrq?: string | null;
}

export interface Carga {
  id: string;
  codigoCarga: string;
  quantidade: number;
  unidadeMedida: UnidadeMedida;
  origem: string;
  destino: string;
  responsavelTecnico: Pick<ResponsavelTecnico, "id" | "nome">;
  documentacaoObrigatoria: boolean;
  status: StatusCarga;
  motivoBloqueio?: string | null;
  produtos: ProdutoDaCarga[];
  dataEntrada: string;
  createdAt: string;
  updatedAt: string;
}

/** Corpo de POST /cargas-quimicas. */
export interface CargaEntrada {
  codigoCarga: string;
  produtos: string[];
  quantidade: number;
  unidadeMedida: UnidadeMedida;
  origem: string;
  destino: string;
  responsavelTecnico: string;
  documentacaoObrigatoria?: boolean;
  dataEntrada?: string;
}
