// Busca o usuário pelo id e confere se ele é do perfil da rota.
// Ex.: PUT /operadores/:id com o id de um despachante → 404 (não é um operador).

import { UsuarioRepository } from "../../repositories/UsuarioRepository";
import { Usuario } from "../../../domain/entities/Usuario";
import { NOME_PERFIL, Perfil } from "../../../domain/enums/Perfil";
import { DomainError } from "../../../domain/errors/DomainError";

export async function buscarUsuarioDoPerfil(
  usuarioRepository: UsuarioRepository,
  perfil: Perfil,
  id: string
): Promise<Usuario> {
  const usuario = await usuarioRepository.buscarPorId(id);
  if (!usuario || usuario.perfil !== perfil) {
    throw new DomainError("USUARIO_NAO_ENCONTRADO", `${NOME_PERFIL[perfil]} não encontrado.`);
  }
  return usuario;
}
