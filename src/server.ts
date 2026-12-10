// Ponto de entrada da aplicação.
// Só junta as peças: repositórios reais + app HTTP, e sobe o servidor.
import { env } from "./config/env";
import { logger } from "./config/logger";
import { createApp } from "./api/app";
import { ProdutoRepositoryImpl } from "./infra/repositories/ProdutoRepositoryImpl";
import { CargaRepositoryImpl } from "./infra/repositories/CargaRepositoryImpl";
import { ClasseRiscoRepositoryImpl } from "./infra/repositories/ClasseRiscoRepositoryImpl";
import { GrupoCompatibilidadeRepositoryImpl } from "./infra/repositories/GrupoCompatibilidadeRepositoryImpl";
import { ResponsavelTecnicoRepositoryImpl } from "./infra/repositories/ResponsavelTecnicoRepositoryImpl";
import { UsuarioRepositoryImpl } from "./infra/repositories/UsuarioRepositoryImpl";
import { BcryptSenhaHasher } from "./infra/security/BcryptSenhaHasher";
import { JwtTokenService } from "./infra/security/JwtTokenService";

// Sem chave, ninguém conseguiria logar (ou, pior, qualquer um forjaria tokens):
// a API não sobe sem JWT_SECRET.
if (!env.jwtSecret) {
  logger.error("JWT_SECRET não foi definida. Copie a variável do .env.example para o .env.");
  process.exit(1);
}

const app = createApp({
  produtoRepository: new ProdutoRepositoryImpl(),
  cargaRepository: new CargaRepositoryImpl(),
  classeRiscoRepository: new ClasseRiscoRepositoryImpl(),
  grupoCompatibilidadeRepository: new GrupoCompatibilidadeRepositoryImpl(),
  responsavelTecnicoRepository: new ResponsavelTecnicoRepositoryImpl(),
  usuarioRepository: new UsuarioRepositoryImpl(),
  senhaHasher: new BcryptSenhaHasher(),
  tokenService: new JwtTokenService(env.jwtSecret, env.jwtValidadeSegundos),
});

app.listen(env.port, () => {
  logger.info(`QuimiPort API rodando na porta ${env.port}`);
});
