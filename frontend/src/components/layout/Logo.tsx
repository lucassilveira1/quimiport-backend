import styled from "styled-components";

const Marca = styled.span<{ $claro?: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.espaco(2)};
  font-weight: 800;
  font-size: ${({ theme }) => theme.fonte.tamanho.g};
  letter-spacing: -0.02em;
  color: ${({ theme, $claro }) => ($claro ? "#fff" : theme.cores.primaria)};
`;

export function Logo({ claro }: { claro?: boolean }) {
  return (
    <Marca $claro={claro}>
      <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true" focusable="false">
        <rect x="4" y="4" width="18" height="18" rx="2" transform="rotate(45 13 13)" fill="#f29f05" />
        <rect x="7.5" y="7.5" width="11" height="11" rx="1" transform="rotate(45 13 13)" fill="none" stroke="#0b3a5b" strokeWidth="1.6" />
      </svg>
      QuimiPort
    </Marca>
  );
}
