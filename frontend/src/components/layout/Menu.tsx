import { NavLink } from "react-router-dom";
import styled from "styled-components";
import { useAuth } from "../../contexts/AuthContext";
import { paginasDoMenu } from "../../rotas/permissoes";

const Lista = styled.ul`
  list-style: none;
  margin: 0;
  padding: ${({ theme }) => theme.espaco(2)};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.espaco(1)};
`;

const Link = styled(NavLink)`
  display: flex;
  align-items: center;
  min-height: 44px;
  padding: 0 ${({ theme }) => theme.espaco(4)};
  border-radius: ${({ theme }) => theme.raio};
  color: #d9e4ee;
  text-decoration: none;
  font-weight: 500;

  &:hover { background: rgba(255, 255, 255, 0.08); color: #fff; }

  &.active {
    background: rgba(255, 255, 255, 0.14);
    color: #fff;
    box-shadow: inset 3px 0 0 ${({ theme }) => theme.cores.destaque};
  }
`;

export function Menu({ onNavegar }: { onNavegar?: () => void }) {
  const { usuario } = useAuth();
  const paginas = paginasDoMenu(usuario?.perfil);

  return (
    <nav aria-label="Menu principal">
      <Lista>
        {paginas.map((p) => (
          <li key={p.chave}>
            <Link to={p.caminho} end onClick={onNavegar}>
              {p.titulo}
            </Link>
          </li>
        ))}
      </Lista>
    </nav>
  );
}
