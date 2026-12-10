import { sql } from "drizzle-orm";
import { check, index, pgTable, text, timestamp, uuid, varchar } from "drizzle-orm/pg-core";

/**
 * Administradores, operadores e despachantes ficam na mesma tabela, separados
 * pela coluna perfil. O login é único na tabela inteira (não por perfil).
 * A senha nunca é guardada: só o hash bcrypt.
 */
export const usuario = pgTable(
  "usuario",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    nome: text("nome").notNull(),
    email: varchar("email", { length: 150 }).notNull(),
    login: varchar("login", { length: 50 }).notNull().unique(),
    senhaHash: text("senha_hash").notNull(),
    perfil: varchar("perfil", { length: 20 }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (tabela) => [
    index("usuario_perfil_idx").on(tabela.perfil),
    check("usuario_perfil_check", sql`${tabela.perfil} IN ('administrador', 'operador', 'despachante')`),
    // O domínio grava o login em minúsculas; assim "Joao" e "joao" não viram dois usuários.
    check("usuario_login_minusculo_check", sql`${tabela.login} = lower(${tabela.login})`),
  ]
);
