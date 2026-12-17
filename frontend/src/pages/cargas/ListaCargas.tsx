import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BadgeStatus,
  BarraFiltros,
  Botao,
  CabecalhoPagina,
  Input,
  MensagemErro,
  Paginacao,
  Select,
  Tabela,
  paginar,
  type Coluna,
} from "../../components/ui";
import { useAuth } from "../../contexts/AuthContext";
import { PAGINAS, caminhoPara, podeAlterar } from "../../rotas/permissoes";
import { api } from "../../services/api";
import { ErroApi, mensagemDeErro } from "../../services/ErroApi";
import { NOME_STATUS_CARGA, NOME_UNIDADE, STATUS_CARGA, type Carga, type RespostaLista } from "../../types";

const LIMITE = 10;

const colunas: Coluna<Carga>[] = [
  { chave: "codigoCarga", titulo: "Código" },
  { chave: "produtos", titulo: "Produto", render: (c) => c.produtos.map((p) => p.nome).join(", ") },
  {
    chave: "quantidade",
    titulo: "Quantidade",
    alinhar: "direita",
    render: (c) => `${c.quantidade.toLocaleString("pt-BR")} ${NOME_UNIDADE[c.unidadeMedida]}`,
  },
  { chave: "destino", titulo: "Destino", esconderNoCelular: true },
  { chave: "status", titulo: "Status", render: (c) => <BadgeStatus status={c.status} /> },
];

export function ListaCargas() {
  const navigate = useNavigate();
  const { usuario } = useAuth();

  const [cargas, setCargas] = useState<Carga[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<ErroApi | null>(null);
  const [busca, setBusca] = useState("");
  const [status, setStatus] = useState("");
  const [pagina, setPagina] = useState(1);

  useEffect(() => {
    let ativo = true;

    api
      .get<RespostaLista<Carga>>("/cargas-quimicas")
      .then((resposta) => {
        if (ativo) setCargas(resposta.data.dados);
      })
      .catch((e: unknown) => {
        if (ativo) setErro(e instanceof ErroApi ? e : new ErroApi(0, "ERRO", mensagemDeErro(e)));
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, []);

  const filtradas = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return cargas.filter(
      (c) =>
        (!status || c.status === status) &&
        (!termo ||
          c.codigoCarga.toLowerCase().includes(termo) ||
          c.produtos.some((p) => p.nome.toLowerCase().includes(termo))),
    );
  }, [cargas, busca, status]);

  const temFiltro = busca.trim() !== "" || status !== "";

  return (
    <>
      <CabecalhoPagina
        titulo="Cargas"
        subtitulo="Cargas químicas registradas"
        acoes={
          podeAlterar(usuario?.perfil) ? (
            <Botao onClick={() => navigate(PAGINAS.registrarCarga.caminho)}>+ Registrar carga</Botao>
          ) : undefined
        }
      />

      {erro && <MensagemErro erro={erro} />}

      <BarraFiltros>
        <Input
          rotulo="Buscar por código ou produto"
          type="search"
          value={busca}
          onChange={(e) => {
            setBusca(e.target.value);
            setPagina(1);
          }}
        />
        <Select
          rotulo="Status"
          textoVazio="Todos"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPagina(1);
          }}
          opcoes={STATUS_CARGA.map((s) => ({ valor: s, rotulo: NOME_STATUS_CARGA[s] }))}
        />
      </BarraFiltros>

      <Tabela
        legenda="Lista de cargas químicas"
        colunas={colunas}
        dados={paginar(filtradas, pagina, LIMITE)}
        chaveLinha={(c) => c.id}
        carregando={carregando}
        textoVazio={temFiltro ? "Nenhuma carga encontrada com esses filtros." : "Nenhuma carga registrada ainda."}
        onClicarLinha={(c) => navigate(caminhoPara(PAGINAS.detalheCarga, { id: c.id }))}
      />

      <Paginacao pagina={pagina} limite={LIMITE} total={filtradas.length} onMudarPagina={setPagina} />
    </>
  );
}
