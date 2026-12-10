import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import type { Perfil } from "../types";
import { AcessoNegado } from "../pages/AcessoNegado";

interface Props {
  perfis?: Perfil[];
  children?: React.ReactNode;
}

export function RotaProtegida({ perfis, children }: Props) {
  const { usuario } = useAuth();
  const location = useLocation();

  if (!usuario) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  if (perfis && !perfis.includes(usuario.perfil)) {
    return <AcessoNegado />;
  }
  return children ? <>{children}</> : <Outlet />;
}
