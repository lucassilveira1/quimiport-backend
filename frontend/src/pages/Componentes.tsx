import { useMemo, useState } from "react";
import {
  BadgeProduto, BadgeStatus, BarraFiltros, Botao, CabecalhoPagina, Cartao, GradeFormulario,
  Input, MensagemErro, Paginacao, Select, Tabela, TextArea, paginar, type Coluna,
} from "../components/ui";
import { cargasMock, produtosMock } from "../mocks/dados";
import { ErroApi } from "../services/ErroApi";
import { NOME_STATUS_CARGA, NOME_UNIDADE, STATUS_CARGA, type Carga } from "../types";

const LIMITE = 5;

const colunas: Coluna<Carga>[] = [
  { chave: "codigoCarga", titulo: "Código" },
  { chave: "produto", titulo: "Produto", render: (c) => c.produtos.map((p) => p.nome).join(", ") },
  { chave: "quantidade", titulo: "Quantidade", alinhar: "direita", render: (c) => `${c.quantidade.toLocaleString("pt-BR")} ${NOME_UNIDADE[c.unidadeMedida]}` },
  { chave: "destino", titulo: "Destino", esconderNoCelular: true },
  { chave: "status", titulo: "Status", render: (c) => <BadgeStatus status={c.status} /> },
];

const erroRegra = new ErroApi(422, "TRANSICAO_INVALIDA", 'Não é possível transicionar a carga de "bloqueada" para "em_movimentacao".');
const erroValidacao = new ErroApi(400, "DADOS_INVALIDOS", "Dados de entrada inválidos", [
  { local: "body", campo: "quantidade", mensagem: "quantidade deve ser maior que zero" },
  { local: "body", campo: "responsavelTecnico", mensagem: "responsavelTecnico é obrigatório" },
]);

export function Componentes() {
  const [pagina, setPagina] = useState(1);
  const [busca, setBusca] = useState("");
  const [status, setStatus] = useState("");

  const filtradas = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return cargasMock.filter(
      (c) =>
        (!status || c.status === status) &&
        (!termo || c.codigoCarga.toLowerCase().includes(termo) || c.produtos.some((p) => p.nome.toLowerCase().includes(termo))),
    );
  }, [busca, status]);

  return (
    <>
      <CabecalhoPagina
        titulo="Componentes compartilhados"
        subtitulo="Exemplos com dados mockados (src/mocks/dados.ts)"
        acoes={<Botao>+ Ação principal</Botao>}
      />

      <Cartao>
        <h2>Botões</h2>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Botao>Primário</Botao>
          <Botao variante="secundario">Secundário</Botao>
          <Botao variante="perigo">Perigo</Botao>
          <Botao variante="fantasma">Fantasma</Botao>
          <Botao carregando>Salvando</Botao>
          <Botao disabled>Desabilitado</Botao>
          <Botao tamanho="p">Pequeno</Botao>
        </div>
      </Cartao>

      <Cartao>
        <h2>Badges de status</h2>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {STATUS_CARGA.map((s) => <BadgeStatus key={s} status={s} />)}
          <BadgeProduto status="ativo" />
          <BadgeProduto status="inativo" />
        </div>
      </Cartao>

      <Cartao>
        <h2>Mensagens</h2>
        <MensagemErro erro={erroRegra} />
        <MensagemErro erro={erroValidacao} />
        <MensagemErro tipo="aviso">Aviso: a carga não tem documentação obrigatória.</MensagemErro>
        <MensagemErro tipo="sucesso">Carga registrada com sucesso.</MensagemErro>
      </Cartao>

      <Cartao>
        <h2>Formulário</h2>
        <GradeFormulario>
          <Input rotulo="Código da carga" placeholder="SSZ-2026-0001" required />
          <Select
            rotulo="Produto químico"
            required
            textoVazio="Selecione…"
            opcoes={produtosMock.filter((p) => p.status === "ativo").map((p) => ({ valor: p.id, rotulo: `${p.nome} (${p.numeroONU})` }))}
            dica="Só aparecem produtos ativos"
          />
          <Input rotulo="Quantidade" type="number" required erro="quantidade deve ser maior que zero" />
          <Input rotulo="Origem" />
        </GradeFormulario>
        <TextArea rotulo="Observações" />
      </Cartao>

      <h2>Tabela + filtros + paginação</h2>
      <BarraFiltros>
        <Input rotulo="Buscar por código ou produto" type="search" value={busca} onChange={(e) => { setBusca(e.target.value); setPagina(1); }} />
        <Select
          rotulo="Status"
          textoVazio="Todos"
          value={status}
          onChange={(e) => { setStatus(e.target.value); setPagina(1); }}
          opcoes={STATUS_CARGA.map((s) => ({ valor: s, rotulo: NOME_STATUS_CARGA[s] }))}
        />
      </BarraFiltros>
      <Tabela legenda="Cargas (exemplo)" colunas={colunas} dados={paginar(filtradas, pagina, LIMITE)} chaveLinha={(c) => c.id} />
      <Paginacao pagina={pagina} limite={LIMITE} total={filtradas.length} onMudarPagina={setPagina} />
    </>
  );
}
