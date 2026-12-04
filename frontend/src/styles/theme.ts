import type { StatusCarga } from "../types";

export const theme = {
  cores: {
    primaria: "#0b3a5b",
    primariaEscura: "#072a43",
    primariaClara: "#e6eef5",
    destaque: "#f29f05",
    fundo: "#f4f6f8",
    superficie: "#ffffff",
    texto: "#1c2733",
    textoSuave: "#56657a",
    borda: "#d5dce4",
    foco: "#1f7ae0",
    sucesso: "#1b7f4b",
    sucessoFundo: "#e3f4ea",
    erro: "#b3261e",
    erroFundo: "#fdecea",
    aviso: "#8a5a00",
    avisoFundo: "#fff4d6",
  },
  status: {
    registrada: { texto: "#33475b", fundo: "#e8edf2" },
    em_analise: { texto: "#1b4f8a", fundo: "#e1edfb" },
    em_inspecao: { texto: "#6a3fa0", fundo: "#efe6fa" },
    liberada: { texto: "#1b7f4b", fundo: "#e3f4ea" },
    bloqueada: { texto: "#b3261e", fundo: "#fdecea" },
    em_movimentacao: { texto: "#8a5a00", fundo: "#fff4d6" },
    finalizada: { texto: "#0f5132", fundo: "#d1e7dd" },
    cancelada: { texto: "#5c5c5c", fundo: "#ececec" },
  } satisfies Record<StatusCarga, { texto: string; fundo: string }>,
  fonte: {
    familia: `"Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`,
    tamanho: { pp: "0.75rem", p: "0.875rem", m: "1rem", g: "1.25rem", gg: "1.75rem" },
  },
  espaco: (n: number) => `${n * 0.25}rem`,
  raio: "8px",
  sombra: "0 1px 3px rgba(16, 24, 40, 0.1), 0 1px 2px rgba(16, 24, 40, 0.06)",
  breakpoints: { tablet: "768px", desktop: "1024px" },
  larguraMenu: "240px",
};

export type Tema = typeof theme;

export const midia = {
  tablet: `@media (min-width: ${theme.breakpoints.tablet})`,
  desktop: `@media (min-width: ${theme.breakpoints.desktop})`,
};
