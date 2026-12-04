import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../api/api";

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const emailNorm = email.trim().toLowerCase();
    // RE01 / RE02 / RE03 - textos Marketing 03-12
    if (!emailNorm) { setError("Ingresá tu correo electrónico."); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNorm)) { setError("Revisá el correo. Por ejemplo: nombre@ejemplo.com."); return; }
    if (!password) { setError("Ingresá tu contraseña."); return; }
    setLoading(true);
    try {
      const data = await login(emailNorm, password);
      const user = data?.user || data?.data?.user;
      // Si es ADMIN va al panel, si no va a Mi campus
      if (String(user?.role || "").toUpperCase() === "ADMIN") navigate("/admin-dashboard", { replace: true });
      else navigate("/dashboard", { replace: true });
    } catch (err) {
      // AC04 - no decir si falló el correo o la contraseña
      setError("No pudimos iniciar sesión con esos datos. Revisá el correo y la contraseña.");
    } finally { setLoading(false); }
  };

  return (
    <div className="p-6 max-w-md mx-auto">
      <h1 className="text-3xl font-bold text-center">Iniciar sesión</h1>
      <p className="opacity-80 text-center mt-2">Seguí aprendiendo a tu ritmo.</p>
      {error && <div className="alert alert-error mt-6"><span>{error}</span></div>}
      <form onSubmit={handleSubmit} className="card bg-base-100 shadow p-6 mt-6">
        <label className="text-sm font-bold">Correo electrónico</label>
        <input className="input input-bordered w-full mb-3" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nombre@ejemplo.com" />
        <label className="text-sm font-bold">Contraseña</label>
        <input className="input input-bordered w-full mb-4" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Tu contraseña" />
        <button type="submit" className="btn btn-primary w-full" disabled={loading}>{loading ? "Ingresando..." : "Ingresar"}</button>
        <p className="text-sm text-center mt-4">¿No tenés cuenta? <Link to="/register" className="link link-primary">Crear cuenta</Link></p>
      </form>
    </div>
  );
}

export default Login;