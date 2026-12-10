// Hash de senha com bcrypt (biblioteca bcryptjs, em JavaScript puro: não precisa
// compilar nada no Docker). O custo padrão 10 leva ~100 ms por hash, o que deixa
// ataques de força bruta lentos; os testes usam custo menor para rodar rápido.
import bcrypt from "bcryptjs";
import { SenhaHasher } from "../../application/services/SenhaHasher";

export class BcryptSenhaHasher implements SenhaHasher {
  constructor(private readonly custo = 10) {}

  gerarHash(senha: string): Promise<string> {
    return bcrypt.hash(senha, this.custo);
  }

  conferir(senha: string, hash: string): Promise<boolean> {
    return bcrypt.compare(senha, hash);
  }
}
