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
        document.title = "Mi campus | SkillUp Campus";
    }, []);

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) {
            navigate("/login", { replace: true });
            return;
        }
        setUser(getSessionUser());
        let cancelled = false;
        (async () => {
            try {
                const data = await getMyEnrollments();
                if (cancelled) return;
                const list = Array.isArray(data) ? data : (data?.data || data?.enrollments || []);
                const normalized = list.map((item) => item?.course || item?.Course || item).filter(Boolean);
                setCourses(normalized);
            } catch (err) {
                if (cancelled) return;
                if (err.status === 401 || err.status === 403) {
                    logout();
                    navigate("/login", { replace: true });
                    return;
                }
                if (err.message !== "NO_CONNECTION") {
                    setError("No pudimos cargar tus cursos. Volvé a intentarlo.");
                }
                setCourses([]);
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();
        return () => { cancelled = true; };
    }, [navigate]);

    if (loading) return <div className="p-6 text-center">Cargando tus cursos…</div>;

    const enrolledCount = courses.length;

    return (
        <div className="p-6 max-w-6xl mx-auto">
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
              <div className="card bg-base-100 shadow p-8 mt-6 text-center max-w-2xl mx-auto">
                <img src="/illustrations/curso-no-disponible.svg" alt="" aria-hidden="true" className="w-40 h-40 mx-auto mb-4" onError={(e) => { e.currentTarget.style.display = "none"; }} />
                <h2 className="text-2xl font-bold">¿Qué te gustaría aprender a hacer?</h2>
                <p className="opacity-80 mt-2">
                  Todavía no tenés cursos. Podés empezar con una planilla para tu trabajo, una primera web o un proyecto con IA. Mirá el catálogo y elegí lo que te sirva.
                </p>
                <Link to="/catalogo" className="btn btn-primary mt-6">
                  Ver cursos
                </Link>
              </div>
            ) : (
              <>
                <div className="stats shadow mt-6 w-full">
                    <div className="stat">
                        <div className="stat-title">Cursos inscriptos</div>
                        <div className="stat-value">{enrolledCount}</div>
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
                        <h2 className="text-xl font-bold">Ver cursos</h2>
                        <p className="opacity-80 text-sm mt-1">Mirá el catálogo y elegí qué querés aprender a hacer.</p>
                    </Link>
                </div>
              </>
            )}
        </div>
    );
}

export default DashboardUsuario;