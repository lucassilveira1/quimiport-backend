// DTOs (formato de entrada) das rotas de administradores, operadores e despachantes.
import { z } from "zod";
import { CAMPOS_NAO_PERMITIDOS, textoObrigatorio } from "./common.dto";

const email = z
  .string({ required_error: "email é obrigatório", invalid_type_error: "email deve ser um texto" })
  .trim()
  .email("email deve ser um e-mail válido")
  .max(150, "email deve ter no máximo 150 caracteres");

/** Login: 3 a 50 caracteres entre letras, números, ponto, hífen e sublinhado; guardado em minúsculas. */
const login = z
  .string({ required_error: "login é obrigatório", invalid_type_error: "login deve ser um texto" })
  .trim()
  .toLowerCase()
  .min(3, "login deve ter no mínimo 3 caracteres")
  .max(50, "login deve ter no máximo 50 caracteres")
  .regex(/^[a-z0-9._-]+$/, "login só aceita letras sem acento, números, ponto, hífen e sublinhado");

// O bcrypt só considera os primeiros 72 bytes da senha: acima disso, recusa.
const senha = z
  .string({ required_error: "senha é obrigatória", invalid_type_error: "senha deve ser um texto" })
  .min(8, "senha deve ter no mínimo 8 caracteres")
  .refine((s) => Buffer.byteLength(s, "utf8") <= 72, "senha deve ter no máximo 72 bytes");

export const criarUsuarioSchema = z
  .object({ nome: textoObrigatorio("nome", 150), email, login, senha })
  .strict(CAMPOS_NAO_PERMITIDOS); // perfil vem da rota; id e datas são gerados
export type CriarUsuarioDTO = z.infer<typeof criarUsuarioSchema>;

// Login e perfil não mudam na edição.
export const atualizarUsuarioSchema = z
  .object({ nome: textoObrigatorio("nome", 150), email, senha: senha.optional() })
  .strict(CAMPOS_NAO_PERMITIDOS);
export type AtualizarUsuarioDTO = z.infer<typeof atualizarUsuarioSchema>;

// Na autenticação, só exige os campos: as regras de formato valem no cadastro.
export const autenticacaoSchema = z
  .object({
    login: textoObrigatorio("login", 50),
    senha: z
      .string({ required_error: "senha é obrigatória", invalid_type_error: "senha deve ser um texto" })
      .min(1, "senha é obrigatória")
      .max(200, "senha deve ter no máximo 200 caracteres"),
  })
  .strict(CAMPOS_NAO_PERMITIDOS);
export type AutenticacaoDTO = z.infer<typeof autenticacaoSchema>;

const inteiro = (campo: string, padrao: number, max?: number) => {
  let numero = z.coerce
    .number({ invalid_type_error: `${campo} deve ser um número` })
    .int(`${campo} deve ser um número inteiro`)
    .min(1, `${campo} deve ser maior que zero`);
  if (max) numero = numero.max(max, `${campo} deve ser no máximo ${max}`);
  return numero.default(padrao);
};

export const LIMITE_PADRAO = 10;
export const LIMITE_MAXIMO = 100;

export const listarUsuariosQuerySchema = z.object({
  pagina: inteiro("pagina", 1),
  limite: inteiro("limite", LIMITE_PADRAO, LIMITE_MAXIMO),
  login: z.string({ invalid_type_error: "login deve ser um texto" }).trim().max(50).optional(),
});
export type ListarUsuariosQueryDTO = z.infer<typeof listarUsuariosQuerySchema>;
