import { forwardRef, type ButtonHTMLAttributes } from "react";
import styled, { css } from "styled-components";

export type VarianteBotao = "primario" | "secundario" | "perigo" | "fantasma";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: VarianteBotao;
  tamanho?: "p" | "m";
  carregando?: boolean;
  larguraTotal?: boolean;
}

const variantes = {
  primario: css`
    background: ${({ theme }) => theme.cores.primaria};
    color: #fff;
    border-color: ${({ theme }) => theme.cores.primaria};
    &:hover:not(:disabled) { background: ${({ theme }) => theme.cores.primariaEscura}; }
  `,
  secundario: css`
    background: ${({ theme }) => theme.cores.superficie};
    color: ${({ theme }) => theme.cores.primaria};
    border-color: ${({ theme }) => theme.cores.borda};
    &:hover:not(:disabled) { background: ${({ theme }) => theme.cores.primariaClara}; }
  `,
  perigo: css`
    background: ${({ theme }) => theme.cores.erro};
    color: #fff;
    border-color: ${({ theme }) => theme.cores.erro};
    &:hover:not(:disabled) { filter: brightness(0.9); }
  `,
  fantasma: css`
    background: transparent;
    color: ${({ theme }) => theme.cores.primaria};
    border-color: transparent;
    &:hover:not(:disabled) { background: ${({ theme }) => theme.cores.primariaClara}; }
  `,
};

const BotaoBase = styled.button<{ $variante: VarianteBotao; $tamanho: "p" | "m"; $larguraTotal: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.espaco(2)};
  min-height: ${({ $tamanho }) => ($tamanho === "p" ? "32px" : "44px")}; 
  padding: 0 ${({ theme, $tamanho }) => theme.espaco($tamanho === "p" ? 3 : 4)};
  font-size: ${({ theme, $tamanho }) => ($tamanho === "p" ? theme.fonte.tamanho.p : theme.fonte.tamanho.m)};
  font-weight: 600;
  border: 1px solid;
  border-radius: ${({ theme }) => theme.raio};
  cursor: pointer;
  width: ${({ $larguraTotal }) => ($larguraTotal ? "100%" : "auto")};
  transition: background 0.15s, filter 0.15s;
  ${({ $variante }) => variantes[$variante]}

  &:disabled { opacity: 0.55; cursor: not-allowed; }
`;

const Spinner = styled.span`
  width: 1em;
  height: 1em;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: girar 0.7s linear infinite;
  @keyframes girar { to { transform: rotate(360deg); } }
`;

export const Botao = forwardRef<HTMLButtonElement, Props>(function Botao(
  { variante = "primario", tamanho = "m", carregando = false, larguraTotal = false, disabled, children, type = "button", ...resto },
  ref,
) {
  return (
    <BotaoBase
      ref={ref}
      type={type}
      $variante={variante}
      $tamanho={tamanho}
      $larguraTotal={larguraTotal}
      disabled={disabled || carregando}
      aria-busy={carregando || undefined}
      {...resto}
    >
      {carregando && <Spinner aria-hidden="true" />}
      {children}
    </BotaoBase>
  );
});
