import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation, useSearchParams } from "react-router-dom";
import { login, saveSession } from "../api/api";
function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  useEffect(() => {
    document.title = "Acceder al campus | SkillUp Campus";
    const preEmail = searchParams.get("email");
    if (preEmail) setEmail(preEmail);
    if (location.state?.fromCourse) setInfo("Ingresá a tu cuenta para inscribirte en este curso.");
    if (location.state?.needLogin) setInfo("Ingresá a tu cuenta para continuar.");
  }, []);
  const handleSubmit = async (e) => {
    e.preventDefault(); setError(""); setInfo("");
    const emailNorm = email.trim().toLowerCase();
    if (!emailNorm) { setError("Ingresá tu correo electrónico."); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNorm)) { setError("Revisá el correo. Por ejemplo: nombre@ejemplo.com."); return; }
    if (!password) { setError("Ingresá tu contraseña."); return; }
    setLoading(true);
    try {
      const data = await login(emailNorm, password);
      const user = data?.user || data?.data?.user;
      const returnTo = location.state?.returnTo;
      if (returnTo) navigate(returnTo, { replace: true });
      else if (String(user?.role || "").toUpperCase() === "ADMIN") navigate("/admin", { replace: true });
      else navigate("/dashboard", { replace: true });
    } catch (err) {
      setLoading(false);
      if (err.message === "NO_CONNECTION") {
        const isAdmin = emailNorm === "admin@skillup.com";
        saveSession(isAdmin ? "demo-admin" : "demo-estudiante", { id: isAdmin ? "admin1" : "u1", name: isAdmin ? "Admin SkillUp" : "Estudiante Demo", email: emailNorm, role: isAdmin ? "ADMIN" : "ESTUDIANTE" });
        const returnTo = location.state?.returnTo;
        if (returnTo) navigate(returnTo, { replace: true });
        else navigate(isAdmin ? "/admin" : "/catalogo", { replace: true });
        return;
      }
      if (err.status === 429) { setError("Esperá un momento para volver a ingresar."); }
else if (err.status === 401 || err.status === 400) { setError("No pudimos iniciar sesión con esos datos. Revisá el correo y la contraseña."); }
else {
  setError("No pudimos iniciar sesión en este momento. Volvé a intentar en unos minutos.");
      }
    }
  };
  return (
    <div className="p-6 max-w-md mx-auto">
      <h1 className="text-3xl font-bold text-center">Entrá a SkillUp Campus</h1>
      <p className="opacity-80 text-center mt-2">Ingresá para seguir aprendiendo o elegir tu próximo curso.</p>
      {info && <div role="alert" style={{ backgroundColor: "#EFF6FF", color: "#1E40AF", border: "1px solid #1D4ED8", borderRadius: "8px", padding: "12px", display: "flex", gap: "8px", marginTop: "16px" }}><span aria-hidden="true">ℹ</span><span>{info}</span></div>}
      {error && <div role="alert" style={{ backgroundColor: "#FEF2F2", color: "#7F1D1D", border: "1px solid #B91C1C", borderRadius: "8px", padding: "12px", display: "flex", gap: "8px", marginTop: "16px" }}><span aria-hidden="true">⚠</span><span>{error}</span></div>}
      <form onSubmit={handleSubmit} className="card bg-base-100 shadow p-6 mt-6" noValidate>
        <label className="text-sm font-bold">Correo electrónico</label>
		<input name="email" className="input input-bordered w-full mb-3" type="text" inputMode="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nombre@ejemplo.com" />
        <label className="text-sm font-bold">Contraseña</label>
        <div className="relative mb-4">
  <input name="current-password" className="input input-bordered w-full pr-24" type={showPassword ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Tu contraseña" />
  <button type="button" className="btn btn-ghost btn-xs absolute right-2 top-1/2 -translate-y-1/2" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}>
    {showPassword ? "Ocultar" : "Mostrar"}
  </button>
</div>
        <button type="submit" className="btn btn-primary w-full" disabled={loading}>{loading ? "Ingresando…" : "Ingresar"}</button>
        <p className="text-sm text-center mt-4">¿Todavía no tenés cuenta? <Link to="/register" className="link link-primary">Creá tu cuenta</Link>.</p>
      </form>
    </div>
  );
}
export default Login;