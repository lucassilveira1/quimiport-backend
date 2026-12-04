import type { Carga, Produto } from "../types";

const classe8 = { id: "c8", codigo: "classe_8_corrosivos", descricao: "Substâncias corrosivas" };
const classe3 = { id: "c3", codigo: "classe_3_liquidos_inflamaveis", descricao: "Líquidos inflamáveis" };

export const produtosMock: Produto[] = [
  {
    id: "p1", nome: "Ácido Sulfúrico", descricao: "Ácido forte corrosivo", numeroONU: "UN1830",
    classeRisco: classe8, gruposCompatibilidade: [{ id: "g1", codigo: "G1", descricao: "Ácidos" }],
    status: "ativo", createdAt: "2026-10-16T00:20:57.597Z", updatedAt: "2026-10-16T00:20:57.597Z",
  },
  {
    id: "p2", nome: "Etanol", descricao: "Álcool etílico", numeroONU: "UN1170",
    classeRisco: classe3, gruposCompatibilidade: [{ id: "g4", codigo: "G4", descricao: "Inflamáveis" }],
    status: "ativo", createdAt: "2026-10-16T00:20:57.597Z", updatedAt: "2026-10-16T00:20:57.597Z",
  },
  {
    id: "p3", nome: "Hidróxido de Sódio", descricao: "Soda cáustica", numeroONU: "UN1823",
    classeRisco: classe8, gruposCompatibilidade: [{ id: "g2", codigo: "G2", descricao: "Bases (álcalis)" }],
    status: "inativo", createdAt: "2026-10-16T00:20:57.597Z", updatedAt: "2026-10-18T00:20:57.597Z",
  },
];

const status: Carga["status"][] = ["registrada", "em_analise", "em_inspecao", "liberada", "bloqueada", "em_movimentacao", "finalizada", "cancelada"];

export const cargasMock: Carga[] = Array.from({ length: 23 }, (_, i) => {
  const produto = produtosMock[i % 2];
  return {
    id: `carga-${i + 1}`,
    codigoCarga: `SSZ-2026-${String(i + 1).padStart(4, "0")}`,
    quantidade: 500 + i * 75,
    unidadeMedida: i % 3 === 0 ? "litro" : "kg",
    origem: i % 2 ? "Terminal Alemoa" : "Terminal Saboó",
    destino: i % 2 ? "Cubatão" : "Paulínia",
    responsavelTecnico: { id: "rt1", nome: "Maria Souza" },
    documentacaoObrigatoria: i % 4 !== 0,
    status: status[i % status.length],
    motivoBloqueio: status[i % status.length] === "bloqueada" ? "Rotulagem divergente" : null,
    produtos: [{ id: produto.id, nome: produto.nome, numeroONU: produto.numeroONU, classeRisco: produto.classeRisco.codigo }],
    dataEntrada: new Date(Date.UTC(2026, 9, 1 + i, 10)).toISOString(),
    createdAt: new Date(Date.UTC(2026, 9, 1 + i, 10)).toISOString(),
    updatedAt: new Date(Date.UTC(2026, 9, 1 + i, 10)).toISOString(),
  };
});
