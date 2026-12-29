import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getAdminCourses, getAdminUsers, createCourse, updateCourse, deleteCourse, getSessionUser } from "../api/api";

const FORM_VACIO = { title: "", description: "", instructor: "", duration: "", price: "", status: "ACTIVO" };

function Admin() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [courses, setCourses] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");
  const [msgType, setMsgType] = useState("info");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(FORM_VACIO);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    document.title = "Administración | SkillUp Campus";
    const token = localStorage.getItem("token");
    const u = getSessionUser();
    if (!token) { navigate("/login", { replace: true }); return; }
    if (String(u?.role || "").toUpperCase() !== "ADMIN") { navigate("/", { replace: true }); return; }
    setUser(u);
    (async () => {
      try {
        const data = await getAdminCourses();
        setCourses(Array.isArray(data) ? data : data.data || []);
      } catch { setCourses([]); }
      try {
        const data = await getAdminUsers();
        setUsers(Array.isArray(data) ? data : data.data || data.users || []);
      } catch (err) {
        if (err.status !== 404) setMsg("No pudimos cargar los usuarios. Volvé a intentarlo.");
        setUsers([]);
      } finally { setLoading(false); }
    })();
  }, [navigate]);

  const showMsg = (text, type = "info") => { setMsg(text); setMsgType(type); };

  const handleNew = () => { setEditing(null); setForm(FORM_VACIO); setShowForm(true); setMsg(""); };

  const handleEdit = (c) => {
    setEditing(c);
    setForm({
      title: c.title || c.name || "",
      description: c.description || "",
      instructor: c.instructor || "",
      duration: c.duration || c.durationHours || "",
      price: c.price || "",
      status: c.status || "ACTIVO",
    });
    setShowForm(true);
    setMsg("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) { showMsg("Completá «Título del curso» para continuar.", "error"); return; }
    if (!form.description.trim()) { showMsg("Completá «Descripción» para continuar.", "error"); return; }
    if (!form.instructor.trim()) { showMsg("Completá «Instructor» para continuar.", "error"); return; }
    if (!String(form.duration).trim()) { showMsg("Completá «Duración» para continuar.", "error"); return; }
    const durNum = Number(String(form.duration).replace(/[^0-9.]/g, ""));
    const payload = {
      title: form.title.trim(),
      name: form.title.trim(),
      description: form.description.trim(),
      instructor: form.instructor.trim(),
      duration: String(form.duration).trim(),
      durationHours: durNum || undefined,
      price: form.price,
      status: form.status,
      isActive: form.status === "ACTIVO",
      active: form.status === "ACTIVO",
	  isPublished: form.status === "ACTIVO",
    };
    setSaving(true);
    try {
      if (editing) {
  await updateCourse(editing.id, payload);
  const data = await getAdminCourses();
  setCourses(Array.isArray(data) ? data : data.data || []);
  showMsg(`Guardaste los cambios de «${payload.title}».`, "success");
} else {
        const created = await createCourse(payload);
        const newCourse = created?.course || created?.data || { ...payload, id: `tmp-${Date.now()}` };
        setCourses([...courses, newCourse]);
        showMsg(`Creaste «${payload.title}». Podés revisar sus datos en Gestión de cursos.`, "success");
      }
      setShowForm(false);
      setEditing(null);
    } catch (err) {
      const backendMsg = err.data?.message || err.data?.error || err.message;
      if (err.status === 400 || err.status === 422) showMsg(backendMsg || "Revisá los campos marcados para continuar.", "error");
      else if (err.status === 401 || err.status === 403) showMsg("Tu cuenta no tiene acceso a esta sección.", "error");
      else showMsg(editing ? "No pudimos guardar los cambios del curso. Volvé a intentarlo." : "No pudimos crear el curso en este momento. Volvé a intentar en unos minutos.", "error");
    } finally { setSaving(false); }
  };

  const handleDelete = async (c) => {
    if (!window.confirm(`¿Querés eliminar «${c.title || c.name}» del campus? Confirmá si es el curso que querés quitar.`)) return;
    try {
      await deleteCourse(c.id);
      setCourses(courses.filter((x) => String(x.id) !== String(c.id)));
      showMsg(`Eliminaste «${c.title || c.name}».`, "success");
    } catch {
      showMsg("No pudimos eliminar el curso. Volvé a intentarlo.", "error");
    }
  };

  if (loading) return <div className="p-6 text-center">Cargando la administración…</div>;

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold">Administración del campus</h1>
      <p className="opacity-80 mt-2">Hola {user?.name || "Admin"}, acá gestionás cursos y usuarios.</p>
      {msg && (<div className={`alert mt-6 ${msgType === "error" ? "alert-error" : msgType === "success" ? "alert-success" : "alert-info"}`}><span>{msg}</span></div>)}

      <div className="flex justify-between items-center mt-8">
        <h2 className="text-2xl font-bold">Gestión de cursos</h2>
        <button onClick={handleNew} className="btn btn-primary">Crear curso</button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} noValidate className="card bg-base-100 shadow p-6 mt-4">
          <h3 className="text-xl font-bold mb-1">{editing ? "Editar curso" : "Crear curso"}</h3>
          <p className="opacity-80 text-sm mb-4">Contá qué se va a aprender y qué hace falta para empezar.</p>
          <label className="text-sm font-bold">Título del curso</label>
          <input className="input input-bordered w-full mb-1" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Título del curso" />
          <p className="text-xs opacity-70 mb-3">Usá el nombre completo del curso, tal como aparece en el catálogo.</p>
          <label className="text-sm font-bold">Descripción</label>
          <textarea className="textarea textarea-bordered w-full mb-1" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Descripción" />
          <p className="text-xs opacity-70 mb-3">Contá qué va a poder hacer la persona y con qué trabajo lo va a practicar.</p>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1"><label className="text-sm font-bold">Instructor</label><input className="input input-bordered w-full" value={form.instructor} onChange={(e) => setForm({ ...form, instructor: e.target.value })} placeholder="Nombre del instructor" /></div>
            <div className="flex-1"><label className="text-sm font-bold">Duración</label><input className="input input-bordered w-full" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} placeholder="Ej.: 4 hs" /></div>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 mt-3">
            <div className="flex-1"><label className="text-sm font-bold">Precio</label><input className="input input-bordered w-full" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="Precio o Gratis" /></div>
            <div className="flex-1"><label className="text-sm font-bold">Estado</label><select className="select select-bordered w-full" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option value="ACTIVO">Activo</option><option value="INACTIVO">Inactivo</option><option value="BORRADOR">Borrador</option></select></div>
          </div>
          <div className="flex gap-3 mt-4">
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? (editing ? "Guardando los cambios del curso…" : "Creando el curso…") : (editing ? "Guardar cambios" : "Crear curso")}</button>
            <button type="button" onClick={() => setShowForm(false)} className="btn btn-outline">Cancelar</button>
          </div>
        </form>
      )}

      {courses.length === 0 ? (
        <div className="card bg-base-100 shadow p-6 mt-4 text-center"><p className="opacity-80">Todavía no cargaste cursos. Creá el primero desde este panel.</p></div>
      ) : (
        <div className="overflow-x-auto mt-4">
          <table className="table w-full">
            <thead><tr><th>Curso</th><th>Descripción</th><th>Estado</th><th>Acciones</th></tr></thead>
            <tbody>
              {courses.map((c) => (
                <tr key={c.id}>
                  <td className="font-bold">{c.title || c.name}</td>
                  <td className="max-w-xs truncate">{c.description || "Sin descripción"}</td>
                  <td>{String(c.status || "ACTIVO").charAt(0) + String(c.status || "ACTIVO").slice(1).toLowerCase()}</td>
                  <td className="flex gap-2"><button onClick={() => handleEdit(c)} className="btn btn-sm btn-outline">Editar</button><button onClick={() => handleDelete(c)} className="btn btn-sm btn-error">Eliminar</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h2 className="text-2xl font-bold mt-10">Gestión de usuarios</h2>
      {users.length === 0 ? (
        <div className="card bg-base-100 shadow p-6 mt-4 text-center"><p className="opacity-80">Todavía no hay usuarios para mostrar.</p><Link to="/catalogo" className="btn btn-outline mt-4">Volver al catálogo</Link></div>
      ) : (
        <div className="overflow-x-auto mt-4">
          <table className="table w-full">
            <thead><tr><th>Nombre</th><th>Correo</th><th>Rol</th></tr></thead>
            <tbody>{users.map((u) => (<tr key={u.id || u.email}><td>{u.name || "-"}</td><td>{u.email}</td><td>{String(u.role || "").toUpperCase() === "ADMIN" ? "Administrador" : "Estudiante"}</td></tr>))}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Admin;