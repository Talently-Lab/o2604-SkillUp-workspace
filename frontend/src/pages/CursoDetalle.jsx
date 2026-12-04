import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { enroll, getCourses, trackEvent, getToken } from "../api/api";
import successImg from "../assets/popup-inscripcion-exitosa.svg";

const CURSOS_MKTG = [
  { id: "mktg-excel", title: "Excel desde cero para el trabajo", description: "Armá una planilla de ingresos y gastos con fórmulas y gráficos. Empezá desde cero.", group: "Ofimática y primeros pasos en datos", category: "Ofimática y primeros pasos en datos", level: "Inicial", requirement: "Uso básico de computadora" },
  { id: "mktg-python", title: "Python desde cero para resolver tareas", description: "Creá un programa de gastos y aprendé las bases de Python paso a paso.", group: "Inicio en programación", category: "Inicio en programación", level: "Inicial", requirement: "" },
  { id: "mktg-html", title: "Tu primera página web con HTML y CSS", description: "Diseñá una página de presentación que se vea en celular y computadora", group: "Inicio en programación", category: "Inicio en programación", level: "Inicial", requirement: "" },
  { id: "mktg-asistente", title: "Tu primer asistente con Python e IA", description: "Conectá Python con IA y creá un asistente para resumir textos e identificar pendientes.", group: "Programación orientada a la IA", category: "Programación orientada a la IA", level: "Inicial con base de Python", requirement: "Variables, condiciones, listas, funciones y archivos en Python" },
];

function findCourse(list, id) {
  return list.find((c) => String(c.id) === String(id) || String(c.slug) === String(id) || String(c.slug || "").toLowerCase() === String(id).toLowerCase());
}

function CursoDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [enrollMsg, setEnrollMsg] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getCourses()
      .then((data) => {
        if (cancelled) return;
        const list = Array.isArray(data) ? data : data.data || [];
        const found = findCourse(list, id) || findCourse(CURSOS_MKTG, id);
        setCourse(found || null);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setCourse(findCourse(CURSOS_MKTG, id) || null);
        setLoading(false);
      });
    return () => { cancelled = true; };
  }, [id]);

  useEffect(() => {
    if (course?.title) document.title = `${course.title} | SkillUp Campus`;
    else document.title = "Curso | SkillUp Campus";
  }, [course]);

  useEffect(() => {
    if (course?.id) trackEvent("view_course", { course_id: String(course.id), categoria: course.category || course.group || "General" });
  }, [course?.id]);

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
      setShowSuccess(true);
    } catch (err) {
      if (err.status === 401) setEnrollMsg("Tu sesión venció. Iniciá sesión de nuevo y volvé a intentar inscribirte.");
      else if (err.status === 409 || err.status === 400) setEnrollMsg("Ya estás inscripto en este curso. Podés verlo en Mi campus.");
      else if (err.status === 404) setEnrollMsg("La inscripción todavía no está habilitada en el backend (404). El evento click_enroll ya quedó guardado para el PM.");
      else setEnrollMsg("No pudimos inscribirte en este momento. Volvé a intentar en unos minutos.");
    } finally { setEnrolling(false); }
  };

  if (loading) return <div className="p-6 text-center">Cargando curso...</div>;
  if (!course) return (<div className="p-6 text-center"><h1 className="text-2xl font-bold">Curso no encontrado</h1><p className="opacity-80 mt-2">Ese curso no existe o todavía no está publicado.</p><Link to="/catalogo" className="btn btn-primary mt-4">Volver al catálogo</Link></div>);

  const duration = course.duration || (course.durationHours ? `${course.durationHours} hs` : "");
  const category = course.category || course.level || "General";

  return (
    <div className="max-w-3xl mx-auto p-6">
      <Link to="/catalogo" className="link link-primary text-sm">← Volver al catálogo</Link>
      <span className="block text-xs uppercase tracking-widest text-secondary font-semibold mt-4">{category}</span>
      <h1 className="text-4xl font-bold mt-2 mb-2">{course.title}</h1>
      {course.instructor && <p className="opacity-70">Por {course.instructor}</p>}
      <h2 className="text-2xl font-bold mt-8 mb-2">Qué vas a aprender</h2>
      <p className="my-2">{course.description}</p>
      <h2 className="text-2xl font-bold mt-8 mb-2">Detalles del curso</h2>
      <ul className="list-disc list-inside space-y-1 opacity-90">
        {duration && <li>Duración: {duration}</li>}
        {course.level && <li>Nivel: {course.level}</li>}
        <li>Ayuda de IA las 24 horas y respaldo humano.</li>
        <li>Acceso desde cualquier dispositivo.</li>
      </ul>
      <h2 className="text-2xl font-bold mt-8 mb-2">¿Para quién es este curso?</h2>
      <p className="opacity-90">Para quienes quieren aprender a su ritmo, con cursos claros y acompañamiento real.</p>
      <div className="flex flex-col sm:flex-row gap-3 mt-8">
        <button onClick={handleEnroll} disabled={enrolling} className="btn btn-primary flex-1">{enrolling ? (<><span className="loading loading-spinner loading-sm"></span> Inscribiéndote...</>) : "Inscribirme"}</button>
        <Link to="/catalogo" className="btn btn-outline flex-1">Volver al catálogo</Link>
      </div>
      {enrollMsg && (<div className="alert alert-info mt-4"><span>{enrollMsg}</span>{enrollMsg.includes("sesión") && (<Link to="/login" className="link link-primary ml-2">Ir a Login</Link>)}{enrollMsg.includes("Ya estás inscripto") && (<Link to="/dashboard" className="link link-primary ml-2">Ir a Mi campus</Link>)}</div>)}
      <p className="text-sm mt-4 opacity-70">{getToken() ? "Ya estás logueado, podés inscribirte y empezar a aprender." : "Creá tu cuenta para inscribirte y empezar a aprender."}</p>

      {showSuccess && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="card bg-base-100 shadow p-8 max-w-sm w-full text-center relative">
            <button onClick={() => setShowSuccess(false)} className="btn btn-sm btn-ghost absolute top-2 right-2">✕</button>
            <img src={successImg} alt="Inscripción exitosa" className="w-32 mx-auto mb-4" />
            <h2 className="text-2xl font-bold">¡Inscripción exitosa!</h2>
            <p className="opacity-80 mt-2">Te inscribiste en "{course?.title}". Podés acceder desde Mis cursos.</p>
            <Link to="/dashboard" className="btn btn-primary mt-5 w-full">Ir a Mis cursos</Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default CursoDetalle;