import styled from "styled-components";
import { Botao } from "./Botao";

interface Props {
  pagina: number;
  limite: number;
  total: number;
  onMudarPagina: (pagina: number) => void;
}

const Nav = styled.nav`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.espaco(3)};
  margin-top: ${({ theme }) => theme.espaco(4)};
  font-size: ${({ theme }) => theme.fonte.tamanho.p};
  color: ${({ theme }) => theme.cores.textoSuave};
`;

const Botoes = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.espaco(2)};
`;

export function totalDePaginas(total: number, limite: number): number {
  return Math.max(1, Math.ceil(total / Math.max(1, limite)));
}

export function paginar<T>(itens: T[], pagina: number, limite: number): T[] {
  const inicio = (pagina - 1) * limite;
  return itens.slice(inicio, inicio + limite);
}

export function Paginacao({ pagina, limite, total, onMudarPagina }: Props) {
  const paginas = totalDePaginas(total, limite);
  if (total === 0) return null;

  const primeiro = (pagina - 1) * limite + 1;
  const ultimo = Math.min(pagina * limite, total);

  return (
    <Nav aria-label="Paginação">
      <span aria-live="polite">
        Mostrando {primeiro}–{ultimo} de {total}
      </span>
      <Botoes>
        <Botao variante="secundario" tamanho="p" onClick={() => onMudarPagina(pagina - 1)} disabled={pagina <= 1} aria-label="Página anterior">
          ‹ Anterior
        </Botao>
        <span aria-current="page">
          Página {pagina} de {paginas}
        </span>
        <Botao variante="secundario" tamanho="p" onClick={() => onMudarPagina(pagina + 1)} disabled={pagina >= paginas} aria-label="Próxima página">
          Próxima ›
        </Botao>
      </Botoes>
    </Nav>
  );
}
