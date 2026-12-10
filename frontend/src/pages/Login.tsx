import { useState, type FormEvent } from "react";
import { Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import styled from "styled-components";
import { Logo } from "../components/layout/Logo";
import { Botao, Input, MensagemErro } from "../components/ui";
import { useAuth } from "../contexts/AuthContext";
import { ErroApi } from "../services/ErroApi";
import { AUTH_MOCK } from "../services/authService";
import { paginaInicial } from "../rotas/permissoes";
import { midia } from "../styles/theme";
import { NOME_PERFIL, PERFIS, type Perfil } from "../types";

const Tela = styled.div`
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: ${({ theme }) => theme.espaco(4)};
  background: linear-gradient(160deg, ${({ theme }) => theme.cores.primaria} 0%, ${({ theme }) => theme.cores.primariaEscura} 100%);
`;

const Caixa = styled.main`
  width: 100%;
  max-width: 420px;
  padding: ${({ theme }) => theme.espaco(6)};
  background: ${({ theme }) => theme.cores.superficie};
  border-radius: 12px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.25);
  ${midia.tablet} { padding: ${({ theme }) => theme.espaco(10)}; }

  h1 { font-size: ${({ theme }) => theme.fonte.tamanho.g}; margin: ${({ theme }) => theme.espaco(6)} 0 ${({ theme }) => theme.espaco(1)}; }
  > p { margin: 0 0 ${({ theme }) => theme.espaco(6)}; color: ${({ theme }) => theme.cores.textoSuave}; }
`;

const Perfis = styled.fieldset`
  border: 0;
  margin: 0 0 ${({ theme }) => theme.espaco(4)};
  padding: 0;

  legend { font-size: ${({ theme }) => theme.fonte.tamanho.p}; font-weight: 600; margin-bottom: ${({ theme }) => theme.espaco(1)}; }
`;

const Opcoes = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  border: 1px solid ${({ theme }) => theme.cores.borda};
  border-radius: ${({ theme }) => theme.raio};
  overflow: hidden;
`;

const Opcao = styled.label`
  position: relative;
  input { position: absolute; opacity: 0; inset: 0; margin: 0; cursor: pointer; }
  span {
    display: grid;
    place-items: center;
    min-height: 44px;
    padding: 0 ${({ theme }) => theme.espaco(1)};
    font-size: ${({ theme }) => theme.fonte.tamanho.p};
    font-weight: 600;
    color: ${({ theme }) => theme.cores.textoSuave};
    cursor: pointer;
  }
  & + & span { border-left: 1px solid ${({ theme }) => theme.cores.borda}; }
  input:checked + span { background: ${({ theme }) => theme.cores.primaria}; color: #fff; }
  input:focus-visible + span { outline: 3px solid ${({ theme }) => theme.cores.foco}; outline-offset: -3px; }
`;

const AvisoMock = styled.p`
  && { margin-top: ${({ theme }) => theme.espaco(4)}; margin-bottom: 0; }
  font-size: ${({ theme }) => theme.fonte.tamanho.pp};
  text-align: center;
`;

export function Login() {
  const { login, autenticado, usuario } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();

  const [perfil, setPerfil] = useState<Perfil>("operador");
  const [loginUsuario, setLoginUsuario] = useState("");
  const [senha, setSenha] = useState("");
  const [erros, setErros] = useState<{ login?: string; senha?: string }>({});
  const [erroApi, setErroApi] = useState<unknown>(null);
  const [enviando, setEnviando] = useState(false);

  const veioDe = (location.state as { from?: string } | null)?.from;
  const sessaoExpirada = params.get("sessao") === "expirada";

  if (autenticado) return <Navigate to={veioDe ?? paginaInicial(usuario?.perfil)} replace />;

  async function enviar(e: FormEvent) {
    e.preventDefault();
    const novosErros = {
      login: loginUsuario.trim() ? undefined : "Informe o login.",
      senha: senha ? undefined : "Informe a senha.",
    };
    setErros(novosErros);
    if (novosErros.login || novosErros.senha) return;

    setEnviando(true);
    setErroApi(null);
    try {
      const novo = await login({ login: loginUsuario.trim(), senha, perfil });
      navigate(veioDe ?? paginaInicial(novo.perfil), { replace: true });
    } catch (erro) {
      setErroApi(
        erro instanceof ErroApi && erro.status === 401
          ? "Login ou senha inválidos. Confira também o perfil selecionado."
          : erro,
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Tela>
      <Caixa>
        <Logo />
        <h1>Entrar</h1>
        <p>Gestão de cargas químicas portuárias</p>

        {sessaoExpirada && !erroApi && (
          <MensagemErro tipo="aviso">Sua sessão expirou. Faça login novamente.</MensagemErro>
        )}
        <MensagemErro erro={erroApi} />

        <form onSubmit={enviar} noValidate>
          <Perfis>
            <legend>Entrar como</legend>
            <Opcoes>
              {PERFIS.slice().reverse().map((p) => (
                <Opcao key={p}>
                  <input type="radio" name="perfil" value={p} checked={perfil === p} onChange={() => setPerfil(p)} />
                  <span>{NOME_PERFIL[p]}</span>
                </Opcao>
              ))}
            </Opcoes>
          </Perfis>

          <Input
            rotulo="Login"
            name="login"
            autoComplete="username"
            autoFocus
            required
            value={loginUsuario}
            onChange={(e) => setLoginUsuario(e.target.value)}
            erro={erros.login}
          />
          <Input
            rotulo="Senha"
            name="senha"
            type="password"
            autoComplete="current-password"
            required
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            erro={erros.senha}
          />

          <Botao type="submit" larguraTotal carregando={enviando}>
            {enviando ? "Entrando…" : "Entrar"}
          </Botao>
        </form>

        {AUTH_MOCK && (
          <AvisoMock>
            Modo de desenvolvimento (<code>VITE_AUTH_MOCK=true</code>): qualquer login e senha entram com o perfil escolhido.
          </AvisoMock>
        )}
      </Caixa>
    </Tela>
  );
}
