import { Navigate } from "react-router-dom";

function RotaProtegida({ children }) {
  const autenticado = sessionStorage.getItem("autenticado");

  if (autenticado !== "sim") {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default RotaProtegida;