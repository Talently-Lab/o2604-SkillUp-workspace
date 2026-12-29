require('dotenv').config();
const { pool } = require('../config/db');

const OFFICIAL_COURSES = [
  {
    title: 'Excel desde cero',
    description: 'Domina hojas de cálculo, fórmulas esenciales, tablas dinámicas y análisis práctico de datos desde cero.',
    instructor: 'Equipo SkillUp Campus',
    duration: '12 horas',
    level: 'Inicial',
    category: 'Datos y Analítica',
  },
  {
    title: 'SQL: Primeros pasos en Análisis de Datos',
    description: 'Aprende a consultar, filtrar y relacionar bases de datos relacionales con SQL para tomar decisiones basadas en datos.',
    instructor: 'Equipo SkillUp Campus',
    duration: '15 horas',
    level: 'Inicial',
    category: 'Datos y Analítica',
  },
  {
    title: 'Python desde cero',
    description: 'Aprende los fundamentos de la programación moderna con Python: variables, estructuras de control, funciones y proyectos reales.',
    instructor: 'Equipo SkillUp Campus',
    duration: '20 horas',
    level: 'Inicial',
    category: 'Programación',
  },
  {
    title: 'Tu primera página web con HTML y CSS',
    description: 'Construye y maqueta sitios web modernos y responsivos desde cero utilizando HTML5 semántico y CSS3.',
    instructor: 'Equipo SkillUp Campus',
    duration: '14 horas',
    level: 'Inicial',
    category: 'Desarrollo Web',
  },
  {
    title: 'Programá con ayuda de IA',
    description: 'Acelera tu flujo de desarrollo aprendiendo a redactar prompts técnicos, depurar código y construir soluciones con inteligencia artificial.',
    instructor: 'Equipo SkillUp Campus',
    duration: '10 horas',
    level: 'Intermedio',
    category: 'Inteligencia Artificial',
  },
  {
    title: 'Crea tu Asistente con Python e IA',
    description: 'Integra modelos de lenguaje con Python para desarrollar un asistente inteligente funcional paso a paso.',
    instructor: 'Equipo SkillUp Campus',
    duration: '18 horas',
    level: 'Avanzado',
    category: 'Inteligencia Artificial',
  },
];

async function seedCourses() {
  try {
    console.log('⏳ Sincronizando categorías y 6 cursos oficiales en PostgreSQL...');

    for (const item of OFFICIAL_COURSES) {
      const catRes = await pool.query(
        `INSERT INTO "Category" (name)
         VALUES ($1)
         ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name
         RETURNING id`,
        [item.category]
      );
      const categoryId = catRes.rows[0].id;

      const existing = await pool.query(
        `SELECT id FROM "Course" WHERE LOWER(title) = LOWER($1) LIMIT 1`,
        [item.title]
      );

      if (existing.rows.length > 0) {
        await pool.query(
          `UPDATE "Course"
           SET description = $1, instructor = $2, duration = $3, level = $4, "isPublished" = true, "categoryId" = $5
           WHERE id = $6`,
          [item.description, item.instructor, item.duration, item.level, categoryId, existing.rows[0].id]
        );
        console.log(`🔄 Actualizado: ${item.title}`);
      } else {
        await pool.query(
          `INSERT INTO "Course" (title, description, instructor, duration, level, "isPublished", "categoryId")
           VALUES ($1, $2, $3, $4, $5, true, $6)`,
          [item.title, item.description, item.instructor, item.duration, item.level, categoryId]
        );
        console.log(`✅ Creado: ${item.title}`);
      }
    }

    // Despublicar cursos antiguos de prueba que no estén en la lista oficial
    const officialTitles = OFFICIAL_COURSES.map((c) => c.title.toLowerCase());
    const unpublished = await pool.query(
      `UPDATE "Course"
       SET "isPublished" = false
       WHERE LOWER(title) <> ALL($1::text[]) AND "isPublished" = true
       RETURNING id, title`,
      [officialTitles]
    );
    if (unpublished.rowCount > 0) {
      console.log(`🧹 Cursos antiguos despublicados (${unpublished.rowCount}):`, unpublished.rows);
    }

    const total = await pool.query(
      `SELECT id, title, level, "isPublished" FROM "Course" WHERE "isPublished" = true ORDER BY id ASC`
    );
    console.log('\n📋 Cursos publicados activos en catálogo:');
    console.table(total.rows);
    process.exit(0);
  } catch (err) {
    console.error('❌ Error cargando cursos:', err.message);
    process.exit(1);
  }
}

seedCourses();
