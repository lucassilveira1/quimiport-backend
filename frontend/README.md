# QuimiPort — Front-end

Interface web do QuimiPort, sistema de gestão de cargas químicas portuárias.
Projeto do Tech Challenge da **Fase 3** da Pós Tech em Full Stack Development (FIAP).

O front fica na pasta `frontend/` do mesmo repositório da API.

## Sumário

- [Adaptação do enunciado](#adaptação-do-enunciado)
- [Tecnologias](#tecnologias)
- [Como executar](#como-executar)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Arquitetura do front](#arquitetura-do-front)
- [Autenticação e perfis](#autenticação-e-perfis)
- [Componentes compartilhados](#componentes-compartilhados)
- [Testes](#testes)
- [Docker e CI](#docker-e-ci)
- [Guia de uso](#guia-de-uso)
- [O que já existia na Fase 2 × o que é novo na Fase 3](#o-que-já-existia-na-fase-2--o-que-é-novo-na-fase-3)
- [Integrantes](#integrantes)

## Adaptação do enunciado

O enunciado da Fase 3 descreve uma aplicação de blog (posts, professores e alunos). O grupo
manteve o domínio do QuimiPort, construído na Fase 2, e fez a correspondência abaixo:

| Enunciado (blog) | QuimiPort |
| --- | --- |
| Post | Carga química |
| Professor | Operador |
| Aluno | Despachante |
| Administrador | Administrador |
| Lista de posts / leitura / criação / edição | Lista de cargas / detalhes / registro / atualização de status |
| Página administrativa (editar e excluir posts) | Página administrativa (bloquear, liberar, cancelar e atualizar status) |
| `/professores`, `/alunos` | `/operadores`, `/despachantes` |

## Tecnologias

| Tecnologia | Uso |
| --- | --- |
| React 19 + TypeScript | Interface com componentes funcionais e hooks |
| Vite | Servidor de desenvolvimento e build |
| React Router 7 | Rotas e rotas protegidas |
| Styled Components 6 | Estilização, tema único e layout responsivo |
| Context API | Estado da sessão (`AuthContext`) |
| Axios | Chamadas HTTP, com interceptores de token e erros |
| Vitest + Testing Library | Testes de componentes, rotas e serviços |
| Docker + nginx | Imagem de produção do front |
| GitHub Actions | CI do front |

## Como executar

### Tudo com Docker (banco + API + front)

Na raiz do repositório (pasta acima de `frontend/`):

```bash
cp .env.example .env
docker compose up --build
```

| Serviço | Endereço |
| --- | --- |
| Front | http://localhost:8080 |
| API | http://localhost:3000 (Swagger em http://localhost:3000/docs) |
| PostgreSQL | localhost:5432 |

O primeiro administrador é criado pelo seed do back (ver README da raiz).

### Só o front (desenvolvimento)

Pré-requisito: Node.js 22+.

```bash
cd frontend
cp .env.example .env
npm install
npm run dev          # http://localhost:5173
```

O Vite repassa as chamadas `/api/*` para o back em `http://localhost:3000`
(`VITE_PROXY_ALVO`). Para subir só a API e o banco pelo Docker, na raiz: `docker compose up db api`.

**Sem back-end?** Use `VITE_AUTH_MOCK=true` no `.env`: o login aceita qualquer usuário
e senha e entra com o perfil escolhido. Serve para desenvolver as telas antes da
autenticação ficar pronta. As chamadas às outras rotas continuam indo para a API.

### Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Checa os tipos e gera o build em `dist/` |
| `npm run preview` | Serve o build localmente |
| `npm run typecheck` | Só a checagem de tipos |
| `npm test` | Roda os testes uma vez |
| `npm run test:watch` | Testes em modo observação |

## Variáveis de ambiente

| Variável | Padrão | Descrição |
| --- | --- | --- |
| `VITE_API_URL` | `/api` | URL da API chamada pelo navegador. Com `/api`, o Vite (dev) ou o nginx (Docker) repassam para o back, sem CORS |
| `VITE_PROXY_ALVO` | `http://localhost:3000` | Para onde o Vite repassa `/api` em desenvolvimento |
| `VITE_AUTH_MOCK` | `false` | `true` liga o login simulado |
| `API_UPSTREAM` | `http://api:3000` | (imagem Docker) endereço do back para o nginx |

Variáveis `VITE_*` entram no build. No Docker elas são passadas como `build args`.

## Arquitetura do front

```
src/
  types/          -> contrato com a API: Carga, Produto, Usuario, respostas e erros
  services/
    api.ts        -> instância do axios + interceptores (token, 401, 403)
    ErroApi.ts    -> erro padronizado e helpers (mensagemDeErro, errosPorCampo)
    token.ts      -> guarda e lê o JWT
    authService.ts-> login de cada perfil
  contexts/
    AuthContext.tsx -> usuário logado, login(), logout(), aviso de 403
  rotas/
    permissoes.ts -> páginas e perfis que podem abrir cada uma (fonte única)
    RotaProtegida.tsx
    AppRotas.tsx  -> todas as rotas
  components/
    layout/       -> Layout (topo + menu lateral/gaveta), Menu, Logo
    ui/           -> componentes compartilhados (ver abaixo)
  pages/
    Login.tsx, AcessoNegado.tsx, NaoEncontrada.tsx, Componentes.tsx
    cargas/       -> lista, detalhe, registro e status das cargas
    produtos/     -> produtos químicos
    administracao/-> página administrativa
  mocks/          -> dados falsos no formato da API
  styles/         -> tema, estilos globais e media queries
```

Fluxo de uma chamada:

```
Página -> api.get("/cargas-quimicas")
       -> interceptor de requisição coloca "Authorization: Bearer <token>"
       -> API
       -> sucesso: { dados, total }
       -> erro: interceptor converte em ErroApi
                401 -> apaga o token e volta para /login (lembrando a página)
                403 -> mostra aviso "Acesso negado" no topo da página, sem deslogar
       -> Página mostra <MensagemErro erro={erro} />
```

### Exemplo de uso nas telas

```tsx
import { api } from "../../services/api";
import { errosPorCampo } from "../../services/ErroApi";
import type { Carga, RespostaLista } from "../../types";

const { data } = await api.get<RespostaLista<Carga>>("/cargas-quimicas", { params: { status } });

try {
  await api.patch(`/cargas-quimicas/${id}/liberar`);
} catch (erro) {
  setErro(erro);                       // <MensagemErro erro={erro} /> mostra a mensagem da API
  setErrosCampos(errosPorCampo(erro)); // { quantidade: "quantidade deve ser maior que zero" }
}
```

## Autenticação e perfis

- O login chama a rota do perfil escolhido e guarda o JWT no `localStorage`.
- O front lê o `id` e o `perfil` do payload do token para montar o menu e as rotas.
  Quem valida a assinatura e as permissões de verdade é o back.
- Token vencido é descartado ao abrir o app e verificado a cada minuto.

| Perfil | Rota de login |
| --- | --- |
| Operador | `POST /operadores/autenticacao` |
| Despachante | `POST /despachantes/autenticacao` |
| Administrador | `POST /administradores/autenticacao` |

Corpo: `{ "login": "...", "senha": "..." }`. Resposta esperada: `{ "dados": { "token": "..." } }`
(também aceita `{ "token": "..." }`). Payload do JWT: `{ id, perfil, login?, nome?, exp }`.

### Permissões das páginas

Definidas em `src/rotas/permissoes.ts`. O menu só mostra o que o perfil pode abrir, e a
`RotaProtegida` mostra "Acesso negado" se o usuário digitar o endereço direto.

| Página | Rota | Administrador | Operador | Despachante |
| --- | --- | :---: | :---: | :---: |
| Lista de cargas | `/cargas` | ✓ | ✓ | ✓ |
| Detalhes da carga | `/cargas/:id` | ✓ | ✓ | ✓ |
| Registrar carga | `/cargas/nova` | ✓ | ✓ | |
| Atualizar status | `/cargas/:id/status` | ✓ | ✓ | |
| Produtos químicos | `/produtos` | ✓ | ✓ | ✓ (só consulta) |
| Administração | `/administracao` | ✓ | ✓ | |

Para esconder botões de alteração dentro de uma página: `podeAlterar(usuario?.perfil)`.

## Componentes compartilhados

Importe de `src/components/ui`. A página **`/componentes`** (logado) mostra todos com
dados mockados.

| Componente | Uso |
| --- | --- |
| `Botao` | Variantes `primario`, `secundario`, `perigo`, `fantasma`; `carregando`, `tamanho="p"` |
| `Input`, `Select`, `TextArea` | Rótulo, `dica`, `erro` e `required` já ligados por `aria-*` |
| `Tabela` | Colunas com `render`; vira cartões no celular; `onClicarLinha`, `textoVazio` |
| `BadgeStatus`, `BadgeProduto` | Status da carga e do produto, com cor e texto |
| `MensagemErro` | Recebe texto ou o erro do `catch`; mostra os detalhes de validação; `tipo="aviso" \| "sucesso"` |
| `Paginacao` + `paginar()` | Paginação controlada; `paginar` corta listas que o back devolve inteiras |
| `CabecalhoPagina`, `Cartao`, `BarraFiltros`, `GradeFormulario`, `Acoes` | Estrutura das páginas |

Acessibilidade: foco visível, link "Pular para o conteúdo", alvos de toque de 44px, rótulos
em todos os campos, erros anunciados com `role="alert"` e status com texto (não só cor).

## Testes

```bash
npm test
```

| Arquivo | O que testa |
| --- | --- |
| `services/token.test.ts` | Leitura do JWT, perfil inválido, expiração |
| `services/api.test.ts` | Token no header, 401 (desloga e redireciona), 401 no login (não redireciona), 403, 422, sem conexão |
| `rotas/permissoes.test.ts` | Menu de cada perfil |
| `rotas/AppRotas.test.tsx` | Redireciona sem login, acesso negado por perfil, login volta para a página pedida |
| `components/ui/componentes.test.tsx` | Badge, Input, MensagemErro, Tabela, Paginação |

## Docker e CI

- **`Dockerfile`**: build com Node 22 e imagem final com nginx. O nginx serve os
  arquivos estáticos, devolve o `index.html` para as rotas do React Router e repassa
  `/api/*` para o back (`API_UPSTREAM`).
- **`docker-compose.yml`** (na raiz): `db` (PostgreSQL 16), `api` e `web` (front).
- **`.github/workflows/frontend.yml`**: roda quando algo em `frontend/` muda. Instala,
  checa tipos, roda os testes, gera o build e constrói a imagem Docker com um teste de fumaça.

## Guia de uso

TODO: passo a passo com prints (login, consultar cargas, registrar carga,
atualizar status, produtos, administração).

## O que já existia na Fase 2 × o que é novo na Fase 3

| Fase 2 (já existia) | Fase 3 (novo) |
| --- | --- |
| API REST de produtos químicos e cargas | Rotas de administradores, operadores e despachantes |
| Máquina de estados da carga | Autenticação JWT e autorização por perfil |
| PostgreSQL, Docker e CI do back | Front-end em React |
| Swagger e Postman | Docker Compose com front, back e banco; CI do front |

## Telas de cargas

Páginas de cargas do front (lista, detalhes e registro), integradas à API. Rotas: `/cargas`, `/cargas/:id` e `/cargas/nova`.

### Como usar

**Lista de cargas (`/cargas`)**

1. Abra **Cargas** no menu. Todos os perfis veem esta página.
2. Use o campo de busca para filtrar por código da carga ou nome do produto, e o filtro de status para ver só um status.
3. A lista mostra 10 cargas por página. Use **Anterior** e **Próxima** para navegar.
4. Clique numa linha para abrir os detalhes.
5. O botão **+ Registrar carga** só aparece para operador e administrador.

**Detalhes da carga (`/cargas/:id`)**

1. A tela mostra o status, a quantidade com a unidade, a origem, o destino, o responsável técnico, a situação da documentação, as datas e, em cargas bloqueadas, o motivo do bloqueio.
2. A tabela de produtos mostra o número ONU e a classe de risco de cada produto da carga.
3. Operador e administrador veem o botão **Atualizar status**, exceto em cargas finalizadas ou canceladas.

**Registrar carga (`/cargas/nova`, operador e administrador)**

1. Preencha o código, o responsável técnico, a quantidade, a unidade de medida, a origem e o destino.
2. Marque um ou mais produtos. Só aparecem produtos ativos.
3. Indique se a documentação obrigatória está completa ou pendente. Uma carga com documentação pendente não pode ser liberada.
4. Clique em **Registrar carga**. Ao concluir, a tela abre os detalhes da carga criada.

O formulário valida a quantidade maior que zero, o responsável técnico obrigatório, ao menos um produto e os campos código, origem e destino. Se a API recusar o cadastro (por exemplo, produto inativo), a mensagem aparece no topo da tela e no campo correspondente.

### O que já existia na Fase 2 × o que é novo (telas de cargas)

| Fase 2 (já existia) | Fase 3 (novo) |
| --- | --- |
| Entidade de carga com validações e máquina de estados | Telas de lista, detalhes e registro de cargas |
| Endpoints `POST`, `GET` e `PATCH` de `/cargas-quimicas` | Integração das telas com esses endpoints, via Axios |
| Regra de que produto inativo não entra em carga nova | Formulário que lista só produtos ativos (a API continua validando) |
| Erros padronizados da API (`codigo` e `mensagem`) | Exibição dessas mensagens nos formulários |

### Decisões das telas de cargas

- **Busca, filtro e paginação no front.** O `GET /cargas-quimicas` devolve todas as cargas, sem paginação nem busca por texto. Com muitas cargas, o ideal é levar esses filtros para a API.
- **Vários produtos por carga.** O formulário segue a API, que aceita uma lista de produtos com no mínimo um.
- **Validação em duas camadas.** O formulário valida antes de enviar, para dar resposta rápida. A API continua sendo a fonte das regras de negócio.
- **Componentes compartilhados.** As telas reaproveitam `Tabela`, `Input`, `Select`, `BadgeStatus`, `MensagemErro` e `Paginacao`.
- **Histórico de status não implementado.** A API guarda só o status atual da carga. Para ter histórico, seria preciso uma tabela e um endpoint novos.

## Integrantes

- Amanda
- Lucas
- Paula
- Samuel
- Vitor
