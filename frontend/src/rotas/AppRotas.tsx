import { Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "../components/layout/Layout";
import { useAuth } from "../contexts/AuthContext";
import { Login } from "../pages/Login";
import { NaoEncontrada } from "../pages/NaoEncontrada";
import { Componentes } from "../pages/Componentes";
import { ListaCargas } from "../pages/cargas/ListaCargas";
import { DetalheCarga } from "../pages/cargas/DetalheCarga";
import { RegistrarCarga } from "../pages/cargas/RegistrarCarga";
import { AtualizarStatus } from "../pages/cargas/AtualizarStatus";
import { Produtos } from "../pages/produtos/Produtos";
import { Administracao } from "../pages/administracao/Administracao";
import { PAGINAS, paginaInicial } from "./permissoes";
import { RotaProtegida } from "./RotaProtegida";

function Inicio() {
  const { usuario } = useAuth();
  return <Navigate to={paginaInicial(usuario?.perfil)} replace />;
}

export function AppRotas() {
  const protegida = (pagina: { perfis: typeof PAGINAS.listaCargas.perfis }, elemento: React.ReactNode) => (
    <RotaProtegida perfis={pagina.perfis}>{elemento}</RotaProtegida>
  );

  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<RotaProtegida />}>
        <Route element={<Layout />}>
          <Route index element={<Inicio />} />
          <Route path={PAGINAS.listaCargas.caminho} element={protegida(PAGINAS.listaCargas, <ListaCargas />)} />
          <Route path={PAGINAS.registrarCarga.caminho} element={protegida(PAGINAS.registrarCarga, <RegistrarCarga />)} />
          <Route path={PAGINAS.detalheCarga.caminho} element={protegida(PAGINAS.detalheCarga, <DetalheCarga />)} />
          <Route path={PAGINAS.statusCarga.caminho} element={protegida(PAGINAS.statusCarga, <AtualizarStatus />)} />
          <Route path={PAGINAS.produtos.caminho} element={protegida(PAGINAS.produtos, <Produtos />)} />
          <Route path={PAGINAS.administracao.caminho} element={protegida(PAGINAS.administracao, <Administracao />)} />
          <Route path="/componentes" element={<Componentes />} />
          <Route path="*" element={<NaoEncontrada />} />
        </Route>
      </Route>
    </Routes>
  );
}
