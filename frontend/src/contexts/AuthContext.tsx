import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { registrarHandlersDeAuth } from "../services/api";
import { autenticar } from "../services/authService";
import { lerToken, removerToken, salvarToken, usuarioDoToken } from "../services/token";
import type { CredenciaisLogin, UsuarioLogado } from "../types";

interface AuthContextValor {
  usuario: UsuarioLogado | null;
  autenticado: boolean;
  login: (credenciais: CredenciaisLogin) => Promise<UsuarioLogado>;
  logout: () => void;
  avisoPermissao: string | null;
  limparAvisoPermissao: () => void;
}

const AuthContext = createContext<AuthContextValor | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState<UsuarioLogado | null>(() => {
    const atual = usuarioDoToken(lerToken());
    if (!atual) removerToken();
    return atual;
  });
  const [avisoPermissao, setAvisoPermissao] = useState<string | null>(null);

  const logout = useCallback(() => {
    removerToken();
    setUsuario(null);
    navigate("/login", { replace: true });
  }, [navigate]);

  useEffect(() => {
    registrarHandlersDeAuth({
      onNaoAutenticado: () => {
        setUsuario(null);
        const destino = window.location.pathname + window.location.search;
        navigate("/login?sessao=expirada", { replace: true, state: { from: destino } });
      },
      onSemPermissao: (erro) => setAvisoPermissao(erro.mensagem),
    });
  }, [navigate]);

  // token pode vencer com a aba aberta
  useEffect(() => {
    if (!usuario) return;
    const id = window.setInterval(() => {
      if (!usuarioDoToken(lerToken())) {
        removerToken();
        setUsuario(null);
        navigate("/login?sessao=expirada", { replace: true });
      }
    }, 60_000);
    return () => window.clearInterval(id);
  }, [usuario, navigate]);

  const login = useCallback(async (credenciais: CredenciaisLogin) => {
    const token = await autenticar(credenciais);
    const novo = usuarioDoToken(token);
    if (!novo) throw new Error("Token recebido é inválido ou não informa o perfil do usuário.");
    salvarToken(token);
    setUsuario(novo);
    setAvisoPermissao(null);
    return novo;
  }, []);

  const valor = useMemo<AuthContextValor>(
    () => ({
      usuario,
      autenticado: !!usuario,
      login,
      logout,
      avisoPermissao,
      limparAvisoPermissao: () => setAvisoPermissao(null),
    }),
    [usuario, login, logout, avisoPermissao],
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValor {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth precisa estar dentro de <AuthProvider>.");
  return ctx;
}
