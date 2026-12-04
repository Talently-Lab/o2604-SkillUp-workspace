import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register } from "../api/api";

function Register() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const emailNorm = email.trim().toLowerCase();
    const nameNorm = name.trim();
    // RE01 / RE02 / RE03 / RE05 / RE06
    if (!nameNorm) { setError("Ingresá tu nombre."); return; }
    if (!emailNorm) { setError("Ingresá tu correo electrónico."); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNorm)) { setError("Revisá el correo. Por ejemplo: nombre@ejemplo.com."); return; }
    if (!password) { setError("Ingresá tu contraseña."); return; }
    if (password.length < 8) { setError("Usá al menos 8 caracteres."); return; }
    if (password !== confirm) { setError("Las contraseñas no coinciden. Revisá la confirmación."); return; }
    setLoading(true);
    try {
      await register(nameNorm, emailNorm, password);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      const backendMsg = err.data?.message || err.data?.error || "";
      // CP-INS-04 - mensaje único, sin contradicción
      if (err.status === 409 || /ya existe|already|duplicado|en uso/i.test(backendMsg)) {
        setError("Este correo ya está registrado. Iniciá sesión.");
      } else {
        setError(backendMsg || "No pudimos crear tu cuenta. Volvé a intentar.");
      }
    } finally { setLoading(false); }
  };

  return (
    <div className="p-6 max-w-md mx-auto">
      <h1 className="text-3xl font-bold text-center">Crear cuenta</h1>
      <p className="opacity-80 text-center mt-2">Empezá a aprender a tu ritmo.</p>
      {error && <div className="alert alert-error mt-6"><span>{error}</span></div>}
      <form onSubmit={handleSubmit} className="card bg-base-100 shadow p-6 mt-6">
        <label className="text-sm font-bold">Nombre</label>
        <input className="input input-bordered w-full mb-3" value={name} onChange={(e) => setName(e.target.value)} placeholder="Tu nombre" />
        <label className="text-sm font-bold">Correo electrónico</label>
        <input className="input input-bordered w-full mb-3" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nombre@ejemplo.com" />
        <label className="text-sm font-bold">Contraseña</label>
        <input className="input input-bordered w-full mb-3" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mínimo 8 caracteres" />
        <label className="text-sm font-bold">Confirmar contraseña</label>
        <input className="input input-bordered w-full mb-4" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Repetí tu contraseña" />
        <button type="submit" className="btn btn-primary w-full" disabled={loading}>{loading ? "Creando..." : "Crear cuenta"}</button>
        <p className="text-sm text-center mt-4">¿Ya tenés cuenta? <Link to="/login" className="link link-primary">Iniciar sesión</Link></p>
      </form>
    </div>
  );
}

export default Register;