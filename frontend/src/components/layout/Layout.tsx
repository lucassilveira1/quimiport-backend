import { useEffect, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import styled from "styled-components";
import { useAuth } from "../../contexts/AuthContext";
import { midia } from "../../styles/theme";
import { NOME_PERFIL } from "../../types";
import { Botao } from "../ui/Botao";
import { MensagemErro } from "../ui/MensagemErro";
import { Menu } from "./Menu";
import { Logo } from "./Logo";

const PularParaConteudo = styled.a`
  position: absolute;
  left: -999px;
  top: 0;
  z-index: 100;
  padding: ${({ theme }) => theme.espaco(2)} ${({ theme }) => theme.espaco(4)};
  background: ${({ theme }) => theme.cores.destaque};
  color: #000;
  &:focus { left: ${({ theme }) => theme.espaco(2)}; }
`;

const Topo = styled.header`
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.espaco(3)};
  height: 60px;
  padding: 0 ${({ theme }) => theme.espaco(4)};
  background: ${({ theme }) => theme.cores.superficie};
  border-bottom: 1px solid ${({ theme }) => theme.cores.borda};
`;

const LadoEsquerdo = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.espaco(2)};
`;

const BotaoMenu = styled(Botao)`
  ${midia.desktop} { display: none; }
`;

const Usuario = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.espaco(3)};
  font-size: ${({ theme }) => theme.fonte.tamanho.p};
`;

const InfoUsuario = styled.span`
  display: none;
  text-align: right;
  line-height: 1.2;
  small { display: block; color: ${({ theme }) => theme.cores.textoSuave}; }
  ${midia.tablet} { display: block; }
`;

const Corpo = styled.div`
  display: flex;
  min-height: calc(100vh - 60px);
`;

const Lateral = styled.aside<{ $aberto: boolean }>`
  position: fixed;
  top: 60px;
  bottom: 0;
  left: 0;
  z-index: 15;
  width: ${({ theme }) => theme.larguraMenu};
  background: ${({ theme }) => theme.cores.primaria};
  transform: translateX(${({ $aberto }) => ($aberto ? "0" : "-100%")});
  transition: transform 0.2s ease;
  visibility: ${({ $aberto }) => ($aberto ? "visible" : "hidden")};

  ${midia.desktop} {
    position: sticky;
    height: calc(100vh - 60px);
    transform: none;
    visibility: visible;
    flex-shrink: 0;
  }
`;

const Sombra = styled.div`
  position: fixed;
  inset: 60px 0 0 0;
  z-index: 10;
  background: rgba(0, 0, 0, 0.4);
  ${midia.desktop} { display: none; }
`;

const Conteudo = styled.main`
  flex: 1;
  min-width: 0;
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: ${({ theme }) => theme.espaco(4)};
  ${midia.tablet} { padding: ${({ theme }) => theme.espaco(8)}; }
`;

export function Layout() {
  const { usuario, logout, avisoPermissao, limparAvisoPermissao } = useAuth();
  const [menuAberto, setMenuAberto] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setMenuAberto(false);
    limparAvisoPermissao();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    if (!menuAberto) return;
    const fechar = (e: KeyboardEvent) => e.key === "Escape" && setMenuAberto(false);
    window.addEventListener("keydown", fechar);
    return () => window.removeEventListener("keydown", fechar);
  }, [menuAberto]);

  return (
    <>
      <PularParaConteudo href="#conteudo">Pular para o conteúdo</PularParaConteudo>
      <Topo>
        <LadoEsquerdo>
          <BotaoMenu
            variante="fantasma"
            tamanho="m"
            aria-label={menuAberto ? "Fechar menu" : "Abrir menu"}
            aria-expanded={menuAberto}
            aria-controls="menu-lateral"
            onClick={() => setMenuAberto((v) => !v)}
          >
            ☰
          </BotaoMenu>
          <Link to="/" aria-label="QuimiPort, página inicial"><Logo /></Link>
        </LadoEsquerdo>
        <Usuario>
          {usuario && (
            <InfoUsuario>
              {usuario.nome ?? usuario.login ?? "Usuário"}
              <small>{NOME_PERFIL[usuario.perfil]}</small>
            </InfoUsuario>
          )}
          <Botao variante="secundario" tamanho="p" onClick={logout}>Sair</Botao>
        </Usuario>
      </Topo>

      <Corpo>
        <Lateral id="menu-lateral" $aberto={menuAberto}>
          <Menu onNavegar={() => setMenuAberto(false)} />
        </Lateral>
        {menuAberto && <Sombra onClick={() => setMenuAberto(false)} aria-hidden="true" />}

        <Conteudo id="conteudo" tabIndex={-1}>
          {avisoPermissao && (
            <MensagemErro tipo="aviso" titulo="Acesso negado" onFechar={limparAvisoPermissao}>
              {avisoPermissao}
            </MensagemErro>
          )}
          <Outlet />
        </Conteudo>
      </Corpo>
    </>
  );
}
