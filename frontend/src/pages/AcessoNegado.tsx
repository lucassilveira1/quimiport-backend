import { Link } from "react-router-dom";
import { Cartao } from "../components/ui";
import { useAuth } from "../contexts/AuthContext";
import { paginaInicial } from "../rotas/permissoes";
import { NOME_PERFIL } from "../types";

export function AcessoNegado() {
  const { usuario } = useAuth();
  return (
    <Cartao role="alert">
      <h1>Acesso negado</h1>
      <p>
        O perfil <strong>{usuario ? NOME_PERFIL[usuario.perfil] : "atual"}</strong> não tem permissão para abrir esta página.
      </p>
      <Link to={paginaInicial(usuario?.perfil)}>Voltar para o início</Link>
    </Cartao>
  );
}
