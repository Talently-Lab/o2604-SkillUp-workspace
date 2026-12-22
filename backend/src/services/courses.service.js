/**
 * courses.service.js — Lógica de negocio de cursos.
 * Sin pool, sin req/res. Lanza errores con .status para errorHandler.js.
 */

const courseRepository   = require('../repositories/course.repository');
const categoryRepository = require('../repositories/category.repository');
const { sanitizeString, parsePositiveInt } = require('../utils/sanitize');
const { isValidLevel, hasMaxLength }       = require('../utils/validators');

const httpError = (message, status) => {
  const err = new Error(message);
  err.status = status;
  return err;
};

// Normaliza cualquier variante enviada por Frontend (isPublished, isActive, active, status)
const resolvePublishedFlag = (payload) => {
  if (typeof payload.isPublished === 'boolean') return payload.isPublished;
  if (typeof payload.isActive === 'boolean') return payload.isActive;
  if (typeof payload.active === 'boolean') return payload.active;
  if (typeof payload.status === 'string') {
    const normalized = payload.status.trim().toUpperCase();
    if (['INACTIVO', 'INACTIVE', 'BORRADOR', 'DRAFT', 'FALSE', '0'].includes(normalized)) return false;
    if (['ACTIVO', 'ACTIVE', 'PUBLICADO', 'PUBLISHED', 'TRUE', '1'].includes(normalized)) return true;
  }
  return undefined;
};

// Enriquece la salida del curso con alias compatibles con el Panel Admin de Frontend
const formatCourseResponse = (course) => {
  if (!course) return course;
  return {
    ...course,
    category: course.categoryName || 'General',
    isActive: course.isPublished,
    active: course.isPublished,
    status: course.isPublished ? 'ACTIVO' : 'INACTIVO',
  };
};

const resolveCategory = async (rawCategoryId) => {
  if (rawCategoryId === null || rawCategoryId === undefined) return null;

  const id = parsePositiveInt(rawCategoryId);
  if (!id) {
    throw httpError('categoryId debe ser un entero positivo', 400);
  }

  const cat = await categoryRepository.findById(id);
  if (!cat) {
    throw httpError('La categoría indicada no existe', 400);
  }

  return id;
};

const getAllCourses = async () => {
  const courses = await courseRepository.findAll({ isPublished: true });
  return courses.map(formatCourseResponse);
};

const getAllCoursesAdmin = async () => {
  const courses = await courseRepository.findAll({});
  return courses.map(formatCourseResponse);
};


const getCourseById = async (rawId) => {
  const id = parsePositiveInt(rawId);
  if (!id) {
    throw httpError('El ID del curso debe ser un número entero positivo', 400);
  }

  const course = await courseRepository.findById(id);
  if (!course) {
    throw httpError('Curso no encontrado', 404);
  }

  return formatCourseResponse(course);
};

const createCourse = async (payload) => {
  const title       = sanitizeString(payload.title);
  const description = sanitizeString(payload.description);
  const instructor  = sanitizeString(payload.instructor);
  const duration    = sanitizeString(payload.duration);

  if (!title || !description || !instructor || !duration) {
    throw httpError(
      'Los campos title, description, instructor y duration son obligatorios',
      400
    );
  }

  if (!hasMaxLength(title, 200)) {
    throw httpError('El título no puede superar los 200 caracteres', 400);
  }
  if (!hasMaxLength(instructor, 120)) {
    throw httpError('El instructor no puede superar los 120 caracteres', 400);
  }
  if (!hasMaxLength(duration, 60)) {
    throw httpError('La duración no puede superar los 60 caracteres', 400);
  }

  const level = payload.level !== undefined ? sanitizeString(payload.level) : 'Inicial';
  if (!isValidLevel(level)) {
    throw httpError(
      `El nivel debe ser uno de: 'Inicial', 'Intermedio', 'Avanzado'`,
      400
    );
  }

  const parsedPublished = resolvePublishedFlag(payload);
  if (payload.isPublished !== undefined && typeof payload.isPublished !== 'boolean') {
    throw httpError('isPublished debe ser un valor booleano (true o false)', 400);
  }
  const isPublished = parsedPublished !== undefined ? parsedPublished : true;

  const categoryId = await resolveCategory(payload.categoryId);

  const created = await courseRepository.create({
    title,
    description,
    instructor,
    duration,
    level,
    isPublished,
    categoryId,
  });
  return formatCourseResponse(created);
};

const updateCourse = async (rawId, payload) => {
  const id = parsePositiveInt(rawId);
  if (!id) {
    throw httpError('El ID del curso debe ser un número entero positivo', 400);
  }

  const existing = await courseRepository.findById(id);
  if (!existing) {
    throw httpError('Curso no encontrado', 404);
  }

  const fields = {};

  if (payload.title !== undefined) {
    const title = sanitizeString(payload.title);
    if (!title) throw httpError('El título no puede estar vacío', 400);
    if (!hasMaxLength(title, 200)) throw httpError('El título no puede superar los 200 caracteres', 400);
    fields.title = title;
  }

  if (payload.description !== undefined) {
    const description = sanitizeString(payload.description);
    if (!description) throw httpError('La descripción no puede estar vacía', 400);
    fields.description = description;
  }

  if (payload.instructor !== undefined) {
    const instructor = sanitizeString(payload.instructor);
    if (!instructor) throw httpError('El instructor no puede estar vacío', 400);
    if (!hasMaxLength(instructor, 120)) throw httpError('El instructor no puede superar los 120 caracteres', 400);
    fields.instructor = instructor;
  }

  if (payload.duration !== undefined) {
    const duration = sanitizeString(payload.duration);
    if (!duration) throw httpError('La duración no puede estar vacía', 400);
    if (!hasMaxLength(duration, 60)) throw httpError('La duración no puede superar los 60 caracteres', 400);
    fields.duration = duration;
  }

  if (payload.level !== undefined) {
    const level = sanitizeString(payload.level);
    if (!isValidLevel(level)) {
      throw httpError(`El nivel debe ser uno de: 'Inicial', 'Intermedio', 'Avanzado'`, 400);
    }
    fields.level = level;
  }

  if (payload.isPublished !== undefined && typeof payload.isPublished !== 'boolean') {
    throw httpError('isPublished debe ser un valor booleano (true o false)', 400);
  }

  const parsedPublished = resolvePublishedFlag(payload);
  if (parsedPublished !== undefined) {
    fields.isPublished = parsedPublished;
  }

  if (Object.prototype.hasOwnProperty.call(payload, 'categoryId')) {
    fields.categoryId = await resolveCategory(payload.categoryId);
  }

  const updated = await courseRepository.update(id, fields);
  return formatCourseResponse(updated);
};

const deleteCourse = async (rawId) => {
  const id = parsePositiveInt(rawId);
  if (!id) {
    throw httpError('El ID del curso debe ser un número entero positivo', 400);
  }

  const existing = await courseRepository.findById(id);
  if (!existing) {
    throw httpError('Curso no encontrado', 404);
  }

  await courseRepository.deleteById(id);
  return { id: existing.id, title: existing.title };
};

module.exports = { getAllCourses, getAllCoursesAdmin, getCourseById, createCourse, updateCourse, deleteCourse };
