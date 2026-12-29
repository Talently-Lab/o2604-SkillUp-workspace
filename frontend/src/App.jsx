import { BrowserRouter, Routes, Route, Navigate, Link } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Catalogo from "./pages/Catalogo";
import Admin from "./pages/Admin";
import Register from "./pages/Register";
import DashboardUsuario from "./pages/DashboardUsuario";
import CursoDetalle from "./pages/CursoDetalle";
import Terminos from "./pages/Terminos";

function NotFound() {
  return (
    <div className="hero min-h-[60vh]">
      <div className="hero-content text-center">
        <div>
          <h1 className="text-3xl font-bold">No encontramos esta página</h1>
          <p className="py-4">Volvé al inicio para seguir navegando.</p>
          <Link to="/" className="btn btn-primary">Ir al inicio</Link>
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <main
        style={{
          padding: "var(--spacing-lg)",
          minHeight: "80vh"
        }}
      >
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/catalogo" element={<Catalogo />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<DashboardUsuario />} />
          <Route path="/curso/:id" element={<CursoDetalle />} />
          <Route path="/admin-dashboard" element={<Navigate to="/admin" replace />} />
		  <Route path="/terminos" element={<Terminos />} />
          <Route path="*" element={<NotFound />} />
		  
        </Routes>
      </main>

      <Footer />
    </BrowserRouter>
  );
}

export default App;