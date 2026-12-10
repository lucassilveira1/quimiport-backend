import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import styled, { css } from "styled-components";

const Grupo = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.espaco(1)};
  margin-bottom: ${({ theme }) => theme.espaco(4)};
`;

const Rotulo = styled.label`
  font-size: ${({ theme }) => theme.fonte.tamanho.p};
  font-weight: 600;
`;

const Obrigatorio = styled.span`
  color: ${({ theme }) => theme.cores.erro};
`;

const estiloCampo = css<{ $comErro: boolean }>`
  width: 100%;
  min-height: 44px;
  padding: ${({ theme }) => theme.espaco(2)} ${({ theme }) => theme.espaco(3)};
  border: 1px solid ${({ theme, $comErro }) => ($comErro ? theme.cores.erro : theme.cores.borda)};
  border-radius: ${({ theme }) => theme.raio};
  background: ${({ theme }) => theme.cores.superficie};
  color: ${({ theme }) => theme.cores.texto};

  &:disabled { background: ${({ theme }) => theme.cores.fundo}; cursor: not-allowed; }
`;

const InputBase = styled.input<{ $comErro: boolean }>`${estiloCampo}`;
const SelectBase = styled.select<{ $comErro: boolean }>`${estiloCampo}`;
const TextAreaBase = styled.textarea<{ $comErro: boolean }>`
  ${estiloCampo};
  min-height: 96px;
  resize: vertical;
`;

const Dica = styled.small`
  color: ${({ theme }) => theme.cores.textoSuave};
`;

const TextoErro = styled.small`
  color: ${({ theme }) => theme.cores.erro};
  font-weight: 500;
`;

interface PropsComuns {
  rotulo: string;
  erro?: string;
  dica?: string;
}

function useIdsCampo(idExterno: string | undefined, erro?: string, dica?: string) {
  const gerado = useId();
  const id = idExterno ?? gerado;
  const idErro = erro ? `${id}-erro` : undefined;
  const idDica = dica ? `${id}-dica` : undefined;
  const descritoPor = [idErro, idDica].filter(Boolean).join(" ") || undefined;
  return { id, idErro, idDica, descritoPor };
}

function Moldura({ id, rotulo, obrigatorio, erro, idErro, dica, idDica, children }: {
  id: string; rotulo: string; obrigatorio?: boolean; erro?: string; idErro?: string; dica?: string; idDica?: string; children: ReactNode;
}) {
  return (
    <Grupo>
      <Rotulo htmlFor={id}>
        {rotulo}
        {obrigatorio && <Obrigatorio aria-hidden="true"> *</Obrigatorio>}
      </Rotulo>
      {children}
      {dica && <Dica id={idDica}>{dica}</Dica>}
      {erro && <TextoErro id={idErro} role="alert">{erro}</TextoErro>}
    </Grupo>
  );
}

export const Input = forwardRef<HTMLInputElement, PropsComuns & InputHTMLAttributes<HTMLInputElement>>(
  function Input({ rotulo, erro, dica, id: idExterno, required, ...resto }, ref) {
    const { id, idErro, idDica, descritoPor } = useIdsCampo(idExterno, erro, dica);
    return (
      <Moldura id={id} rotulo={rotulo} obrigatorio={required} erro={erro} idErro={idErro} dica={dica} idDica={idDica}>
        <InputBase ref={ref} id={id} required={required} $comErro={!!erro} aria-invalid={!!erro || undefined} aria-describedby={descritoPor} {...resto} />
      </Moldura>
    );
  },
);

export interface OpcaoSelect {
  valor: string;
  rotulo: string;
}

export const Select = forwardRef<HTMLSelectElement, PropsComuns & SelectHTMLAttributes<HTMLSelectElement> & { opcoes: OpcaoSelect[]; textoVazio?: string }>(
  function Select({ rotulo, erro, dica, id: idExterno, required, opcoes, textoVazio, ...resto }, ref) {
    const { id, idErro, idDica, descritoPor } = useIdsCampo(idExterno, erro, dica);
    return (
      <Moldura id={id} rotulo={rotulo} obrigatorio={required} erro={erro} idErro={idErro} dica={dica} idDica={idDica}>
        <SelectBase ref={ref} id={id} required={required} $comErro={!!erro} aria-invalid={!!erro || undefined} aria-describedby={descritoPor} {...resto}>
          {textoVazio !== undefined && <option value="">{textoVazio}</option>}
          {opcoes.map((o) => (
            <option key={o.valor} value={o.valor}>{o.rotulo}</option>
          ))}
        </SelectBase>
      </Moldura>
    );
  },
);

export const TextArea = forwardRef<HTMLTextAreaElement, PropsComuns & TextareaHTMLAttributes<HTMLTextAreaElement>>(
  function TextArea({ rotulo, erro, dica, id: idExterno, required, ...resto }, ref) {
    const { id, idErro, idDica, descritoPor } = useIdsCampo(idExterno, erro, dica);
    return (
      <Moldura id={id} rotulo={rotulo} obrigatorio={required} erro={erro} idErro={idErro} dica={dica} idDica={idDica}>
        <TextAreaBase ref={ref} id={id} required={required} $comErro={!!erro} aria-invalid={!!erro || undefined} aria-describedby={descritoPor} {...resto} />
      </Moldura>
    );
  },
);
