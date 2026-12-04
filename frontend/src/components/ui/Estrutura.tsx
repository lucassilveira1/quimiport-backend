import type { ReactNode } from "react";
import styled from "styled-components";
import { midia } from "../../styles/theme";

const Cabecalho = styled.header`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.espaco(3)};
  margin-bottom: ${({ theme }) => theme.espaco(6)};

  h1 { margin: 0; }
  p { margin: ${({ theme }) => theme.espaco(1)} 0 0; color: ${({ theme }) => theme.cores.textoSuave}; }
`;

export function CabecalhoPagina({ titulo, subtitulo, acoes }: { titulo: string; subtitulo?: string; acoes?: ReactNode }) {
  return (
    <Cabecalho>
      <div>
        <h1>{titulo}</h1>
        {subtitulo && <p>{subtitulo}</p>}
      </div>
      {acoes && <div>{acoes}</div>}
    </Cabecalho>
  );
}

export const Cartao = styled.section`
  background: ${({ theme }) => theme.cores.superficie};
  border: 1px solid ${({ theme }) => theme.cores.borda};
  border-radius: ${({ theme }) => theme.raio};
  box-shadow: ${({ theme }) => theme.sombra};
  padding: ${({ theme }) => theme.espaco(4)};
  margin-bottom: ${({ theme }) => theme.espaco(4)};

  > :first-child { margin-top: 0; }
  > :last-child { margin-bottom: 0; }

  ${midia.tablet} { padding: ${({ theme }) => theme.espaco(6)}; }
`;

export const BarraFiltros = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0 ${({ theme }) => theme.espaco(4)};
  align-items: flex-end;

  > * { flex: 1 1 200px; }
  > :first-child { flex-grow: 2; }
  > button { flex: 0 0 auto; margin-bottom: ${({ theme }) => theme.espaco(4)}; }
`;

export const GradeFormulario = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 0 ${({ theme }) => theme.espaco(4)};
  ${midia.tablet} { grid-template-columns: 1fr 1fr; }
`;

export const Acoes = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.espaco(2)};
  justify-content: flex-end;
`;
