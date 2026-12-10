import { Usuario } from '../../src/domain/entities/Usuario';
import { Perfil } from '../../src/domain/enums/Perfil';
import { DomainError } from '../../src/domain/errors/DomainError';

describe('Usuario', () => {
  const props = {
    nome: '  Ana Operadora ',
    email: ' Ana@QuimiPort.com.br ',
    login: '  Ana.Op ',
    senhaHash: '$2a$10$hash',
    perfil: Perfil.OPERADOR,
  };

  it('cria usuário com login e e-mail normalizados (trim + minúsculas)', () => {
    const usuario = Usuario.criar(props);
    expect(usuario).toMatchObject({ nome: 'Ana Operadora', email: 'ana@quimiport.com.br', login: 'ana.op' });
    expect(usuario.createdAt).toEqual(usuario.updatedAt);
  });

  it.each([
    ['nome', 'NOME_OBRIGATORIO'],
    ['email', 'EMAIL_OBRIGATORIO'],
    ['login', 'LOGIN_OBRIGATORIO'],
    ['senhaHash', 'SENHA_OBRIGATORIA'],
  ])('não cria usuário sem %s (%s)', (campo, codigo) => {
    expect(() => Usuario.criar({ ...props, [campo]: '' })).toThrow(
      expect.objectContaining({ code: codigo })
    );
  });

  it('não cria usuário com perfil inexistente', () => {
    expect(() => Usuario.criar({ ...props, perfil: 'gerente' as Perfil })).toThrow(DomainError);
  });

  it('alterar troca nome e e-mail e mantém a senha se não vier hash novo', () => {
    const usuario = Usuario.criar(props);
    usuario.alterar({ nome: 'Ana Souza', email: 'ana.souza@quimiport.com.br' });
    expect(usuario).toMatchObject({ nome: 'Ana Souza', email: 'ana.souza@quimiport.com.br', senhaHash: props.senhaHash });
  });

  it('alterar troca a senha quando vem hash novo', () => {
    const usuario = Usuario.criar(props);
    usuario.alterar({ nome: 'Ana', email: 'ana@x.com', senhaHash: '$2a$10$novo' });
    expect(usuario.senhaHash).toBe('$2a$10$novo');
  });

  it('toJSON não expõe o hash da senha', () => {
    const json = Usuario.criar(props).toJSON();
    expect(json).not.toHaveProperty('senhaHash');
    expect(JSON.stringify(json)).not.toContain(props.senhaHash);
  });
});
