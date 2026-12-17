import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getMyEnrollments, getSessionUser, logout } from "../api/api";

function DashboardUsuario() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        // MKTG Semana 1 - Metatitulo Dashboard Alumno
        document.title = "Mi campus | SkillUp Campus";
    }, []);

    useEffect(() => {
        // Semana 5 / QA CP-INS-28 / CP-CUR-FLW-16
        // Proteger ruta: sin token, no se muestra nada, se va a /login.
        // Esto es lo que Claudia prueba borrando el token en F12 > Application > LocalStorage.
        const token = localStorage.getItem("token");
        if (!token) {
            navigate("/login", { replace: true });
            return;
        }
        setUser(getSessionUser());

        // Semana 5 / QA CP-INS-25 / CP-CUR-FLW-15
        // Ya no es enrolledCount = 0 fijo. Viene de GET /api/enrollments/me
        let cancelled = false;
        (async () => {
            try {
                const data = await getMyEnrollments();
                if (cancelled) return;
                // El backend puede devolver array directo, { data: [] } o { enrollments: [] }
                // Y cada item puede ser el curso directo o { course: {...} }
                const list = Array.isArray(data) ? data : (data?.data || data?.enrollments || []);
                const normalized = list.map((item) => item?.course || item?.Course || item).filter(Boolean);
                setCourses(normalized);
            } catch (err) {
                if (cancelled) return;
                // Sesion vencida / token invalido -> limpiar y volver a login, no dejar ver el Dashboard
                if (err.status === 401 || err.status === 403) {
                    logout();
                    navigate("/login", { replace: true });
                    return;
                }
                // Sin conexion o backend sin enrollments: mostrar Empty State, no romper
                // El error se muestra suave, sin bloquear la pagina
                if (err.message !== "NO_CONNECTION") {
                    setError("No pudimos cargar tus cursos en este momento. Volvé a intentar en unos minutos.");
                }
                setCourses([]);
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();
        return () => { cancelled = true; };
    }, [navigate]);

    // Mientras verificamos token / cargamos, no mostrar el Dashboard
    if (loading) return <div className="p-6 text-center">Cargando tu campus...</div>;

    const enrolledCount = courses.length;

    return (
        <div className="p-6 max-w-6xl mx-auto">
            {/* H1 MKTG Semana 1 - Unico H1 */}
            <h1 className="text-3xl font-bold text-center">
                Tu espacio de aprendizaje
            </h1>
            <p className="opacity-80 mt-2 text-center">
                Hola {user?.name || "Estudiante"}, acá ves tus cursos y seguís aprendiendo a tu ritmo.
            </p>

            {error && (
                <div className="alert alert-warning mt-6"><span>{error}</span></div>
            )}

            {enrolledCount === 0 ? (
              /* UXUI Semana 3 - Empty State: alumno sin inscripciones */
              /* MKTG Semana 5 - Microcopy Dashboard vacio */
              <div className="card bg-base-100 shadow p-8 mt-6 text-center max-w-2xl mx-auto">
                {/* Punto 9 Marina: usar ilustración SVG del repo, sin texto, sin emoji */}
                {/* Si el archivo es otro, cambiar solo el src. No usar este estado para ocultar error de carga. */}
                <img src="/illustrations/curso-no-disponible.svg" alt="" aria-hidden="true" className="w-40 h-40 mx-auto mb-4" onError={(e) => { e.currentTarget.style.display = "none"; }} />
                <h2 className="text-2xl font-bold">¿Qué te gustaría aprender a hacer?</h2>
                <p className="opacity-80 mt-2">
                  Todavía no tenés cursos activos. Elegí un curso práctico y empezá hoy mismo: organizá tus ingresos y gastos con Excel, consultá tus ventas, creá tu primera página web o trabajá textos con IA.
                </p>
                <Link to="/catalogo" className="btn btn-primary mt-6">
                  Ver cursos
                </Link>
              </div>
            ) : (
              <>
                <div className="stats shadow mt-6 w-full">
                    <div className="stat">
                        <div className="stat-title">Cursos Inscriptos</div>
                        <div className="stat-value">{enrolledCount}</div>
                        <div className="stat-desc">
                            Tus inscripciones desde GET /api/enrollments/me.
                        </div>
                    </div>
                </div>

                <h2 className="text-2xl font-bold mt-8">Mis cursos</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                    {courses.map((c) => (
                        <Link key={c.id} to={`/curso/${c.id}`} className="card bg-base-100 shadow p-6 hover:shadow-lg">
                            <h3 className="text-xl font-bold">{c.title || "Curso"}</h3>
                            <p className="opacity-80 text-sm mt-1">{c.description || c.category || "Seguí aprendiendo a tu ritmo."}</p>
                            <span className="link link-primary text-sm mt-3">Ver curso →</span>
                        </Link>
                    ))}
                    <Link to="/catalogo" className="card bg-base-100 shadow p-6 hover:shadow-lg">
                        <h2 className="text-xl font-bold">Explorar cursos</h2>
                        <p className="opacity-80 text-sm mt-1">Descubrí cursos y habilidades que te impulsan.</p>
                    </Link>
                </div>
              </>
            )}
        </div>
    );
}

export default DashboardUsuario;