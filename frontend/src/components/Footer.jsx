import { Link } from "react-router-dom";
function Footer() {
  let user = null;
  try { user = JSON.parse(localStorage.getItem("user") || "null"); } catch { user = null; }
  const isAdmin = user?.role === "ADMIN";
  const isLogged = !!user;
  return (
    <footer className="bg-neutral text-neutral-content p-6 mt-8">
      <div className="max-w-6xl mx-auto flex flex-wrap gap-4 justify-between">
        <div><p className="font-bold">SkillUp Campus</p><p className="text-sm opacity-80">Cursos de tecnología</p></div>
        <nav className="flex flex-wrap gap-4">
          <Link to="/">Inicio</Link>
          <Link to="/catalogo">Cursos</Link>
		  <Link to="/terminos">Términos</Link>
          {isLogged ? (isAdmin ? <Link to="/admin-dashboard">Administración</Link> : <Link to="/dashboard">Mi campus</Link>) : (<><Link to="/login">Entrar</Link><Link to="/register">Crear cuenta</Link></>)}
        </nav>
      </div>
    </footer>
  );
}
export default Footer;