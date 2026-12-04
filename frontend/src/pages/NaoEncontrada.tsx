import { Link } from "react-router-dom";
import { Cartao } from "../components/ui";

export function NaoEncontrada() {
  return (
    <Cartao>
      <h1>Página não encontrada</h1>
      <p>O endereço acessado não existe.</p>
      <Link to="/">Voltar para o início</Link>
    </Cartao>
  );
}
