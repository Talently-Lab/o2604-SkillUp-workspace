import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { enroll, getCourses, trackEvent, getToken, getMyEnrollments } from "../api/api";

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
  if (t.includes("con ayuda de ia")) return iaImg;
  if (t.includes("python")) return pythonImg;
  return null;
}

const DATOS_MARINA = [
  { clave: "excel", title: "Excel desde cero para el trabajo", duration: "12 horas", durationHours: 12, instructor: "Laura Méndez" },
  { clave: "sql", title: "Primeros pasos en análisis de datos con SQL", duration: "12 horas", durationHours: 12, instructor: "Martín Acosta" },
  { clave: "python desde cero", title: "Python desde cero para resolver tareas", duration: "24 horas", durationHours: 24, instructor: "Nicolás Herrera" },
  { clave: "html", title: "Tu primera página web con HTML y CSS", duration: "18 horas", durationHours: 18, instructor: "Lucía Fernández" },
  { clave: "con ayuda de ia", title: "Programá con ayuda de IA", duration: "12 horas", durationHours: 12, instructor: "Santiago Molina" },
  { clave: "asistente", title: "Tu primer asistente con Python e IA", duration: "16 horas", durationHours: 16, instructor: "【entity-Valentina Ruiz¦canonical_name=Valentina Ruiz】" },
];

function aplicarDatosMarina(c) {
  if (!c) return c;
  const t = (c.title || c.name || "").toLowerCase();
  const d = DATOS_MARINA.find((x) => t.includes(x.clave));
  return d ? { ...c, title: d.title, duration: d.duration, durationHours: d.durationHours, instructor: d.instructor } : c;
}

const CURSOS_MKTG = [
  { id: "mktg-excel", title: "Excel desde cero para el trabajo", description: "Aprendé a organizar datos, usar fórmulas y crear tablas dinámicas y gráficos. Practicá con una planilla de ingresos y gastos desde cero.", category: "Ofimática y primeros pasos en datos", level: "Inicial", requirement: "Uso básico de computadora" },
  { id: "mktg-sql", title: "Primeros pasos en análisis de datos con SQL", description: "Consultá datos con SQL y respondé preguntas concretas de tu trabajo.", category: "Ofimática y primeros pasos en datos", level: "Inicial", requirement: "Uso básico de computadora y archivos." },
  { id: "mktg-python", title: "Python desde cero para resolver tareas", description: "Creá un programa de gastos y aprendé las bases de Python paso a paso.", category: "Inicio en programación", level: "Inicial", requirement: "" },
  { id: "mktg-html", title: "Tu primera página web con HTML y CSS", description: "Diseñá una página de presentación que se vea en celular y computadora", category: "Inicio en programación", level: "Inicial", requirement: "" },
  { id: "mktg-ia", title: "Programá con ayuda de IA", description: "Usá IA para planificar, escribir y revisar código en tus primeras tareas.", category: "Programación orientada a la IA", level: "Inicial", requirement: "Uso básico de computadora." },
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
  const [popupType, setPopupType] = useState("success");
  const [already, setAlready] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getCourses()
      .then((data) => {
        if (cancelled) return;
        const list = Array.isArray(data) ? data : data.data || [];
        let found = list.find((c) => String(c.id) === String(id));
        if (!found) found = CURSOS_MKTG.find((c) => String(c.id) === String(id));
        setCourse(aplicarDatosMarina(found) || null);
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) {
          const found = CURSOS_MKTG.find((c) => String(c.id) === String(id));
          setCourse(aplicarDatosMarina(found) || null);
          setLoading(false);
        }
      });
    return () => { cancelled = true; };
  }, [id]);

  useEffect(() => {
    if (!getToken()) return;
    getMyEnrollments()
      .then((data) => {
        const list = Array.isArray(data) ? data : (data?.data || data?.enrollments || []);
        const ids = list.map((item) => String((item?.course || item?.Course || item)?.id ?? item?.course_id ?? ""));
        setAlready(ids.includes(String(id)));
      })
      .catch(() => {});
  }, [id]);

  useEffect(() => {
    document.title = course?.title ? `${course.title} | SkillUp Campus` : "Curso | SkillUp Campus";
  }, [course]);

  useEffect(() => {
    if (course?.id) trackEvent("view_course", { course_id: String(course.id), categoria: course.category || course.group || "General" });
  }, [course?.id]);

  const handleEnroll = async () => {
    const token = getToken();
    if (!token) {
      trackEvent("click_enroll", { course_id: String(course.id), logueado: "no" });
      navigate("/login", { state: { fromCourse: true, returnTo: `/curso/${course.id}` } });
      return;
    }
    setEnrolling(true);
    setEnrollMsg("");
    try {
      await enroll(course.id);
      setAlready(true);
      setPopupType("success");
      setShowPopup(true);
      try { trackEvent("enroll_success", { course_id: String(course.id) }); } catch {}
    } catch (err) {
      if (err.status === 401) {
        setEnrollMsg("Tu sesión venció. Ingresá de nuevo para continuar.");
      } else if (err.status === 409 || err.status === 400) {
        setAlready(true);
        setPopupType("already");
        setShowPopup(true);
      } else {
        setEnrollMsg("No pudimos completar tu inscripción. Volvé a intentarlo.");
      }
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) return <div className="p-6 text-center">Cargando cursos…</div>;
  if (!course) return (
    <div className="p-6 text-center">
      <h1 className="text-2xl font-bold">Este curso no está disponible.</h1>
      <p className="opacity-80 mt-2">Podés elegir otro en el catálogo.</p>
      <Link to="/catalogo" className="btn btn-primary mt-4">Ver cursos</Link>
    </div>
  );

  const t = (course.title || "").toLowerCase();
  const esExcel = t.includes("excel");
  const duration = course.duration || (course.durationHours ? `${course.durationHours} hs` : "");
  const category = (course.group && course.group !== "General") ? course.group :
    (course.category && course.category !== "General") ? course.category :
    (t.includes("excel") || t.includes("sql")) ? "Ofimática y primeros pasos en datos" :
    (t.includes("asistente") || t.includes("con ayuda de ia")) ? "Programación orientada a la IA" :
    "Inicio en programación";
  const requisito = course.requirement || course.requisito || course.prerequisite ||
    (t.includes("asistente") ? "Variables, condiciones, listas, funciones y archivos en Python" :
     esExcel ? "Saber usar una computadora y archivos." :
     t.includes("sql") ? "Uso básico de computadora y archivos. No requiere experiencia en programación." :
     t.includes("html") ? "Uso básico de computadora. No requiere Python." : "");
  const descripcion = esExcel
    ? "Aprendé a organizar datos, usar fórmulas y crear tablas dinámicas y gráficos. Practicá con una planilla de ingresos y gastos desde cero."
    : course.description;

  return (
    <div className="max-w-3xl mx-auto p-6">
      <Link to="/catalogo" className="link link-primary text-sm">← Volver al catálogo</Link>
      <span className="block text-xs uppercase tracking-widest text-secondary font-semibold mt-4">{category}</span>
      {portadaDe(course) && <img src={portadaDe(course)} alt={course.title} className="w-full aspect-[16/9] object-contain bg-white rounded-xl mt-4" />}
      <h1 className="font-bold mt-2 mb-2 text-3xl leading-tight md:text-4xl">{course.title}</h1>
      {course.instructor && <p className="opacity-70">Por {course.instructor}</p>}

      {esExcel && <h2 className="text-2xl font-bold mt-8 mb-2">Organizá tus ingresos y gastos</h2>}
      <h2 className="text-2xl font-bold mt-8 mb-2">Qué vas a aprender</h2>
      <p className="my-2">{esExcel ? "Aprendé a ordenar datos y hacer cálculos en Excel mientras armás una planilla de ingresos y gastos." : descripcion}</p>
      {esExcel && (
        <>
          <h2 className="text-2xl font-bold mt-8 mb-2">¿Qué vas a crear?</h2>
          <p className="my-2">Una planilla para registrar ingresos y gastos. Vas a organizar la información por categorías, calcular totales con fórmulas y crear tablas dinámicas y gráficos.</p>
        </>
      )}

      <h2 className="text-2xl font-bold mt-8 mb-2">Detalles del curso</h2>
      <ul className="list-disc list-inside space-y-1 opacity-90">
        {duration && <li>Duración: {duration}</li>}
        {course.level && <li>Nivel: {course.level}</li>}
        {requisito && <li>¿Qué necesitás para empezar? {requisito}</li>}
        <li>Podés navegar el campus desde una computadora o un celular.</li>
      </ul>

      <div className="flex flex-col sm:flex-row gap-3 mt-8">
        {already ? (
          <Link to="/dashboard" className="btn btn-primary flex-1 w-full sm:w-auto" style={{ minHeight: "44px" }}>Ir a Mis cursos</Link>
        ) : (
          <button onClick={handleEnroll} disabled={enrolling} className="btn btn-primary flex-1 w-full sm:w-auto" style={{ minHeight: "44px" }}>
            {enrolling ? (<><span className="loading loading-spinner loading-sm"></span> Confirmando tu inscripción…</>) : "Inscribirme"}
          </button>
        )}
        <Link to="/catalogo" className="btn btn-outline flex-1 w-full sm:w-auto" style={{ minHeight: "44px" }}>Volver al catálogo</Link>
      </div>
      {already && <p className="text-sm mt-4 opacity-70">Este curso ya está en Mis cursos. Podés abrirlo desde ahí.</p>}
      {enrollMsg && (<div className="su-alert su-alert-info mt-4" role="alert"><span>{enrollMsg}</span>{enrollMsg.includes("sesión") && (<Link to="/login" className="link link-primary ml-2">Ingresar</Link>)}</div>)}
      {!already && <p className="text-sm mt-4 opacity-70">{getToken() ? "Podés inscribirte desde esta página." : "Ingresá a tu cuenta para inscribirte en este curso."}</p>}

      {showPopup && (
        <div className="modal modal-open" role="dialog" aria-modal="true" aria-label="Inscripción exitosa">
          <div className="modal-box">
            <h3 className="font-bold text-2xl">{popupType === "already" ? "Este curso ya está en Mis cursos" : "¡Inscripción exitosa!"}</h3>
            <p className="py-4 opacity-90">
              {popupType === "already"
                ? "Este curso ya está en Mis cursos. Podés abrirlo desde ahí."
                : `Te inscribiste en «${course.title}». Podés acceder desde Mis cursos.`}
            </p>
            <div className="modal-action flex flex-col sm:flex-row gap-3">
              <Link to="/dashboard" className="btn btn-primary w-full sm:w-auto">Ir a Mis cursos</Link>
              <button onClick={() => setShowPopup(false)} className="btn btn-outline w-full sm:w-auto">Cerrar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CursoDetalle;