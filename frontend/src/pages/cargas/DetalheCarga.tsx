import { useEffect, useState, type ReactNode } from "react";
import { useNavigate, useParams } from "react-router-dom";
import styled from "styled-components";
import { Acoes, BadgeStatus, Botao, CabecalhoPagina, Cartao, MensagemErro, Tabela, type Coluna } from "../../components/ui";
import { useAuth } from "../../contexts/AuthContext";
import { PAGINAS, caminhoPara, podeAlterar } from "../../rotas/permissoes";
import { api } from "../../services/api";
import { ErroApi, mensagemDeErro } from "../../services/ErroApi";
import { midia } from "../../styles/theme";
import {
  NOME_UNIDADE,
  type Carga,
  type ClasseRisco,
  type ProdutoDaCarga,
  type RespostaItem,
  type RespostaLista,
} from "../../types";

const Lista = styled.dl`
  display: grid;
  grid-template-columns: 1fr;
  gap: ${({ theme }) => theme.espaco(4)} ${({ theme }) => theme.espaco(6)};
  margin: 0;

  ${midia.tablet} {
    grid-template-columns: 1fr 1fr;
  }
`;

const Item = styled.div`
  dt {
    font-size: ${({ theme }) => theme.fonte.tamanho.p};
    font-weight: 600;
    color: ${({ theme }) => theme.cores.textoSuave};
    margin-bottom: ${({ theme }) => theme.espaco(1)};
  }

  dd {
    margin: 0;
  }
`;

function Dado({ rotulo, children }: { rotulo: string; children: ReactNode }) {
  return (
    <Item>
      <dt>{rotulo}</dt>
      <dd>{children}</dd>
    </Item>
  );
}

const formatarData = (iso: string) => new Date(iso).toLocaleString("pt-BR");

function comoErroApi(e: unknown): ErroApi {
  return e instanceof ErroApi ? e : new ErroApi(0, "ERRO", mensagemDeErro(e));
}

export function DetalheCarga() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { usuario } = useAuth();

  const [carga, setCarga] = useState<Carga | null>(null);
  const [classes, setClasses] = useState<ClasseRisco[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<ErroApi | null>(null);

  useEffect(() => {
    let ativo = true;

    if (id) {
      Promise.all([
        api.get<RespostaItem<Carga>>(`/cargas-quimicas/${id}`),
        api.get<RespostaLista<ClasseRisco>>("/classes-risco").catch(() => null),
      ])
        .then(([respostaCarga, respostaClasses]) => {
          if (!ativo) return;
          setCarga(respostaCarga.data.dados);
          setClasses(respostaClasses?.data.dados ?? []);
        })
        .catch((e: unknown) => {
          if (ativo) setErro(comoErroApi(e));
        })
        .finally(() => {
          if (ativo) setCarregando(false);
        });
    }

    return () => {
      ativo = false;
    };
  }, [id]);

  const voltar = () => navigate(PAGINAS.listaCargas.caminho);

  if (carregando) {
    return (
      <>
        <CabecalhoPagina titulo="Detalhes da carga" />
        <Cartao>Carregando…</Cartao>
      </>
    );
  }

  if (erro || !carga) {
    return (
      <>
        <CabecalhoPagina
          titulo="Detalhes da carga"
          acoes={
            <Botao variante="secundario" onClick={voltar}>
              Voltar
            </Botao>
          }
        />
        {erro && <MensagemErro erro={erro} />}
      </>
    );
  }

  const descricaoClasse = (codigo: string) => classes.find((c) => c.codigo === codigo)?.descricao ?? codigo;

  const colunasProdutos: Coluna<ProdutoDaCarga>[] = [
    { chave: "nome", titulo: "Produto" },
    { chave: "numeroONU", titulo: "Número ONU", render: (p) => p.numeroONU ?? "—" },
    { chave: "classeRisco", titulo: "Classe de risco", render: (p) => descricaoClasse(p.classeRisco) },
  ];

  const encerrada = carga.status === "finalizada" || carga.status === "cancelada";
  const podeAtualizar = podeAlterar(usuario?.perfil) && !encerrada;

  return (
    <>
      <CabecalhoPagina
        titulo={carga.codigoCarga}
        subtitulo="Detalhes da carga química"
        acoes={
          <Acoes>
            <Botao variante="secundario" onClick={voltar}>
              Voltar
            </Botao>
            {podeAtualizar && (
              <Botao onClick={() => navigate(caminhoPara(PAGINAS.statusCarga, { id: carga.id }))}>
                Atualizar status
              </Botao>
            )}
          </Acoes>
        }
      />

      <Cartao>
        <h2>Dados da carga</h2>
        <Lista>
          <Dado rotulo="Status">
            <BadgeStatus status={carga.status} />
          </Dado>
          <Dado rotulo="Quantidade">
            {carga.quantidade.toLocaleString("pt-BR")} {NOME_UNIDADE[carga.unidadeMedida]}
          </Dado>
          <Dado rotulo="Origem">{carga.origem}</Dado>
          <Dado rotulo="Destino">{carga.destino}</Dado>
          <Dado rotulo="Responsável técnico">{carga.responsavelTecnico.nome}</Dado>
          <Dado rotulo="Documentação obrigatória">{carga.documentacaoObrigatoria ? "Completa" : "Pendente"}</Dado>
          <Dado rotulo="Data de entrada">{formatarData(carga.dataEntrada)}</Dado>
          <Dado rotulo="Última atualização">{formatarData(carga.updatedAt)}</Dado>
          {carga.motivoBloqueio && <Dado rotulo="Motivo do bloqueio">{carga.motivoBloqueio}</Dado>}
        </Lista>
      </Cartao>

      <Cartao>
        <h2>Produtos químicos</h2>
        <Tabela
          legenda="Produtos da carga"
          colunas={colunasProdutos}
          dados={carga.produtos}
          chaveLinha={(p) => p.id}
        />
      </Cartao>
    </>
  );
}
