import type { PayloadToken, Perfil, UsuarioLogado } from "../types";
import { PERFIS } from "../types";

const CHAVE = "quimiport:token";

export function salvarToken(token: string): void {
  localStorage.setItem(CHAVE, token);
}

export function lerToken(): string | null {
  return localStorage.getItem(CHAVE);
}

export function removerToken(): void {
  localStorage.removeItem(CHAVE);
}

function base64UrlParaTexto(parte: string): string {
  const base64 = parte.replace(/-/g, "+").replace(/_/g, "/");
  const preenchido = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  const binario = atob(preenchido);
  const bytes = Uint8Array.from(binario, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function textoParaBase64Url(texto: string): string {
  const bytes = new TextEncoder().encode(texto);
  const binario = String.fromCharCode(...bytes);
  return btoa(binario).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

// A assinatura é validada pelo back; aqui só lemos o payload.
export function decodificarToken(token: string): PayloadToken | null {
  try {
    const partes = token.split(".");
    if (partes.length !== 3) return null;
    const payload = JSON.parse(base64UrlParaTexto(partes[1]));
    if (!payload || typeof payload.id !== "string" || !PERFIS.includes(payload.perfil)) return null;
    return payload as PayloadToken;
  } catch {
    return null;
  }
}

export function tokenExpirado(payload: PayloadToken, agoraMs = Date.now()): boolean {
  return typeof payload.exp === "number" && payload.exp * 1000 <= agoraMs;
}

export function usuarioDoToken(token: string | null): UsuarioLogado | null {
  if (!token) return null;
  const payload = decodificarToken(token);
  if (!payload || tokenExpirado(payload)) return null;
  const { id, perfil, login, nome } = payload;
  return { id, perfil, login, nome };
}

// Usado apenas com VITE_AUTH_MOCK=true
export function criarTokenMock(login: string, perfil: Perfil): string {
  const cabecalho = textoParaBase64Url(JSON.stringify({ alg: "none", typ: "JWT" }));
  const agora = Math.floor(Date.now() / 1000);
  const payload = textoParaBase64Url(
    JSON.stringify({ id: `mock-${perfil}`, perfil, login, iat: agora, exp: agora + 8 * 60 * 60 }),
  );
  return `${cabecalho}.${payload}.mock`;
}
