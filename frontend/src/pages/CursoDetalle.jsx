import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { enroll, getCourses, trackEvent, getToken } from "../api/api";

import excelImg from "../assets/excel_desde_cero.png";
import sqlImg from "../assets/sql_primeros_pasos.png";
import pythonImg from "../assets/python_desde_cero.png";
import htmlImg from "../assets/primera_web_html_css.png";
import iaImg from "../assets/programa_con_ayuda_ia.png";
import asistenteImg from "../assets/asistente_python_ia.png";

function portadaDe(course) {
  const t = (course?.title || "").toLowerCase();
  if (t.includes("excel")) return excelImg;
  if (t.includes("sql")) return sqlImg;
  if (t.includes("asistente")) return asistenteImg;
  if (t.includes("html")) return htmlImg;
  if (t.includes("program")) return iaImg;
  if (t.includes("python")) return pythonImg;
  return null;
}

const CURSOS_MKTG = [
  { id: "mktg-excel", title: "Excel desde cero para el trabajo", description: "Armá una planilla de ingresos y gastos con fórmulas y gráficos. Empezá desde cero.", category: "Ofimática y primeros pasos en datos", level: "Inicial", requirement: "Uso básico de computadora" },
  { id: "mktg-python", title: "Python desde cero para resolver tareas", description: "Creá un programa de gastos y aprendé las bases de Python paso a paso.", category: "Inicio en programación", level: "Inicial", requirement: "" },
  { id: "mktg-html", title: "Tu primera página web con HTML y CSS", description: "Diseñá una página de presentación que se vea en celular y computadora", category: "Inicio en programación", level: "Inicial", requirement: "" },
  { id: "mktg-asistente", title: "Tu primer asistente con Python e IA", description: "Conectá Python con IA y creá un asistente para resumir textos e identificar pendientes.", category: "Programación orientada a la IA", level: "Inicial con base de Python", requirement: "Variables, condiciones, listas, funciones y archivos en Python" },
];

function CursoDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [enrollMsg, setEnrollMsg] = useState("");
  const [showPopup, setShowPopup] = useState(false);
  const [popupType, setPopupType] = useState("success"); // success | already | error

  useEffect(() => {
    let cancelled = false;
    getCourses()
      .then((data) => {
        if (cancelled) return;
        const list = Array.isArray(data) ? data : data.data || [];
        let found = list.find((c) => String(c.id) === String(id));
        if (!found) found = CURSOS_MKTG.find((c) => String(c.id) === String(id));
        setCourse(found || null);
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) {
          const found = CURSOS_MKTG.find((c) => String(c.id) === String(id));
          setCourse(found || null);
          setLoading(false);
        }
      });
    return () => { cancelled = true; };
  }, [id]);

  // MKTG Semana 1 - Metatítulo dinámico por curso
  useEffect(() => {
    if (course?.title) {
      document.title = `${course.title} | SkillUp Campus`;
    } else {
      document.title = "Curso | SkillUp Campus";
    }
  }, [course]);

  // [PO - Kit Data Analyst] view_course: cuando se abre el detalle y ya cargó el curso
  // Props: course_id, categoria
  useEffect(() => {
    if (course?.id) {
      trackEvent("view_course", { course_id: String(course.id), categoria: course.category || course.group || "General" });
    }
  }, [course?.id]);

  // [PO - Kit Data Analyst] click_enroll + enroll_success
  // Semana 5 / QA CP-INS-24: si ESTA logueado, nunca mandar a /register.
  // Antes pasaba porque Login demo guardaba el token adentro de "user"
  // y aca se buscaba localStorage.getItem("token") -> null.
  // Ahora la sesion es unica (saveSession en api.js) y getToken() la lee igual en todos lados.
  // Si NO esta logueado: va a /login, que es donde un usuario existente tiene que entrar.
  const handleEnroll = async () => {
    const token = getToken();
    if (!token) {
      trackEvent("click_enroll", { course_id: String(course.id), logueado: "no" });
      navigate("/login");
      return;
    }
    setEnrolling(true);
    setEnrollMsg("");
    try {
      await enroll(course.id);
      setPopupType("success");
      setEnrollMsg("¡Te inscribiste! Ya podés empezar este curso.");
      setShowPopup(true);
      try { trackEvent("enroll_success", { course_id: String(course.id) }); } catch {}
    } catch (err) {
      // NO hacemos navigate acá - si navegamos, el mensaje nunca se ve
      // El usuario queda en el detalle y decide si va a Login
      if (err.status === 401) {
        setEnrollMsg("Tu sesión venció. Iniciá sesión de nuevo y volvé a intentar inscribirte.");
      } else if (err.status === 409 || err.status === 400) {
        // Semana 5 Backend: duplicado -> 409 (CP-API-025 ya lo da bien).
        // 400 se deja tambien porque en la consigna vieja se hablaba de 400.
        // Un solo mensaje, sin navegar, para que el usuario lo vea y vaya a Mi campus.
        setPopupType("already");
        setEnrollMsg("Ya estás inscripto en este curso. Podés verlo en Mi campus.");
        setShowPopup(true);
      } else if (err.status === 404) {
        // Backend todavía no tiene POST /api/enrollments - es de Rodolfo/Mauricio, no tuyo
        setEnrollMsg("No pudimos inscribirte en este momento. Volvé a intentar en unos minutos.");
      } else {
        setEnrollMsg("No pudimos inscribirte en este momento. Volvé a intentar en unos minutos.");
      }
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) return <div className="p-6 text-center">Cargando curso...</div>;
  if (!course) return (
    <div className="p-6 text-center">
      <h1 className="text-2xl font-bold">Curso no encontrado</h1>
      <p className="opacity-80 mt-2">Ese curso no existe o todavía no está publicado.</p>
      <Link to="/catalogo" className="btn btn-primary mt-4">Volver al catálogo</Link>
    </div>
  );

  const duration = course.duration || (course.durationHours ? `${course.durationHours} hs` : "");
  const category = course.category || course.level || "General";
  const t = (course.title || "").toLowerCase();
  const requisito = course.requirement || course.requisito || course.prerequisite ||
  (t.includes("asistente") ? "Variables, condiciones, listas, funciones y archivos en Python" :
   t.includes("excel") ? "Uso básico de computadora y archivos." :
   t.includes("sql") ? "Uso básico de computadora y archivos. No requiere experiencia en programación." :
   t.includes("html") ? "Uso básico de computadora. No requiere Python." : "");
  return (
    <div className="max-w-3xl mx-auto p-6">
      <Link to="/catalogo" className="link link-primary text-sm">← Volver al catálogo</Link>

      <span className="block text-xs uppercase tracking-widest text-secondary font-semibold mt-4">{category}</span>

      {/* H1 MKTG Semana 1 - Único H1 = título del curso */}
	  {portadaDe(course) && <img src={portadaDe(course)} alt={course.title} className="w-full aspect-[16/9] object-contain bg-white rounded-xl mt-4" />}
      <h1 className="font-bold mt-2 mb-2 text-[30px] leading-tight md:text-[40px]">{course.title}</h1>
      {course.instructor && <p className="opacity-70">Por {course.instructor}</p>}

      {/* H2 MKTG Semana 1 - Qué vas a aprender */}
      <h2 className="text-2xl font-bold mt-8 mb-2">Qué vas a aprender</h2>
      <p className="my-2">{course.description}</p>

      {/* H2 MKTG Semana 1 - Detalles del curso */}
      <h2 className="text-2xl font-bold mt-8 mb-2">Detalles del curso</h2>
      <ul className="list-disc list-inside space-y-1 opacity-90">
        {duration && <li>Duración: {duration}</li>}
        {course.level && <li>Nivel: {course.level}</li>}
		{requisito && <li>Requisitos: {requisito}</li>}
        <li>Ayuda de IA las 24 horas y respaldo humano.</li>
        <li>Acceso desde cualquier dispositivo.</li>
      </ul>

      {/* H2 MKTG Semana 1 - Para quién es */}
      <h2 className="text-2xl font-bold mt-8 mb-2">¿Para quién es este curso?</h2>
      <p className="opacity-90">Para quienes quieren aprender a su ritmo, con cursos claros y acompañamiento real.</p>

      <div className="flex flex-col sm:flex-row gap-3 mt-8">
        <button onClick={handleEnroll} disabled={enrolling} className="btn btn-primary flex-1 w-full sm:w-auto" style={{ minHeight: "44px" }}>
          {enrolling ? (<><span className="loading loading-spinner loading-sm"></span> Inscribiéndote...</>) : "Inscribirme"}
        </button>
        <Link to="/catalogo" className="btn btn-outline flex-1 w-full sm:w-auto" style={{ minHeight: "44px" }}>Volver al catálogo</Link>
      </div>
      {enrollMsg && (<div className="su-alert su-alert-info mt-4" role="alert"><span>{enrollMsg}</span>{enrollMsg.includes("sesión") && (<Link to="/login" className="link link-primary ml-2">Ir a Login</Link>)}{enrollMsg.includes("Ya estás inscripto") && (<Link to="/dashboard" className="link link-primary ml-2">Ir a Mi campus</Link>)}</div>)}
      <p className="text-sm mt-4 opacity-70">{getToken() ? "Ya estás logueado, podés inscribirte y empezar a aprender." : "Creá tu cuenta para inscribirte y empezar a aprender."}</p>

      {/* Punto 19 Marina: pop-up de inscripción exitosa — no solo alert inline */}
      {showPopup && (
        <div className="modal modal-open" role="dialog" aria-modal="true" aria-label="Inscripción exitosa">
          <div className="modal-box">
            <h3 className="font-bold text-2xl">
              {popupType === "already" ? "Ya estás inscripto" : "¡Te inscribiste!"}
            </h3>
            <p className="py-4 opacity-90">
              {popupType === "already"
                ? `Ya estás inscripto en ${course.title}. Podés verlo en Mi campus.`
                : `Te inscribiste en ${course.title}. Ya podés empezar este curso.`}
            </p>
            <p className="text-sm opacity-70">Ayuda de IA las 24 horas en todos los cursos y el campus.</p>
            <div className="modal-action flex flex-col sm:flex-row gap-3">
              <Link to="/dashboard" className="btn btn-primary w-full sm:w-auto">Ir a Mi campus</Link>
              <button onClick={() => setShowPopup(false)} className="btn btn-outline w-full sm:w-auto">
                {popupType === "already" ? "Cerrar" : "Seguir explorando"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CursoDetalle;