import { Link } from "react-router-dom";
import excelImg from "../assets/excel_desde_cero.png";
import sqlImg from "../assets/sql_primeros_pasos.png";
import pythonImg from "../assets/python_desde_cero.png";
import htmlImg from "../assets/primera_web_html_css.png";
import iaImg from "../assets/programa_con_ayuda_ia.png";
import asistenteImg from "../assets/asistente_python_ia.png";

const portadas = {
  "mktg-excel": excelImg,
  "mktg-sql": sqlImg,
  "mktg-python": pythonImg,
  "mktg-html": htmlImg,
  "mktg-ia": iaImg,
  "mktg-asistente": asistenteImg,
};

function portadaDe(course) {
  if (!course) return null;
  if (portadas[course.id]) return portadas[course.id];
  if (course.slug && portadas[course.slug]) return portadas[course.slug];
  const t = (course.title || "").toLowerCase();
  if (t.includes("excel")) return excelImg;
  if (t.includes("asistente")) return asistenteImg;
  if (t.includes("html") || t.includes("página web") || t.includes("pagina web")) return htmlImg;
  if (t.includes("sql") || t.includes("análisis de datos") || t.includes("analisis de datos")) return sqlImg;
  if (t.includes("ayuda de ia") || t.includes("programá") || t.includes("programa con")) return iaImg;
  if (t.includes("python")) return pythonImg;
  return null;
}

function CourseCard({ course }) {
  if (!course) return null;

  const t = (course.title || "").toLowerCase();
  const title = course.title || "Curso sin título";
  const description = course.description || course.result || "Sin descripción";
  const group = (course.group && course.group !== "General") ? course.group :
    (course.category && course.category !== "General") ? course.category :
    (t.includes("excel") || t.includes("sql")) ? "Ofimática y primeros pasos en datos" :
    (t.includes("asistente") || t.includes("con ayuda de ia")) ? "Programación orientada a la IA" :
    "Inicio en programación";
  const level = t.includes("asistente") ? "Inicial con base de Python" : (course.level || "");
  const requisito = course.requirement || course.requisito || course.prerequisite || course.requirements ||
    (t.includes("asistente") ? "Variables, condiciones, listas, funciones y archivos en Python" :
     t.includes("con ayuda de ia") ? "Tener conocimientos básicos de Python: usar variables, condiciones, listas y funciones, y leer y guardar archivos." :
     t.includes("excel") ? "Uso básico de computadora y archivos." :
     t.includes("sql") ? "Uso básico de computadora y archivos. No requiere experiencia en programación." :
     t.includes("html") ? "Uso básico de computadora. No requiere Python." :
     t.includes("python") ? "Uso básico de computadora y archivos. No requiere experiencia previa en programación." : "");
  const instructor = course.instructor ? `Por ${course.instructor}` : "";
  const duration = course.duration || (course.durationHours ? `${course.durationHours} hs` : "");
  const price = course.price != null ? `$${course.price}` : "";
  const imgSrc = portadaDe(course);

  return (
    <div className="card bg-base-100 shadow-xl h-full flex flex-col">
      {imgSrc && (
        <figure>
          <img
            src={imgSrc}
            alt={title}
            className="w-full aspect-[16/9] object-contain bg-white"
            onError={(e) => { e.currentTarget.style.display = "none"; }}
          />
        </figure>
      )}
      <div className="card-body flex flex-col flex-1">
        <h2 className="card-title leading-snug min-h-[3.5rem] items-start">{title}</h2>

        <div className="flex flex-wrap gap-2 mb-2">
          <span className="badge badge-primary h-auto whitespace-normal text-left leading-snug py-1 px-2 max-w-full break-words items-start">{group}</span>
          {level && (
            <span className="badge badge-secondary text-gray-900 font-semibold h-auto whitespace-normal text-left leading-snug py-1 px-2">Nivel {level}</span>
          )}
        </div>

        <p className="flex-1">{description}</p>

        {requisito && (
          <p className="text-sm mt-3 bg-base-200 p-2 rounded">
            <span className="font-bold">Requisito: </span>
            {requisito}
          </p>
        )}

        {instructor && <p className="text-sm opacity-70 mt-2">{instructor}</p>}
        {duration && <p className="text-sm mt-1">Duración: {duration}</p>}
        {price && <p className="font-bold mt-1">{price}</p>}

        <div className="card-actions justify-end mt-4">
          <Link to={`/curso/${course.id}`} className="btn btn-primary">
            Ver curso
          </Link>
        </div>
      </div>
    </div>
  );
}

export default CourseCard;