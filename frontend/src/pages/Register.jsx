import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { sign_up } from "../api/api";
function Register() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isDuplicate, setIsDuplicate] = useState(false);
  const [loading, setLoading] = useState(false);
  const handleSubmit = async (e) => {
    e.preventDefault(); setError(""); setIsDuplicate(false);
    const emailNorm = email.trim().toLowerCase();
    if (!name.trim()) { setError("Ingresá tu nombre."); return; }
    if (!emailNorm || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNorm)) { setError("Revisá el correo. Por ejemplo: nombre@ejemplo.com."); return; }
    if (!password || password.length < 8) { setError("La contraseña tiene que tener al menos 8 caracteres."); return; }
    setLoading(true);
    try {
      await sign_up(name.trim(), emailNorm, password);
      navigate("/login", { state: { justRegistered: true } });
    } catch (err) {
      setLoading(false);
      if (err.status === 400 || err.status === 409 || String(err.message||"").toLowerCase().includes("ya existe") || String(err.message||"").toLowerCase().includes("en uso")) {
        setIsDuplicate(true);
        setError("Ese correo ya está en uso. Iniciá sesión o usá otro correo.");
      } else {
        setError("No pudimos crear tu cuenta en este momento. Volvé a intentar en unos minutos.");
      }
    }
  };
  return (
    <div className="p-6 max-w-md mx-auto">
      <h1 className="text-3xl font-bold text-center">Creá tu cuenta</h1>
      <p className="opacity-80 text-center mt-2">Empezá a aprender hoy.</p>
      {error && (
        <div role="alert" style={{ backgroundColor: "#FEF2F2", color: "#7F1D1D", border: "1px solid #B91C1C", borderRadius: "8px", padding: "12px", display: "flex", gap: "8px", marginTop: "16px" }}>
          <span aria-hidden="true">⚠️</span>
          <span>{error} {isDuplicate && (<> <Link to={`/login?email=${encodeURIComponent(email.trim().toLowerCase())}`} className="link font-bold">Iniciar sesión</Link></>)}</span>
        </div>
      )}
      <form onSubmit={handleSubmit} className="card bg-base-100 shadow p-6 mt-6">
        <label className="text-sm font-bold">Nombre</label>
        <input className="input input-bordered w-full mb-3" value={name} onChange={(e)=>setName(e.target.value)} placeholder="Tu nombre" />
        <label className="text-sm font-bold">Correo electrónico</label>
        <input className="input input-bordered w-full mb-3" type="email" value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="nombre@ejemplo.com" />
        <label className="text-sm font-bold">Contraseña</label>
        <input className="input input-bordered w-full mb-4" type="password" value={password} onChange={(e)=>setPassword(e.target.value)} placeholder="Mínimo 8 caracteres" />
        <button type="submit" className="btn btn-primary w-full" disabled={loading}>{loading ? "Creando..." : "Crear mi cuenta"}</button>
        <p className="text-sm text-center mt-4">¿Ya tenés cuenta? <Link to="/login" className="link link-primary">Iniciar sesión</Link></p>
      </form>
    </div>
  );
}
export default Register;