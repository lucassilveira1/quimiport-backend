import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import styled from "styled-components";
import { Acoes, Botao, CabecalhoPagina, Cartao, GradeFormulario, Input, MensagemErro, Select } from "../../components/ui";
import { PAGINAS, caminhoPara } from "../../rotas/permissoes";
import { api } from "../../services/api";
import { ErroApi, errosPorCampo, mensagemDeErro } from "../../services/ErroApi";
import type {
  Carga,
  CargaEntrada,
  Produto,
  ResponsavelTecnico,
  RespostaItem,
  RespostaLista,
  UnidadeMedida,
} from "../../types";

interface Valores {
  codigoCarga: string;
  quantidade: string;
  unidadeMedida: UnidadeMedida;
  origem: string;
  destino: string;
  responsavelTecnico: string;
  documentacao: "sim" | "nao";
}

type Erros = Record<string, string>;

const VALORES_INICIAIS: Valores = {
  codigoCarga: "",
  quantidade: "",
  unidadeMedida: "kg",
  origem: "",
  destino: "",
  responsavelTecnico: "",
  documentacao: "nao",
};

const ROTULO_UNIDADE: Record<UnidadeMedida, string> = {
  kg: "Quilograma (kg)",
  tonelada: "Tonelada (t)",
  litro: "Litro (L)",
  metro_cubico: "Metro cúbico (m³)",
};

const OPCOES_UNIDADE = (Object.keys(ROTULO_UNIDADE) as UnidadeMedida[]).map((u) => ({
  valor: u,
  rotulo: ROTULO_UNIDADE[u],
}));

const OPCOES_DOCUMENTACAO = [
  { valor: "nao", rotulo: "Pendente" },
  { valor: "sim", rotulo: "Completa" },
];

const GrupoProdutos = styled.fieldset`
  grid-column: 1 / -1;
  min-width: 0;
  margin: 0 0 ${({ theme }) => theme.espaco(4)};
  padding: ${({ theme }) => theme.espaco(3)};
  border: 1px solid ${({ theme }) => theme.cores.borda};
  border-radius: ${({ theme }) => theme.raio};
`;

const LegendaProdutos = styled.legend`
  padding: 0 ${({ theme }) => theme.espaco(1)};
  font-size: ${({ theme }) => theme.fonte.tamanho.p};
  font-weight: 600;
`;

const ItemProduto = styled.label`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.espaco(2)};
  min-height: 44px;
  cursor: pointer;

  input {
    width: 20px;
    height: 20px;
  }
`;

const Obrigatorio = styled.span`
  color: ${({ theme }) => theme.cores.erro};
`;

const DicaProdutos = styled.small`
  display: block;
  color: ${({ theme }) => theme.cores.textoSuave};
`;

const ErroProdutos = styled.small`
  display: block;
  color: ${({ theme }) => theme.cores.erro};
  font-weight: 500;
`;

function validar(v: Valores, produtosSelecionados: string[]): Erros {
  const erros: Erros = {};

  if (!v.codigoCarga.trim()) erros.codigoCarga = "Informe o código da carga.";
  if (produtosSelecionados.length === 0) erros.produto = "Selecione ao menos um produto químico.";

  const quantidade = Number(v.quantidade);
  if (v.quantidade.trim() === "" || Number.isNaN(quantidade)) {
    erros.quantidade = "Informe a quantidade.";
  } else if (quantidade <= 0) {
    erros.quantidade = "A quantidade deve ser maior que zero.";
  }

  if (!v.origem.trim()) erros.origem = "Informe a origem.";
  if (!v.destino.trim()) erros.destino = "Informe o destino.";
  if (!v.responsavelTecnico) erros.responsavelTecnico = "Selecione o responsável técnico.";

  return erros;
}

function errosDaApi(erro: ErroApi): Erros {
  const porCampo = errosPorCampo(erro);
  const resultado: Erros = { ...porCampo };
  const chaveProduto = Object.keys(porCampo).find((k) => k === "produtos" || k.startsWith("produtos."));
  if (chaveProduto) resultado.produto = porCampo[chaveProduto];
  return resultado;
}

function comoErroApi(e: unknown): ErroApi {
  return e instanceof ErroApi ? e : new ErroApi(0, "ERRO", mensagemDeErro(e));
}

export function RegistrarCarga() {
  const navigate = useNavigate();

  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [responsaveis, setResponsaveis] = useState<ResponsavelTecnico[]>([]);
  const [carregandoOpcoes, setCarregandoOpcoes] = useState(true);
  const [erroOpcoes, setErroOpcoes] = useState<ErroApi | null>(null);

  const [valores, setValores] = useState<Valores>(VALORES_INICIAIS);
  const [produtosSelecionados, setProdutosSelecionados] = useState<string[]>([]);
  const [erros, setErros] = useState<Erros>({});
  const [erroApi, setErroApi] = useState<ErroApi | null>(null);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    let ativo = true;

    Promise.all([
      api.get<RespostaLista<Produto>>("/produtos-quimicos", { params: { status: "ativo" } }),
      api.get<RespostaLista<ResponsavelTecnico>>("/responsaveis-tecnicos"),
    ])
      .then(([respostaProdutos, respostaResponsaveis]) => {
        if (!ativo) return;
        setProdutos(respostaProdutos.data.dados.filter((p) => p.status === "ativo"));
        setResponsaveis(respostaResponsaveis.data.dados);
      })
      .catch((e: unknown) => {
        if (ativo) setErroOpcoes(comoErroApi(e));
      })
      .finally(() => {
        if (ativo) setCarregandoOpcoes(false);
      });

    return () => {
      ativo = false;
    };
  }, []);

  const opcoesResponsavel = useMemo(
    () => responsaveis.map((r) => ({ valor: r.id, rotulo: r.nome })),
    [responsaveis],
  );

  const alterar = (campo: keyof Valores) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const novoValor = e.target.value;
    setValores((atuais) => ({ ...atuais, [campo]: novoValor }));
    setErros((atuais) => ({ ...atuais, [campo]: "" }));
  };

  const alternarProduto = (id: string) => {
    setProdutosSelecionados((atuais) => (atuais.includes(id) ? atuais.filter((x) => x !== id) : [...atuais, id]));
    setErros((atuais) => ({ ...atuais, produto: "" }));
  };

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErroApi(null);

    const novosErros = validar(valores, produtosSelecionados);
    setErros(novosErros);
    if (Object.keys(novosErros).length > 0) return;

    const corpo: CargaEntrada = {
      codigoCarga: valores.codigoCarga.trim(),
      produtos: produtosSelecionados,
      quantidade: Number(valores.quantidade),
      unidadeMedida: valores.unidadeMedida,
      origem: valores.origem.trim(),
      destino: valores.destino.trim(),
      responsavelTecnico: valores.responsavelTecnico,
      documentacaoObrigatoria: valores.documentacao === "sim",
    };

    setEnviando(true);
    try {
      const resposta = await api.post<RespostaItem<Carga>>("/cargas-quimicas", corpo);
      navigate(caminhoPara(PAGINAS.detalheCarga, { id: resposta.data.dados.id }));
    } catch (e) {
      const erro = comoErroApi(e);
      setErroApi(erro);
      setErros(errosDaApi(erro));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      <CabecalhoPagina titulo="Registrar carga" subtitulo="Preencha os dados da nova carga química" />

      {erroOpcoes && <MensagemErro erro={erroOpcoes} />}
      {erroApi && <MensagemErro erro={erroApi} />}

      <Cartao>
        <form onSubmit={enviar} noValidate>
          <GradeFormulario>
            <Input
              rotulo="Código da carga"
              placeholder="SSZ-2026-0001"
              required
              maxLength={50}
              value={valores.codigoCarga}
              onChange={alterar("codigoCarga")}
              erro={erros.codigoCarga}
            />
            <Select
              rotulo="Responsável técnico"
              required
              textoVazio={carregandoOpcoes ? "Carregando…" : "Selecione…"}
              disabled={carregandoOpcoes}
              opcoes={opcoesResponsavel}
              value={valores.responsavelTecnico}
              onChange={alterar("responsavelTecnico")}
              erro={erros.responsavelTecnico}
            />

            <GrupoProdutos aria-describedby="produtos-dica">
              <LegendaProdutos>
                Produtos químicos<Obrigatorio aria-hidden="true"> *</Obrigatorio>
              </LegendaProdutos>
              {carregandoOpcoes ? (
                <DicaProdutos>Carregando…</DicaProdutos>
              ) : produtos.length === 0 ? (
                <DicaProdutos>Nenhum produto ativo cadastrado.</DicaProdutos>
              ) : (
                produtos.map((p) => (
                  <ItemProduto key={p.id}>
                    <input
                      type="checkbox"
                      checked={produtosSelecionados.includes(p.id)}
                      onChange={() => alternarProduto(p.id)}
                    />
                    <span>{p.numeroONU ? `${p.nome} (${p.numeroONU})` : p.nome}</span>
                  </ItemProduto>
                ))
              )}
              <DicaProdutos id="produtos-dica">Só aparecem produtos ativos. Marque um ou mais.</DicaProdutos>
              {erros.produto && <ErroProdutos role="alert">{erros.produto}</ErroProdutos>}
            </GrupoProdutos>

            <Input
              rotulo="Quantidade"
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              required
              value={valores.quantidade}
              onChange={alterar("quantidade")}
              erro={erros.quantidade}
            />
            <Select
              rotulo="Unidade de medida"
              required
              opcoes={OPCOES_UNIDADE}
              value={valores.unidadeMedida}
              onChange={alterar("unidadeMedida")}
              erro={erros.unidadeMedida}
            />
            <Input
              rotulo="Origem"
              required
              maxLength={150}
              value={valores.origem}
              onChange={alterar("origem")}
              erro={erros.origem}
            />
            <Input
              rotulo="Destino"
              required
              maxLength={150}
              value={valores.destino}
              onChange={alterar("destino")}
              erro={erros.destino}
            />
            <Select
              rotulo="Documentação obrigatória"
              opcoes={OPCOES_DOCUMENTACAO}
              dica="A carga só pode ser liberada com a documentação completa"
              value={valores.documentacao}
              onChange={alterar("documentacao")}
            />
          </GradeFormulario>

          <Acoes>
            <Botao type="button" variante="secundario" onClick={() => navigate(PAGINAS.listaCargas.caminho)}>
              Cancelar
            </Botao>
            <Botao type="submit" carregando={enviando}>
              Registrar carga
            </Botao>
          </Acoes>
        </form>
      </Cartao>
    </>
  );
}
