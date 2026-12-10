// Cria o primeiro administrador (não há rota de cadastro de administradores).
// Roda no start do container, depois das migrations (ver Dockerfile), ou com `npm run db:seed`.
//
// Só age quando NÃO existe nenhum administrador: rodar de novo não duplica nada
// e não sobrescreve a senha de quem já trocou. Lê os dados das variáveis
// ADMIN_NOME, ADMIN_EMAIL, ADMIN_LOGIN e ADMIN_SENHA (ver .env.example).
import "dotenv/config";
import { CriarUsuario } from "../../application/use-cases/usuario/CriarUsuario";
import { criarUsuarioSchema } from "../../api/dtos/usuario.dto";
import { Perfil } from "../../domain/enums/Perfil";
import { logger } from "../../config/logger";
import { UsuarioRepositoryImpl } from "../repositories/UsuarioRepositoryImpl";
import { BcryptSenhaHasher } from "../security/BcryptSenhaHasher";
import { db } from "./index";

async function main(): Promise<void> {
  const repositorio = new UsuarioRepositoryImpl();

  if ((await repositorio.contarPorPerfil(Perfil.ADMINISTRADOR)) > 0) {
    logger.info("Seed: já existe administrador, nada a fazer.");
    return;
  }

  if (!process.env.ADMIN_SENHA) {
    logger.warn("Seed: nenhum administrador cadastrado e ADMIN_SENHA não definida. Defina-a no .env e rode `npm run db:seed`.");
    return;
  }

  // Mesmas regras de formato do POST /operadores (login, e-mail, tamanho da senha).
  const dados = criarUsuarioSchema.safeParse({
    nome: process.env.ADMIN_NOME || "Administrador",
    email: process.env.ADMIN_EMAIL || "admin@quimiport.local",
    login: process.env.ADMIN_LOGIN || "admin",
    senha: process.env.ADMIN_SENHA,
  });
  if (!dados.success) {
    throw new Error(`Seed: dados do administrador inválidos: ${dados.error.issues.map((i) => i.message).join("; ")}`);
  }

  const admin = await new CriarUsuario(repositorio, new BcryptSenhaHasher()).executar(Perfil.ADMINISTRADOR, dados.data);
  logger.info(`Seed: administrador "${admin.login}" criado.`);
}

main()
  .catch((err) => {
    logger.error("Falha no seed do administrador.", err);
    process.exitCode = 1;
  })
  .finally(() => db.$client.end());
