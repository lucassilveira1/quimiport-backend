import { and, asc, count, eq, ilike, SQL } from "drizzle-orm";
import { FiltroUsuarios, PaginaUsuarios, UsuarioRepository } from "../../application/repositories/UsuarioRepository";
import { Usuario } from "../../domain/entities/Usuario";
import { Perfil } from "../../domain/enums/Perfil";
import { DomainError } from "../../domain/errors/DomainError";
import { db } from "../database";
import { usuario } from "../database/schema";

type LinhaUsuario = typeof usuario.$inferSelect;

function paraEntidade(linha: LinhaUsuario): Usuario {
  return Usuario.reidratar({ ...linha, perfil: linha.perfil as Perfil });
}

/** Erro do Postgres para UNIQUE violado (o Drizzle pode embrulhar o erro original em `cause`). */
function violouUnique(err: unknown): boolean {
  const e = err as { code?: string; cause?: { code?: string } };
  return e?.code === "23505" || e?.cause?.code === "23505";
}

/** Escapa %, _ e \ para que o filtro procure o texto literal dentro do login. */
function contendo(texto: string): string {
  return `%${texto.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
}

export class UsuarioRepositoryImpl implements UsuarioRepository {
  async criar(novo: Usuario): Promise<Usuario> {
    try {
      const [linha] = await db
        .insert(usuario)
        .values({
          id: novo.id,
          nome: novo.nome,
          email: novo.email,
          login: novo.login,
          senhaHash: novo.senhaHash,
          perfil: novo.perfil,
          createdAt: novo.createdAt,
          updatedAt: novo.updatedAt,
        })
        .returning();
      return paraEntidade(linha);
    } catch (err) {
      // Dois cadastros simultâneos com o mesmo login: o UNIQUE do banco desempata.
      if (violouUnique(err)) {
        throw new DomainError("LOGIN_JA_CADASTRADO", `O login "${novo.login}" já está em uso.`);
      }
      throw err;
    }
  }

  async buscarPorId(id: string): Promise<Usuario | null> {
    const [linha] = await db.select().from(usuario).where(eq(usuario.id, id)).limit(1);
    return linha ? paraEntidade(linha) : null;
  }

  async buscarPorLogin(login: string): Promise<Usuario | null> {
    const [linha] = await db.select().from(usuario).where(eq(usuario.login, login)).limit(1);
    return linha ? paraEntidade(linha) : null;
  }

  async listar({ perfil, login, pagina, limite }: FiltroUsuarios): Promise<PaginaUsuarios> {
    const condicoes: SQL[] = [eq(usuario.perfil, perfil)];
    if (login) condicoes.push(ilike(usuario.login, contendo(login)));
    const onde = and(...condicoes);

    const [linhas, [{ total }]] = await Promise.all([
      db
        .select()
        .from(usuario)
        .where(onde)
        .orderBy(asc(usuario.login))
        .limit(limite)
        .offset((pagina - 1) * limite),
      db.select({ total: count() }).from(usuario).where(onde),
    ]);
    return { itens: linhas.map(paraEntidade), total };
  }

  async contarPorPerfil(perfil: Perfil): Promise<number> {
    const [{ total }] = await db.select({ total: count() }).from(usuario).where(eq(usuario.perfil, perfil));
    return total;
  }

  async atualizar(alterado: Usuario): Promise<Usuario> {
    const [linha] = await db
      .update(usuario)
      .set({
        nome: alterado.nome,
        email: alterado.email,
        senhaHash: alterado.senhaHash,
        updatedAt: alterado.updatedAt,
      })
      .where(eq(usuario.id, alterado.id))
      .returning();
    return paraEntidade(linha);
  }

  async excluir(id: string): Promise<void> {
    await db.delete(usuario).where(eq(usuario.id, id));
  }
}
