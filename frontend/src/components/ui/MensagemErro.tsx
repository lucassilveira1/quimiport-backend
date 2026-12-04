import styled from "styled-components";
import { ErroApi, mensagemDeErro } from "../../services/ErroApi";
import { Botao } from "./Botao";

type Tipo = "erro" | "aviso" | "sucesso";

const Caixa = styled.div<{ $tipo: Tipo }>`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: ${({ theme }) => theme.espaco(3)};
  padding: ${({ theme }) => theme.espaco(3)} ${({ theme }) => theme.espaco(4)};
  margin-bottom: ${({ theme }) => theme.espaco(4)};
  border-left: 4px solid ${({ theme, $tipo }) => theme.cores[$tipo === "erro" ? "erro" : $tipo]};
  border-radius: ${({ theme }) => theme.raio};
  background: ${({ theme, $tipo }) => theme.cores[`${$tipo}Fundo` as "erroFundo"]};
  color: ${({ theme }) => theme.cores.texto};
`;

const Texto = styled.div`
  flex: 1;
  p { margin: 0; }
  ul { margin: ${({ theme }) => theme.espaco(1)} 0 0; padding-left: ${({ theme }) => theme.espaco(5)}; }
`;

const Codigo = styled.code`
  font-size: ${({ theme }) => theme.fonte.tamanho.pp};
  color: ${({ theme }) => theme.cores.textoSuave};
`;

interface Props {
  erro?: unknown;
  children?: React.ReactNode;
  tipo?: Tipo;
  titulo?: string;
  onFechar?: () => void;
  onTentarNovamente?: () => void;
}

function linhasDeDetalhes(detalhes: unknown): string[] {
  if (Array.isArray(detalhes)) {
    return detalhes
      .map((d) => (typeof d === "string" ? d : d && typeof d === "object" && "mensagem" in d ? String((d as { mensagem: unknown }).mensagem) : null))
      .filter((d): d is string => !!d);
  }
  if (detalhes && typeof detalhes === "object") {
    return Object.entries(detalhes).flatMap(([campo, v]) =>
      Array.isArray(v) ? v.map((m) => `${campo}: ${m}`) : typeof v === "string" ? [`${campo}: ${v}`] : [],
    );
  }
  return [];
}

export function MensagemErro({ erro, children, tipo = "erro", titulo, onFechar, onTentarNovamente }: Props) {
  if (!erro && !children) return null;

  const texto = children ?? (typeof erro === "string" ? erro : mensagemDeErro(erro));
  const detalhes = erro instanceof ErroApi ? linhasDeDetalhes(erro.detalhes) : [];
  const codigo = erro instanceof ErroApi && erro.status >= 400 ? erro.codigo : undefined;

  return (
    <Caixa $tipo={tipo} role={tipo === "erro" ? "alert" : "status"}>
      <Texto>
        {titulo && <strong>{titulo}</strong>}
        <p>{texto}</p>
        {detalhes.length > 0 && (
          <ul>{detalhes.map((d) => <li key={d}>{d}</li>)}</ul>
        )}
        {codigo && <Codigo>{codigo}</Codigo>}
      </Texto>
      {onTentarNovamente && (
        <Botao tamanho="p" variante="secundario" onClick={onTentarNovamente}>Tentar novamente</Botao>
      )}
      {onFechar && (
        <Botao tamanho="p" variante="fantasma" onClick={onFechar} aria-label="Fechar mensagem">✕</Botao>
      )}
    </Caixa>
  );
}
