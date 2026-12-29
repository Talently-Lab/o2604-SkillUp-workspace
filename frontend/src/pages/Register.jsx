import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { sign_up } from "../api/api";

function Register() {
  useEffect(() => { document.title = "Crear cuenta | SkillUp Campus"; }, []);
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [terms, setTerms] = useState(false);
  const [error, setError] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [isDuplicate, setIsDuplicate] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setFieldError(""); setIsDuplicate(false);
    const emailNorm = email.trim().toLowerCase();
    setEmail(emailNorm);
    if (!name.trim()) { setFieldError("name"); setError("Ingresá tu nombre."); return; }
    if (!lastName.trim()) { setFieldError("lastName"); setError("Ingresá tu apellido."); return; }
    if (!emailNorm) { setFieldError("email"); setError("Ingresá tu correo electrónico."); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNorm)) { setFieldError("email"); setError("Revisá el correo. Por ejemplo: nombre@ejemplo.com."); return; }
    if (!password) { setFieldError("password"); setError("Ingresá tu contraseña."); return; }
    if (password.length < 8) { setFieldError("password"); setError("Usá al menos 8 caracteres."); return; }
    if (!/[A-Z]/.test(password)) { setFieldError("password"); setError("La contraseña debe tener al menos una letra mayúscula."); return; }
    if (!/[0-9]/.test(password)) { setFieldError("password"); setError("La contraseña debe tener al menos un número."); return; }
    if (!confirm) { setFieldError("confirm"); setError("Repetí tu contraseña para continuar."); return; }
    if (password !== confirm) { setFieldError("confirm"); setError("Las contraseñas no coinciden. Revisá la confirmación."); return; }
    if (!terms) { setFieldError("terms"); setError("Aceptá los términos y condiciones para seguir."); return; }
    setLoading(true);
    try {
      await sign_up(name.trim() + " " + lastName.trim(), emailNorm, password);
      setLoading(false);
      setSuccess(true);
      setError("");
    } catch (err) {
      setLoading(false);
      const msg = String(err.message || "").toLowerCase();
      const isDup = err.status === 409 || (err.status === 400 && (msg.includes("ya está registrado") || msg.includes("ya está en uso") || msg.includes("duplicado") || msg.includes("en uso")));
      if (isDup) {
        setIsDuplicate(true); setFieldError("email");
        setError("Ese correo ya está en uso. Iniciá sesión o usá otro correo.");
      } else {
        setError("No pudimos crear tu cuenta en este momento. Volvé a intentar en unos minutos.");
      }
    }
  };

  const inputStyle = (f) => fieldError === f ? { borderColor: "#B91C1C", borderWidth: "2px" } : {};

  return (
    <div className="p-6 max-w-md mx-auto">
      <h1 className="text-3xl font-bold text-center">Creá tu cuenta en SkillUp Campus</h1>
      <p className="opacity-80 text-center mt-2">Elegí un curso y practicá con un proyecto que puedas usar en tu trabajo o en una tarea propia.</p>
      {success ? (
        <div role="alert" style={{ backgroundColor: "#ECFDF5", color: "#065F46", border: "1px solid #10B981", borderRadius: "8px", padding: "12px", display: "flex", gap: "8px", marginTop: "16px" }}>
          <span aria-hidden="true">✅</span>
          <span>Tu cuenta ya está lista. Ingresá para elegir tu primer curso.</span>
        </div>
      ) : error && (
        <div role="alert" style={{ backgroundColor: "#FEF2F2", color: "#7F1D1D", border: "1px solid #B91C1C", borderRadius: "8px", padding: "12px", display: "flex", gap: "8px", marginTop: "16px" }}>
          <span aria-hidden="true">⚠</span>
          <span>{error} {isDuplicate && (<> <Link to={`/login?email=${encodeURIComponent(email.trim().toLowerCase())}`} className="link font-bold">Iniciar sesión</Link></>)}</span>
        </div>
      )}
      {success ? (
        <div className="card bg-base-100 shadow p-6 mt-6 text-center">
          <button type="button" className="btn btn-primary w-full" onClick={() => navigate("/login", { state: { justRegistered: true, email: email.trim().toLowerCase() } })}>Ingresar</button>
          <p className="text-sm text-center mt-4"><Link to="/catalogo" className="link link-primary">Ver cursos</Link></p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="card bg-base-100 shadow p-6 mt-6">
          <label className="text-sm font-bold ">Nombre</label>
          <input name="given-name" autoComplete="given-name" className="input input-bordered w-full mb-3" style={inputStyle("name")} value={name} onChange={(e)=>{setName(e.target.value); setFieldError(""); setError("");}} placeholder="Tu nombre" />
          <label className="text-sm font-bold">Apellido</label>
          <input name="family-name" autoComplete="family-name" className="input input-bordered w-full mb-3" style={inputStyle("lastName")} value={lastName} onChange={(e)=>{setLastName(e.target.value); setFieldError(""); setError("");}} placeholder="Tu apellido" />
          <label className="text-sm font-bold">Correo electrónico</label>
          <input name="email" autoComplete="email" className="input input-bordered w-full mb-3" style={inputStyle("email")} type="text" inputMode="email" autoComplete="email" value={email} onChange={(e)=>{setEmail(e.target.value); setFieldError(""); setError("");}} onBlur={(e)=>setEmail(e.target.value.trim().toLowerCase())} placeholder="nombre@ejemplo.com" />
          <label className="text-sm font-bold">Contraseña</label>
          <div className="relative mb-1">
            <input name="new-password" autoComplete="new-password" className="input input-bordered w-full pr-24" style={inputStyle("password")} type={showPassword ? "text" : "password"} value={password} onChange={(e)=>{setPassword(e.target.value); setFieldError(""); setError("");}} placeholder="Mínimo 8 caracteres, 1 mayúscula y 1 número" />
            <button type="button" className="btn btn-ghost btn-xs absolute right-2 top-1/2 -translate-y-1/2" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}>{showPassword ? "Ocultar" : "Mostrar"}</button>
          </div>
          <p className="text-xs opacity-70 mb-3">Usá al menos 8 caracteres, 1 mayúscula y 1 número.</p>
          <label className="text-sm font-bold">Repetí tu contraseña</label>
          <div className="relative mb-3">
            <input name="confirm-password" autoComplete="new-password" className="input input-bordered w-full pr-24" style={inputStyle("confirm")} type={showConfirm ? "text" : "password"} value={confirm} onChange={(e)=>{setConfirm(e.target.value); setFieldError(""); setError("");}} placeholder="Repetí tu contraseña" />
            <button type="button" className="btn btn-ghost btn-xs absolute right-2 top-1/2 -translate-y-1/2" onClick={() => setShowConfirm(!showConfirm)} aria-label={showConfirm ? "Ocultar contraseña" : "Mostrar contraseña"}>{showConfirm ? "Ocultar" : "Mostrar"}</button>
          </div>
          <label className="flex items-center gap-2 text-sm mt-1 mb-4" style={fieldError==="terms" ? { color: "#7F1D1D" } : {}}>
            <input type="checkbox" className="checkbox" checked={terms} onChange={(e)=>{setTerms(e.target.checked); setFieldError(""); setError("");}} />
            <span>Acepto <Link to="/terminos" target="_blank" className="link link-primary">términos y condiciones</Link></span>
          </label>
          <button type="submit" className="btn btn-primary w-full" disabled={loading}>{loading ? "Creando tu cuenta…" : "Crear mi cuenta"}</button>
          <p className="text-sm text-center mt-4">¿Ya tenés cuenta? <Link to="/login" className="link link-primary">Ingresá</Link>.</p>
        </form>
      )}
    </div>
  );
}
export default Register;