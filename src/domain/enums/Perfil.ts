/** Perfis de usuário do QuimiPort (Fase 3). */
export enum Perfil {
  ADMINISTRADOR = 'administrador',
  OPERADOR = 'operador',
  DESPACHANTE = 'despachante',
}

/** Nome do perfil para mensagens ("Operador não encontrado."). */
export const NOME_PERFIL: Record<Perfil, string> = {
  [Perfil.ADMINISTRADOR]: 'Administrador',
  [Perfil.OPERADOR]: 'Operador',
  [Perfil.DESPACHANTE]: 'Despachante',
};
