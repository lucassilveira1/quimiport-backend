// Centraliza a leitura de variáveis de ambiente.
import "dotenv/config";

export const env = {
  port: Number(process.env.PORT) || 3000,
  databaseUrl: process.env.DATABASE_URL || "",
  nodeEnv: process.env.NODE_ENV || "development",
  jwtSecret: process.env.JWT_SECRET || "",
  /** Validade do token em segundos (padrão: 8 horas). */
  jwtValidadeSegundos: Number(process.env.JWT_VALIDADE_SEGUNDOS) || 8 * 60 * 60,
};
