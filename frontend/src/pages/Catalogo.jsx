import { useEffect, useState } from "react";
import CourseCard from "../components/CourseCard";
function trackEvent(event, props = {}) {
  const payload = { event, ...props, at: new Date().toISOString() };
  console.log("[SkillUp Event]", payload);
  try {
    const prev = JSON.parse(localStorage.getItem("skillup_events") || "[]");
    prev.push(payload);
    localStorage.setItem("skillup_events", JSON.stringify(prev.slice(-200)));
  } catch {}
}

// Datos oficiales de Marina: título | duración | instructor
const DATOS_MARINA = [
  { clave: "excel", title: "Excel desde cero para el trabajo", duration: "12 horas", durationHours: 12, instructor: "Laura Méndez" },
  { clave: "sql", title: "Primeros pasos en análisis de datos con SQL", duration: "12 horas", durationHours: 12, instructor: "Martín Acosta" },
  { clave: "python desde cero", title: "Python desde cero para resolver tareas", duration: "24 horas", durationHours: 24, instructor: "Nicolás Herrera" },
  { clave: "html", title: "Tu primera página web con HTML y CSS", duration: "18 horas", durationHours: 18, instructor: "Lucía Fernández" },
  { clave: "con ayuda de ia", title: "Programá con ayuda de IA", duration: "12 horas", durationHours: 12, instructor: "Santiago Molina" },
  { clave: "asistente", title: "Tu primer asistente con Python e IA", duration: "16 horas", durationHours: 16, instructor: "Valentina Ruiz" },
];

function aplicarDatosMarina(c) {
  const t = (c.title || c.name || "").toLowerCase();
  const d = DATOS_MARINA.find((x) => t.includes(x.clave));
  return d ? { ...c, title: d.title, duration: d.duration, durationHours: d.durationHours, instructor: d.instructor } : c;
}

const CURSOS_MKTG = [
  { id: "mktg-excel", title: "Excel desde cero para el trabajo", description: "Armá una planilla de ingresos y gastos con fórmulas y gráficos. Empezá desde cero.", group: "Ofimática y primeros pasos en datos", category: "Ofimática y primeros pasos en datos", level: "Inicial", requirement: "Uso básico de computadora y archivos." },
  { id: "mktg-python", title: "Python desde cero para resolver tareas", description: "Creá un programa de gastos y aprendé las bases de Python paso a paso.", group: "Inicio en programación", category: "Inicio en programación", level: "Inicial", requirement: "Uso básico de computadora y archivos. No requiere experiencia en programación." },
  { id: "mktg-html", title: "Tu primera página web con HTML y CSS", description: "Diseñá una página de presentación que se vea en celular y computadora, con HTML y CSS.", group: "Inicio en programación", category: "Inicio en programación", level: "Inicial", requirement: "Uso básico de computadora. No requiere Python." },
  { id: "mktg-asistente", title: "Tu primer asistente con Python e IA", description: "Conectá Python con IA y creá un asistente para resumir textos e identificar pendientes. Requiere Python básico.", group: "Programación orientada a la IA", category: "Programación orientada a la IA", level: "Inicial con base de Python", requirement: "Variables, condiciones, listas, funciones y archivos en Python" },
].map(aplicarDatosMarina);

function dedupById(list) {
  const seen = new Set();
  return list.filter((c) => {
    const id = c.id ?? c.title;
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}

function grupoDe(c) {
  const g = `${c.group || ""} ${c.category || ""}`.toLowerCase();
  const t = (c.title || "").toLowerCase();
  if (g.includes("ofim") || t.includes("excel") || t.includes("sql")) return "ofimatica";
  if (g.includes("orientada a la ia") || t.includes("asistente") || t.includes("con ayuda de ia")) return "ia";
  if (g.includes("inicio") || t.includes("python") || t.includes("html") || t.includes("página") || t.includes("pagina")) return "inicio";
  return "otros";
}

function Catalogo() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("Todas");
  const [nivel, setNivel] = useState("Todos");
  const [error, setError] = useState(false);

  useEffect(() => {
    document.title = "Catálogo de cursos prácticos | SkillUp Campus";
    fetch(`${import.meta.env.VITE_API_URL}/courses`)
  .then((res) => { if (!res.ok) throw new Error(res.status); return res.json(); })
  .then((data) => {
    const list = Array.isArray(data) ? data : data.data || [];
    setCourses(dedupById(list).slice(0, 20).map(aplicarDatosMarina));
    setLoading(false);
  })
  .catch((error) => {
    console.error(error);
    setError(true);
    setCourses(CURSOS_MKTG);
    setLoading(false);
  });
  }, []);

  useEffect(() => {
    if (!loading) trackEvent("view_course_list", { categories: cat, nivel });
  }, [cat, nivel, loading]);

  const cats = ["Todas", ...new Set(courses.map((c) => c.category || c.group || c.level || "General"))];
  const filtered = courses.filter((c) => {
    const catValue = c.category || c.group || c.level || "General";
    const title = (c.title || "").toLowerCase();
    return (cat === "Todas" || catValue === cat) && title.includes(q.toLowerCase());
  });
  const grupoOfimatica = filtered.filter((c) => grupoDe(c) === "ofimatica");
  const grupoInicio = filtered.filter((c) => grupoDe(c) === "inicio");
  const grupoIA = filtered.filter((c) => grupoDe(c) === "ia");
  const grupoOtros = filtered.filter((c) => grupoDe(c) === "otros");

  const seccion = (titulo, lista) => lista.length > 0 && (
    <section className="mb-10">
      <h2 className="text-2xl font-bold mb-4">{titulo}</h2>
      <div className="grid gap-6" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))" }}>
        {lista.map((course) => <CourseCard key={course.id} course={course} />)}
      </div>
    </section>
  );

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-3xl md:text-4xl font-bold mb-2">Elegí qué querés aprender a hacer</h1>
      <p className="opacity-80 mb-6">Organizá tus tareas de oficina con Excel y SQL, empezá a programar con Python o creá tu primera página web con HTML y CSS. Si ya tenés una base de Python, avanzá hacia tus primeros proyectos con IA.</p>
      <div className="flex flex-wrap gap-3 mb-8">
        <input className="input input-bordered flex-1 min-w-" placeholder="Buscar curso..." value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="select select-bordered" value={cat} onChange={(e) => setCat(e.target.value)}>
          {cats.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>
	  {error && !loading && <p className="text-center text-sm mb-4" role="alert">No pudimos cargar los cursos en este momento. Te mostramos una selección mientras tanto.</p>}
      {loading ? (
  <p className="text-center py-12">Cargando cursos...</p>
) : courses.length === 0 ? (
  <p className="text-center py-12">Todavía no hay cursos publicados.</p>
) : cat === "Todas" && q === "" ?(
        <>
          {seccion("Ofimática y primeros pasos en datos", grupoOfimatica)}
          {seccion("Inicio en programación", grupoInicio)}
          {seccion("Programación orientada a la IA", grupoIA)}
          {seccion("Otros cursos", grupoOtros)}
        </>
      ) : (
        <>
          <div className="grid gap-6" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))" }}>
            {filtered.map((course) => <CourseCard key={course.id} course={course} />)}
          </div>
          {filtered.length === 0 && <p className="text-center py-12">No se encontraron cursos con ese filtro.</p>}
        </>
      )}
      <p className="text-center text-sm opacity-70 mt-8">Ayuda de IA las 24 horas en todos los cursos y el campus. Si no resuelve tu consulta, una persona te responde dentro de las 24 horas desde la derivación.</p>
    </div>
  );
}

export default Catalogo;