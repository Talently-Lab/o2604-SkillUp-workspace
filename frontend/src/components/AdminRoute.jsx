import { Navigate, useLocation } from "react-router-dom";
function AdminRoute({ children }) {
  const location = useLocation();
  let user = null;
  try {
    const raw = localStorage.getItem("skillup_user") || localStorage.getItem("user") || localStorage.getItem("skillup_session");
    user = raw ? JSON.parse(raw) : null;
  } catch { user = null; }
  const token = localStorage.getItem("skillup_token") || localStorage.getItem("token");
  // CP-ADM-03: sin sesión -> a login, no se ve Panel Administrador
  if (!token && !user) {
    return <Navigate to="/login" state={{ needLogin: true, returnTo: location.pathname }} replace />;
  }
  // CP-ADM-04: con sesión de estudiante -> a dashboard, no se ve Panel Administrador
  const role = String(user?.role || "").toUpperCase();
  if (role !== "ADMIN") {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}
export default AdminRoute;