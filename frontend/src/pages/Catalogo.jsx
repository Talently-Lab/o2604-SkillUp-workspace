import { useEffect, useState } from "react";
import CourseCard from "../components/CourseCard";
import { getCourses } from "../api/api";
// Fallback local: no depende de api.js, así no se rompe si api.js es el viejo
function trackEvent(event, props = {}) {
  const payload = { event, ...props, at: new Date().toISOString() };
  console.log("[SkillUp Event]", payload);
  try {
    const prev = JSON.parse(localStorage.getItem("skillup_events") || "[]");
    prev.push(payload);
    localStorage.setItem("skillup_events", JSON.stringify(prev.slice(-200)));
  } catch {}
}

const CURSOS_MKTG = [
  {
    id: "mktg-excel",
    title: "Excel desde cero para el trabajo",
    description: "Armá una planilla de ingresos y gastos con fórmulas y gráficos. Empezá desde cero.",
    group: "Ofimática y primeros pasos en datos",
    category: "Ofimática y primeros pasos en datos",
    level: "Inicial",
    requirement: "Uso básico de computadora y archivos.",
  },
  {
    id: "mktg-python",
    title: "Python desde cero para resolver tareas",
    description: "Creá un programa de gastos y aprendé las bases de Python paso a paso.",
    group: "Inicio en programación",
    category: "Inicio en programación",
    level: "Inicial",
    requirement: "Uso básico de computadora y archivos. No requiere experiencia en programación.",
  },
  {
    id: "mktg-html",
    title: "Tu primera página web con HTML y CSS",
    description: "Diseñá una página de presentación que se vea en celular y computadora, con HTML y CSS.",
    group: "Inicio en programación",
    category: "Inicio en programación",
    level: "Inicial",
    requirement: "Uso básico de computadora. No requiere Python.",
  },
  {
    id: "mktg-asistente",
    title: "Tu primer asistente con Python e IA",
    description: "Conectá Python con IA y creá un asistente para resumir textos e identificar pendientes. Requiere Python básico.",
    group: "Programación orientada a la IA",
    category: "Programación orientada a la IA",
    level: "Inicial con base de Python",
    requirement: "Variables, condiciones, listas, funciones y archivos en Python",
  },
];

// Deduplicar por ID - Si la API devuelve el mismo curso 100 veces, mostrarlo 1 vez
function dedupById(list) {
  const seen = new Set();
  return list.filter((c) => {
    const id = c.id ?? c.title;
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}

// Asignar grupo exacto, no por substring "ia" que matchea todo
function grupoDe(c) {
  const g = `${c.group || ""} ${c.category || ""}`.toLowerCase();
  const t = (c.title || "").toLowerCase();
  if (g.includes("ofim") || t.includes("excel") || t.includes("sql")) return "ofimatica";
  if (g.includes("orientada a la ia") || g === "programación orientada a la ia" || t.includes("asistente") || t.includes("con ayuda de ia")) return "ia";
  if (g.includes("inicio") || t.includes("python") || t.includes("html") || t.includes("página") || t.includes("pagina")) return "inicio";
  return "otros";
}


function Catalogo() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("Todas");
  const [nivel, setNivel] = useState("Todos");

  useEffect(() => {
    document.title = "Catálogo de cursos prácticos | SkillUp Campus";
    fetch(`${import.meta.env.VITE_API_URL}/courses`)
      .then((res) => res.json())
      .then((data) => {
        const list = Array.isArray(data) ? data : data.data || [];
        const clean = dedupById(list).slice(0, 20);
        console.log("Cursos desde API:", list.length, "Únicos:", clean.length);
        setCourses(clean.length > 0 ? clean : CURSOS_MKTG);
        setLoading(false);
      })
      .catch((error) => {
        console.error(error);
        setCourses(CURSOS_MKTG);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (!loading) trackEvent("view_course_list", { categories: cat, nivel });
  }, [cat, nivel, loading]);

const cats = ["Todas", "Ofimática y primeros pasos en datos", "Inicio en programación", "Programación orientada a la IA"];
const catGrupo = { "Ofimática y primeros pasos en datos": "ofimatica", "Inicio en programación": "inicio", "Programación orientada a la IA": "ia" };
  const filtered = courses.filter((c) => {
    const catValue = grupoDe(c);
    const title = (c.title || "").toLowerCase();
    return (cat === "Todas" || catValue === catGrupo[cat]) && title.includes(q.toLowerCase());
  });

  const grupoOfimatica = filtered.filter((c) => grupoDe(c) === "ofimatica");
  const grupoInicio = filtered.filter((c) => grupoDe(c) === "inicio");
  const grupoIA = filtered.filter((c) => grupoDe(c) === "ia");
  const grupoOtros = filtered.filter((c) => grupoDe(c) === "otros");

  return (
    <div className="p-6 mx-auto" style={{ maxWidth: "1280px" }}>
      <h1 className="text-3xl md:text-4xl font-bold mb-2">Elegí qué querés aprender a hacer</h1>
      <p className="opacity-80 mb-6">
        Organizá tus tareas de oficina con Excel y SQL, empezá a programar con Python o creá tu primera página web con HTML y CSS. Si ya tenés una base de Python, avanzá hacia tus primeros proyectos con IA.
      </p>

      <div className="flex flex-col md:flex-row gap-6 items-start">
        <aside className="w-full md:w-64 shrink-0" aria-label="Filtros">
          <input
            className="input input-bordered w-full min-w-[220px]"
            placeholder="Buscar curso..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <label className="text-sm font-bold mt-4 block" htmlFor="cat-select">Categoría</label>
          <select id="cat-select" className="select select-bordered w-full mt-1" value={cat} onChange={(e) => setCat(e.target.value)}>
            {cats.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </aside>

        <div className="flex-1 min-w-0 w-full">
          {loading ? (
            <p className="text-center py-12">Cargando cursos...</p>
          ) : cat === "Todas" && q === "" ? (
            <>
              {grupoOfimatica.length > 0 && (
                <section className="mb-10">
                  <h2 className="text-2xl font-bold mb-4">Ofimática y primeros pasos en datos</h2>
                  <div className="grid gap-6 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
                    {grupoOfimatica.map((course) => (
                      <CourseCard key={course.id} course={course} />
                    ))}
                  </div>
                </section>
              )}

              {grupoInicio.length > 0 && (
                <section className="mb-10">
                  <h2 className="text-2xl font-bold mb-4">Inicio en programación</h2>
                  <div className="grid gap-6 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
                    {grupoInicio.map((course) => (
                      <CourseCard key={course.id} course={course} />
                    ))}
                  </div>
                </section>
              )}

              {grupoIA.length > 0 && (
                <section className="mb-10">
                  <h2 className="text-2xl font-bold mb-4">Programación orientada a la IA</h2>
                  <div className="grid gap-6 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
                    {grupoIA.map((course) => (
                      <CourseCard key={course.id} course={course} />
                    ))}
                  </div>
                </section>
              )}

              {grupoOtros.length > 0 && (
                <section className="mb-10">
                  <h2 className="text-2xl font-bold mb-4">Otros cursos</h2>
                  <div className="grid gap-6 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
                    {grupoOtros.map((course) => (
                      <CourseCard key={course.id} course={course} />
                    ))}
                  </div>
                </section>
              )}
            </>
          ) : (
            <>
              <div className="grid gap-6 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
                {filtered.map((course) => (
                  <CourseCard key={course.id} course={course} />
                ))}
              </div>
              {filtered.length === 0 && <p className="text-center py-12">No se encontraron cursos con ese filtro.</p>}
            </>
          )}
        </div>
      </div>

      <p className="text-center text-sm opacity-70 mt-8">
        Ayuda de IA las 24 horas en todos los cursos y el campus. Si no resuelve tu consulta, una persona te responde dentro de las 24 horas desde la derivación.
      </p>
    </div>
  );
}

export default Catalogo;