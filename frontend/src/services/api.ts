import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { lerToken, removerToken } from "./token";
import { criarErroApi, type ErroApi } from "./ErroApi";

export const API_URL: string = import.meta.env.VITE_API_URL || "/api";

export const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

// semRedirecionar401: usado no login, onde 401 significa senha errada
declare module "axios" {
  interface AxiosRequestConfig {
    semRedirecionar401?: boolean;
  }
}

interface Handlers {
  onNaoAutenticado: () => void;
  onSemPermissao: (erro: ErroApi) => void;
}

const handlers: Handlers = {
  onNaoAutenticado: () => {
    if (window.location.pathname !== "/login") window.location.assign("/login?sessao=expirada");
  },
  onSemPermissao: () => {},
};

export function registrarHandlersDeAuth(novos: Partial<Handlers>): void {
  Object.assign(handlers, novos);
}

export function adicionarToken(config: InternalAxiosRequestConfig): InternalAxiosRequestConfig {
  const token = lerToken();
  if (token) config.headers.set("Authorization", `Bearer ${token}`);
  return config;
}

export function tratarErroResposta(erro: unknown): Promise<never> {
  if (!axios.isAxiosError(erro)) return Promise.reject(erro);

  const e = erro as AxiosError;
  const status = e.response?.status ?? 0;
  const erroApi = criarErroApi(status, e.response?.data);

  if (status === 401 && !e.config?.semRedirecionar401) {
    removerToken();
    handlers.onNaoAutenticado();
  } else if (status === 403) {
    handlers.onSemPermissao(erroApi);
  }

  return Promise.reject(erroApi);
}

api.interceptors.request.use(adicionarToken);
api.interceptors.response.use((resposta) => resposta, tratarErroResposta);
