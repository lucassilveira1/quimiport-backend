// GET: todos os perfis. POST/PUT/PATCH: operador e administrador.
import type { Perfil } from "../types";

export interface Pagina {
  chave: string;
  caminho: string;
  titulo: string;
  perfis: Perfil[];
  mostrarNoMenu: boolean;
}

const TODOS: Perfil[] = ["administrador", "operador", "despachante"];
const QUEM_ALTERA: Perfil[] = ["administrador", "operador"];

export const PAGINAS = {
  listaCargas: { chave: "listaCargas", caminho: "/cargas", titulo: "Cargas", perfis: TODOS, mostrarNoMenu: true },
  registrarCarga: {
    chave: "registrarCarga",
    caminho: "/cargas/nova",
    titulo: "Registrar carga",
    perfis: QUEM_ALTERA,
    mostrarNoMenu: true,
  },
  detalheCarga: {
    chave: "detalheCarga",
    caminho: "/cargas/:id",
    titulo: "Detalhes da carga",
    perfis: TODOS,
    mostrarNoMenu: false,
  },
  statusCarga: {
    chave: "statusCarga",
    caminho: "/cargas/:id/status",
    titulo: "Atualizar status",
    perfis: QUEM_ALTERA,
    mostrarNoMenu: false,
  },
  produtos: { chave: "produtos", caminho: "/produtos", titulo: "Produtos químicos", perfis: TODOS, mostrarNoMenu: true },
  administracao: {
    chave: "administracao",
    caminho: "/administracao",
    titulo: "Administração",
    perfis: QUEM_ALTERA,
    mostrarNoMenu: true,
  },
} satisfies Record<string, Pagina>;

export type ChavePagina = keyof typeof PAGINAS;

export function podeAcessar(perfil: Perfil | undefined, pagina: Pagina): boolean {
  return !!perfil && pagina.perfis.includes(perfil);
}

export function paginasDoMenu(perfil: Perfil | undefined): Pagina[] {
  return Object.values(PAGINAS as Record<string, Pagina>).filter((p) => p.mostrarNoMenu && podeAcessar(perfil, p));
}

export function podeAlterar(perfil: Perfil | undefined): boolean {
  return !!perfil && QUEM_ALTERA.includes(perfil);
}

export function caminhoPara(pagina: Pagina, params: Record<string, string> = {}): string {
  return pagina.caminho.replace(/:(\w+)/g, (_, nome: string) => encodeURIComponent(params[nome] ?? ""));
}

export function paginaInicial(perfil: Perfil | undefined): string {
  return paginasDoMenu(perfil)[0]?.caminho ?? "/login";
}
