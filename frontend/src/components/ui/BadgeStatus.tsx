import styled, { useTheme } from "styled-components";
import { NOME_STATUS_CARGA, type StatusCarga, type StatusProduto } from "../../types";

const Pilula = styled.span<{ $texto: string; $fundo: string }>`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.espaco(1)};
  padding: 2px ${({ theme }) => theme.espaco(2)};
  border-radius: 999px;
  font-size: ${({ theme }) => theme.fonte.tamanho.pp};
  font-weight: 700;
  white-space: nowrap;
  color: ${({ $texto }) => $texto};
  background: ${({ $fundo }) => $fundo};

  &::before {
    content: "";
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: currentColor;
  }
`;

export function BadgeStatus({ status }: { status: StatusCarga }) {
  const theme = useTheme();
  const cor = theme.status[status] ?? { texto: theme.cores.texto, fundo: theme.cores.fundo };
  return (
    <Pilula $texto={cor.texto} $fundo={cor.fundo} data-status={status}>
      {NOME_STATUS_CARGA[status] ?? status}
    </Pilula>
  );
}

export function BadgeProduto({ status }: { status: StatusProduto }) {
  const theme = useTheme();
  const ativo = status === "ativo";
  return (
    <Pilula
      $texto={ativo ? theme.cores.sucesso : theme.status.cancelada.texto}
      $fundo={ativo ? theme.cores.sucessoFundo : theme.status.cancelada.fundo}
      data-status={status}
    >
      {ativo ? "Ativo" : "Inativo"}
    </Pilula>
  );
}
