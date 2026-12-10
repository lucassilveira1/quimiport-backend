// Contrato para gerar e conferir o hash das senhas.
// Implementado com bcrypt em src/infra/security/BcryptSenhaHasher.ts.

export interface SenhaHasher {
  gerarHash(senha: string): Promise<string>;
  /** true se a senha corresponde ao hash (usado na autenticação). */
  conferir(senha: string, hash: string): Promise<boolean>;
}
