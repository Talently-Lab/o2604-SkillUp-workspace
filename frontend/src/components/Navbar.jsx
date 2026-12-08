import { Link, useNavigate } from "react-router-dom";
import { logout } from "../api/api";

function Navbar() {
    const navigate = useNavigate();
    let user = null;
    try {
      user = JSON.parse(localStorage.getItem("user") || "null");
    } catch { user = null; }
    const isAdmin = user?.role === "ADMIN";
    const isLogged = !!user;

    const handleLogout = () => {
      logout();
      navigate("/");
      window.location.reload();
    };

    return (
        <nav className="bg-primary text-primary-content px-4 py-3 w-full max-w-full overflow-x-hidden" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0, flex: "1 1 auto" }}>
                <Link to="/" className="flex items-center gap-3 min-w-0">
                    <img src="/logo_icono.svg" alt="SkillUp Campus" className="h-10 shrink-0" />
                    <span className="text-lg font-bold whitespace-nowrap truncate">SkillUp Campus</span>
                </Link>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "4px", flex: "1 1 auto" }}>
                <ul className="menu menu-horizontal px-1 items-center gap-1" style={{ display: "flex", flexWrap: "wrap", padding: 0, margin: 0 }}>
                    <li><Link to="/">Inicio</Link></li>
                    <li><Link to="/catalogo">Cursos</Link></li>
                    {isLogged ? (
                      <>
                        {isAdmin ? (
                          <li><Link to="/admin-dashboard">Administración</Link></li>
                        ) : (
                          <li><Link to="/dashboard">Mi campus</Link></li>
                        )}
                        <li><span className="opacity-90">Hola, {user?.name || "Estudiante"}</span></li>
                        <li>
                          <button onClick={handleLogout} className="btn btn-sm" style={{ border: "1px solid #fff", color: "#fff", backgroundColor: "#243B53", minHeight: "44px" }}>
                            Salir
                          </button>
                        </li>
                      </>
                    ) : (
                      <>
                        <li>
                            <Link to="/login" className="btn btn-sm" style={{ border: "1px solid #fff", color: "#fff", backgroundColor: "#243B53", minHeight: "44px" }}>
                                Entrar
                            </Link>
                        </li>
                        <li>
                            <Link to="/register" className="btn btn-secondary btn-sm" style={{ minHeight: "44px" }}>
                                Crear cuenta
                            </Link>
                        </li>
                      </>
                    )}
                </ul>
            </div>
        </nav>
    );
}

export default Navbar;