import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { login, saveSession } from "../api/api";

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setEmailError("");
    setPasswordError("");
    setMessage("");
    const normalizedEmail = email.trim().toLowerCase();
    if (!email) { setEmailError("Ingresá tu correo electrónico."); return; }
    if (!normalizedEmail.includes("@") || !normalizedEmail.includes(".")) { setEmailError("Revisá el correo. Por ejemplo: nombre@ejemplo.com."); return; }
    if (!password) { setPasswordError("Ingresá tu contraseña."); return; }
    setLoading(true);
    try {
      const data = await login(normalizedEmail, password);
      const user = data.user || { email: normalizedEmail };
      const role = String(user.role || "ESTUDIANTE").toUpperCase();
      const isAdmin = role === "ADMIN";
      setMessage(isAdmin ? "Sesión iniciada como administrador. Te llevamos al panel..." : "Sesión iniciada correctamente. Te llevamos al catálogo...");
      setTimeout(() => { setLoading(false); navigate(isAdmin ? "/admin-dashboard" : "/catalogo"); }, 800);
    } catch (err) {
      setLoading(false);
      if (err.message === "NO_CONNECTION") {
        const isAdmin = normalizedEmail === "admin@skillup.com";
        saveSession(isAdmin ? "demo-admin" : "demo-estudiante", {
          id: isAdmin ? "admin1" : "u1",
          name: isAdmin ? "Admin SkillUp" : "Estudiante Demo",
          email: normalizedEmail,
          role: isAdmin ? "ADMIN" : "ESTUDIANTE",
        });
        setMessage("Backend sin conexión, entrando en modo demo. Te llevamos al catálogo...");
        setTimeout(() => navigate(isAdmin ? "/admin-dashboard" : "/catalogo"), 800);
        return;
      }
      if (err.status === 401 || err.status === 400) {
        setMessage("No pudimos iniciar sesión con esos datos. Revisá el correo y la contraseña.");
      } else {
        setMessage("No pudimos iniciar sesión en este momento. Volvé a intentar en unos minutos.");
      }
    }
  };

  useEffect(() => {
    document.title = "Acceder al campus | SkillUp Campus";
  }, []);

  const disabled = loading;

  return (
    <div className="hero min-h- bg-base-200">
      <div className="card w-full max-w-md bg-base-100 shadow-xl">
        <div className="card-body">
          <h1 className="text-2xl font-bold text-center">Entrá a SkillUp Campus</h1>
          <p className="text-center text-sm opacity-80">Ingresá para seguir aprendiendo o elegir tu próximo curso.</p>
          <label className="text-sm font-bold mt-2" htmlFor="login-email">Correo electrónico</label>
          <input id="login-email" type="email" placeholder="tu@correo.com" className={`input input-bordered w-full ${emailError ? "input-error" : ""}`} value={email} onChange={(e) => { setEmail(e.target.value); setEmailError(""); }} onBlur={() => { if (!email) setEmailError("Ingresá tu correo electrónico."); else if (!email.includes("@") || !email.includes(".")) setEmailError("Revisá el correo. Por ejemplo: nombre@ejemplo.com."); }} />
          {emailError && <p className="text-error text-sm">{emailError}</p>}
          <label className="text-sm font-bold mt-2" htmlFor="login-password">Contraseña</label>
          <div className="relative">
            <input id="login-password" type={showPassword ? "text" : "password"} placeholder="Tu contraseña" className={`input input-bordered w-full pr-20 ${passwordError ? "input-error" : ""}`} value={password} onChange={(e) => { setPassword(e.target.value); setPasswordError(""); }} onBlur={() => { if (!password) setPasswordError("Ingresá tu contraseña."); }} />
            <button type="button" className="btn btn-ghost btn-xs absolute right-2 top-1/2 -translate-y-1/2" onClick={() => setShowPassword(!showPassword)}>{showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}</button>
          </div>
          {passwordError && <p className="text-error text-sm">{passwordError}</p>}
          <p className="text-right text-sm"><Link to="/login" className="link link-primary">¿Olvidaste tu contraseña?</Link></p>
          {message && (<div className="alert alert-info"><span>{message}</span></div>)}
          <p className="text-center text-xs opacity-70">Demo: para entrar como admin usá <b>admin@skillup.com</b> / <b>123456</b></p>
          <button onClick={handleLogin} className="btn btn-primary w-full" disabled={disabled}>{loading ? (<><span className="loading loading-spinner loading-sm"></span>Ingresando...</>) : ("Ingresar")}</button>
          <p className="text-center text-sm mt-2">¿Todavía no tenés cuenta?{" "}<Link to="/register" className="link link-primary">Creá tu cuenta</Link></p>
        </div>
      </div>
    </div>
  );
}

export default Login;