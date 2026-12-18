import { useEffect } from "react";
import { Link } from "react-router-dom";

function DashboardAdmin() {
  let sessionUser = null;
  try { sessionUser = JSON.parse(localStorage.getItem("user") || "null"); } catch { sessionUser = null; }
  const isAdmin = String(sessionUser?.role || "").toUpperCase() === "ADMIN";
  const hasSession = !!localStorage.getItem("token");

  useEffect(() => {
    document.title = "Administración | SkillUp Campus";
  }, []);

  if (!hasSession) {
    return (
      <div className="p-6 max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold">Administración del campus</h1>
        <p className="mt-4">Iniciá sesión para continuar.</p>
        <Link to="/login" className="btn btn-primary mt-4">Ir a Login</Link>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="p-6 max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold">Administración del campus</h1>
        <p className="mt-4">Esta sección es solo para administradores.</p>
        <Link to="/" className="btn btn-primary mt-4">Volver a Inicio</Link>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold">Administración del campus</h1>
      <p className="opacity-80 mt-2">Gestioná los cursos, los usuarios y las inscripciones de SkillUp Campus.</p>
      <div className="stats shadow mt-6 w-full">
        <div className="stat">
          <div className="stat-title">Cursos publicados</div>
          <div className="stat-value">6</div>
          <div className="stat-desc">Catálogo público</div>
        </div>
      </div>
      <Link to="/catalogo" className="btn btn-primary mt-6">Ver catálogo</Link>
    </div>
  );
}

export default DashboardAdmin;