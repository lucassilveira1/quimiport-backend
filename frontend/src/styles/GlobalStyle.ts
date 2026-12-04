import { createGlobalStyle } from "styled-components";

export const GlobalStyle = createGlobalStyle`
  *, *::before, *::after { box-sizing: border-box; }

  html { -webkit-text-size-adjust: 100%; }

  body {
    margin: 0;
    font-family: ${({ theme }) => theme.fonte.familia};
    font-size: ${({ theme }) => theme.fonte.tamanho.m};
    line-height: 1.5;
    color: ${({ theme }) => theme.cores.texto};
    background: ${({ theme }) => theme.cores.fundo};
  }

  h1, h2, h3 { line-height: 1.25; margin: 0 0 ${({ theme }) => theme.espaco(4)}; }
  h1 { font-size: ${({ theme }) => theme.fonte.tamanho.gg}; }
  h2 { font-size: ${({ theme }) => theme.fonte.tamanho.g}; }

  a { color: ${({ theme }) => theme.cores.primaria}; }

  button, input, select, textarea { font: inherit; }

  :focus-visible {
    outline: 3px solid ${({ theme }) => theme.cores.foco};
    outline-offset: 2px;
  }

  .sr-only {
    position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
    overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0;
  }

  @media (prefers-reduced-motion: reduce) {
    * { transition: none !important; animation: none !important; }
  }
`;
