import { api } from "./api";
import { criarTokenMock } from "./token";
import type { CredenciaisLogin, Perfil } from "../types";

export const AUTH_MOCK = import.meta.env.VITE_AUTH_MOCK === "true";

export const ROTA_LOGIN: Record<Perfil, string> = {
  operador: "/operadores/autenticacao",
  despachante: "/despachantes/autenticacao",
  administrador: "/administradores/autenticacao",
};

interface RespostaLogin {
  dados?: { token?: string };
  token?: string;
}

export async function autenticar({ login, senha, perfil }: CredenciaisLogin): Promise<string> {
  if (AUTH_MOCK) return criarTokenMock(login, perfil);

  const { data } = await api.post<RespostaLogin>(
    ROTA_LOGIN[perfil],
    { login, senha },
    { semRedirecionar401: true },
  );
  const token = data.dados?.token ?? data.token;
  if (!token) throw new Error("A API não devolveu o token de acesso.");
  return token;
}
