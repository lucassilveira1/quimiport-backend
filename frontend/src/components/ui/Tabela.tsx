// No celular cada linha vira um cartão (data-label)
import type { ReactNode } from "react";
import styled from "styled-components";
import { midia } from "../../styles/theme";

export interface Coluna<T> {
  chave: string;
  titulo: string;
  render?: (item: T) => ReactNode;
  alinhar?: "esquerda" | "direita" | "centro";
  esconderNoCelular?: boolean;
}

interface Props<T> {
  colunas: Coluna<T>[];
  dados: T[];
  chaveLinha: (item: T) => string;
  legenda: string;
  carregando?: boolean;
  textoVazio?: string;
  onClicarLinha?: (item: T) => void;
}

const Envoltorio = styled.div`
  background: ${({ theme }) => theme.cores.superficie};
  border: 1px solid ${({ theme }) => theme.cores.borda};
  border-radius: ${({ theme }) => theme.raio};
  box-shadow: ${({ theme }) => theme.sombra};
  overflow-x: auto;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: ${({ theme }) => theme.fonte.tamanho.p};

  caption { text-align: left; }

  thead { display: none; }

  tr {
    display: block;
    padding: ${({ theme }) => theme.espaco(3)};
    border-bottom: 1px solid ${({ theme }) => theme.cores.borda};
  }

  td {
    display: flex;
    justify-content: space-between;
    gap: ${({ theme }) => theme.espaco(3)};
    padding: ${({ theme }) => theme.espaco(1)} 0;
    text-align: right;

    &::before {
      content: attr(data-label);
      font-weight: 600;
      color: ${({ theme }) => theme.cores.textoSuave};
      text-align: left;
    }

    &[data-esconder-celular="true"] { display: none; }
  }

  tbody tr[data-clicavel="true"] { cursor: pointer; }
  tbody tr[data-clicavel="true"]:hover { background: ${({ theme }) => theme.cores.primariaClara}; }

  ${midia.tablet} {
    thead { display: table-header-group; }
    tr { display: table-row; padding: 0; }
    th, td {
      display: table-cell;
      padding: ${({ theme }) => theme.espaco(3)} ${({ theme }) => theme.espaco(4)};
      text-align: left;
      vertical-align: middle;
      &::before { content: none; }
      &[data-esconder-celular="true"] { display: table-cell; }
    }
    th {
      font-size: ${({ theme }) => theme.fonte.tamanho.pp};
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: ${({ theme }) => theme.cores.textoSuave};
      background: ${({ theme }) => theme.cores.fundo};
      border-bottom: 1px solid ${({ theme }) => theme.cores.borda};
    }
    [data-alinhar="direita"] { text-align: right; }
    [data-alinhar="centro"] { text-align: center; }
  }
`;

const Vazio = styled.td`
  && {
    display: block;
    text-align: center;
    padding: ${({ theme }) => theme.espaco(8)};
    color: ${({ theme }) => theme.cores.textoSuave};
    &::before { content: none; }
  }
  ${midia.tablet} { && { display: table-cell; } }
`;

export function Tabela<T>({ colunas, dados, chaveLinha, legenda, carregando, textoVazio = "Nenhum registro encontrado.", onClicarLinha }: Props<T>) {
  return (
    <Envoltorio>
      <Table aria-busy={carregando || undefined}>
        <caption className="sr-only">{legenda}</caption>
        <thead>
          <tr>
            {colunas.map((c) => (
              <th key={c.chave} scope="col" data-alinhar={c.alinhar}>{c.titulo}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {carregando ? (
            <tr><Vazio colSpan={colunas.length}>Carregando…</Vazio></tr>
          ) : dados.length === 0 ? (
            <tr><Vazio colSpan={colunas.length}>{textoVazio}</Vazio></tr>
          ) : (
            dados.map((item) => (
              <tr
                key={chaveLinha(item)}
                data-clicavel={!!onClicarLinha}
                onClick={onClicarLinha ? () => onClicarLinha(item) : undefined}
              >
                {colunas.map((c) => (
                  <td key={c.chave} data-label={c.titulo} data-alinhar={c.alinhar} data-esconder-celular={c.esconderNoCelular}>
                    <span>{c.render ? c.render(item) : String((item as Record<string, unknown>)[c.chave] ?? "—")}</span>
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </Table>
    </Envoltorio>
  );
}
