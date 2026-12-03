import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getCourses, getAdminUsers, createCourse, updateCourse, deleteCourse, getSessionUser } from "../api/api";

function DashboardAdmin() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [courses, setCourses] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");
  const [msgType, setMsgType] = useState("info");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ title: "", description: "", price: "", status: "ACTIVO", category: "", level: "" });

  useEffect(() => {
    document.title = "Panel Administrador | SkillUp Campus";
    const token = localStorage.getItem("token");
    const u = getSessionUser();
    if (!token) { navigate("/login", { replace: true }); return; }
    if (String(u?.role || "").toUpperCase() !== "ADMIN") { navigate("/", { replace: true }); return; }
    setUser(u);
    (async () => {
      try {
        const data = await getCourses();
        const list = Array.isArray(data) ? data : data.data || [];
        setCourses(list);
      } catch { setCourses([]); }
      try {
        const data = await getAdminUsers();
        const list = Array.isArray(data) ? data : data.data || data.users || [];
        setUsers(list);
      } catch (err) {
        if (err.status !== 404) setMsg("No pudimos cargar los usuarios. Volvé a intentar.");
        setUsers([]);
      } finally { setLoading(false); }
    })();
  }, [navigate]);

  const showMsg = (text, type = "info") => { setMsg(text); setMsgType(type); };
  const handleNew = () => { setEditing(null); setForm({ title: "", description: "", price: "", status: "ACTIVO", category: "", level: "" }); setShowForm(true); setMsg(""); };
  const handleEdit = (c) => { setEditing(c); setForm({ title: c.title || c.name || "", description: c.description || "", price: c.price || "", status: c.status || "ACTIVO", category: c.category || c.group || "", level: c.level || "" }); setShowForm(true); setMsg(""); };
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) { showMsg("El nombre del curso es obligatorio.", "error"); return; }
    if (!form.description.trim()) { showMsg("La descripción es obligatoria.", "error"); return; }
    try {
      const payload = { title: form.title.trim(), name: form.title.trim(), description: form.description.trim(), price: form.price, status: form.status, category: form.category, level: form.level, group: form.category };
      if (editing) {
        await updateCourse(editing.id, payload);
        setCourses(courses.map((c) => String(c.id) === String(editing.id) ? { ...c, ...payload } : c));
        showMsg("Curso actualizado correctamente.", "success");
      } else {
        const created = await createCourse(payload);
        const newCourse = created?.course || created?.data || { ...payload, id: `tmp-${Date.now()}` };
        setCourses([...courses, newCourse]);
        showMsg("Curso creado correctamente.", "success");
      }
      setShowForm(false); setEditing(null);
    } catch (err) {
      const backendMsg = err.data?.message || err.data?.error || err.message;
      if (err.status === 400 || err.status === 422) showMsg(backendMsg || "Revisá los datos del formulario.", "error");
      else if (err.status === 401 || err.status === 403) showMsg("No tenés permiso de administrador para esta acción.", "error");
      else if (err.status === 404) showMsg("El backend todavía no tiene habilitado crear/editar cursos (404).", "error");
      else showMsg("No pudimos guardar el curso. Volvé a intentar.", "error");
    }
  };
  const handleDelete = async (c) => {
    if (!window.confirm(`¿Estás seguro de eliminar este curso? "${c.title || c.name}"`)) return;
    try {
      await deleteCourse(c.id);
      setCourses(courses.filter((x) => String(x.id) !== String(c.id)));
      showMsg("Curso eliminado correctamente.", "success");
    } catch (err) {
      if (err.status === 404) showMsg("El backend todavía no tiene habilitado eliminar cursos (404).", "error");
      else showMsg("No pudimos eliminar el curso.", "error");
    }
  };

  if (loading) return <div className="p-6 text-center">Cargando panel...</div>;

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold">Panel Administrador</h1>
      <p className="opacity-80 mt-2">Hola {user?.name || "Admin"}, acá gestionás cursos y usuarios.</p>
      {msg && (<div className={`alert mt-6 ${msgType === "error" ? "alert-error" : msgType === "success" ? "alert-success" : "alert-info"}`}><span>{msg}</span></div>)}
      <div className="flex justify-between items-center mt-8">
        <h2 className="text-2xl font-bold">Cursos</h2>
        <button onClick={handleNew} className="btn btn-primary">+ Nuevo curso</button>
      </div>
      {showForm && (
        <form onSubmit={handleSubmit} className="card bg-base-100 shadow p-6 mt-4">
          <h3 className="text-xl font-bold mb-4">{editing ? "Editar curso" : "Crear curso"}</h3>
          <label className="text-sm font-bold">Nombre</label>
          <input className="input input-bordered w-full mb-3" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Nombre del curso" />
          <label className="text-sm font-bold">Descripción</label>
          <textarea className="textarea textarea-bordered w-full mb-3" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Descripción" />
          <div className="flex gap-3 mb-3">
            <div className="flex-1"><label className="text-sm font-bold">Categoría *</label><select className="select select-bordered w-full" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}><option value="">Elegí categoría</option><option>Ofimática y primeros pasos en datos</option><option>Inicio en programación</option><option>Programación orientada a la IA</option></select></div>
            <div className="flex-1"><label className="text-sm font-bold">Nivel *</label><select className="select select-bordered w-full" value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}><option value="">Elegí nivel</option><option>Inicial</option><option>Inicial con base de Python</option><option>Intermedio</option></select></div>
          </div>
          <div className="flex gap-3">
            <div className="flex-1"><label className="text-sm font-bold">Precio / Estado</label><input className="input input-bordered w-full" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="Precio o Gratis" /></div>
            <div className="flex-1"><label className="text-sm font-bold">Estado</label><select className="select select-bordered w-full" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option>ACTIVO</option><option>INACTIVO</option><option>BORRADOR</option></select></div>
          </div>
          <p className="text-xs opacity-70 mt-2">* Categoría y Nivel son obligatorios para las métricas del catálogo (Data Analyst).</p>
          <div className="flex gap-3 mt-4">
            <button type="submit" className="btn btn-primary">{editing ? "Guardar cambios" : "Crear curso"}</button>
            <button type="button" onClick={() => setShowForm(false)} className="btn btn-outline">Cancelar</button>
          </div>
        </form>
      )}
      {courses.length === 0 ? (
        <div className="card bg-base-100 shadow p-6 mt-4 text-center"><p className="opacity-80">Todavía no hay cursos cargados desde el backend. Podés crear uno con el botón de arriba.</p></div>
      ) : (
        <div className="overflow-x-auto mt-4">
          <table className="table w-full">
            <thead><tr><th>Curso</th><th>Descripción</th><th>Categoría</th><th>Nivel</th><th>Estado</th><th>Acciones</th></tr></thead>
            <tbody>
              {courses.map((c) => (
                <tr key={c.id}>
                  <td className="font-bold">{c.title || c.name}</td>
                  <td className="max-w-xs truncate">{c.description || "-"}</td>
                  <td>{c.category || c.group || "-"}</td>
                  <td>{c.level || "-"}</td>
                  <td>{c.status || "ACTIVO"}</td>
                  <td className="flex gap-2"><button onClick={() => handleEdit(c)} className="btn btn-sm btn-outline">Editar</button><button onClick={() => handleDelete(c)} className="btn btn-sm btn-error">Eliminar</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <h2 className="text-2xl font-bold mt-10">Usuarios registrados</h2>
      {users.length === 0 ? (
        <div className="card bg-base-100 shadow p-6 mt-4 text-center"><p className="opacity-80">Todavía no hay usuarios para mostrar. El backend todavía no tiene habilitado GET /api/admin/users (404).</p><Link to="/catalogo" className="btn btn-outline mt-4">Volver al catálogo</Link></div>
      ) : (
        <div className="overflow-x-auto mt-4">
          <table className="table w-full">
            <thead><tr><th>Nombre</th><th>Correo</th><th>Rol</th></tr></thead>
            <tbody>{users.map((u) => (<tr key={u.id || u.email}><td>{u.name || "-"}</td><td>{u.email}</td><td>{u.role || "ESTUDIANTE"}</td></tr>))}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default DashboardAdmin;