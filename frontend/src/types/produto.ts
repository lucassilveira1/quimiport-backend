export type StatusProduto = "ativo" | "inativo";

export interface ClasseRisco {
  id: string;
  codigo: string;
  descricao: string;
}

export interface GrupoCompatibilidade {
  id: string;
  codigo: string;
  descricao: string;
}

export interface Produto {
  id: string;
  nome: string;
  descricao?: string | null;
  numeroONU?: string | null;
  classeRisco: ClasseRisco;
  gruposCompatibilidade: GrupoCompatibilidade[];
  status: StatusProduto;
  createdAt: string;
  updatedAt: string;
}

/** Corpo de POST/PUT /produtos-quimicos. */
export interface ProdutoEntrada {
  nome: string;
  descricao?: string;
  numeroONU?: string;
  /** id de GET /classes-risco */
  classeRisco: string;
  /** ids ou códigos (ex.: "G1") de GET /grupos-compatibilidade */
  gruposCompatibilidade?: string[];
}
