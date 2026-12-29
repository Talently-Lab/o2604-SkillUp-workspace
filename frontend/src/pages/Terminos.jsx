import { useEffect } from "react";
import { Link } from "react-router-dom";

function Terminos() {
  useEffect(() => { document.title = "Términos y condiciones | SkillUp Campus"; }, []);
  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold mb-4">Términos y condiciones</h1>
      <p className="mb-3">Al crear tu cuenta en SkillUp Campus aceptás usar la plataforma para tu aprendizaje personal, cuidar tus datos de acceso y no compartir tu contraseña.</p>
      <p className="mb-3">Los cursos, contenidos y duración pueden actualizarse. Tu inscripción queda registrada en Mis cursos.</p>
      <p className="mb-6">Si tenés una consulta, la ayuda de IA responde las 24 horas y, si no la resuelve, una persona te responde dentro de las 24 horas desde la derivación.</p>
      <Link to="/register" className="link link-primary">Volver a crear mi cuenta</Link>
    </div>
  );
}
export default Terminos;