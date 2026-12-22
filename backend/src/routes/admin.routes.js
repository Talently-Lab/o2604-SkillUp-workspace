const express  = require('express');
const router   = express.Router();
const auth     = require('../middlewares/auth');
const admin    = require('../middlewares/admin');
const { getUsers } = require('../controllers/admin.controller');
const { getAllCoursesAdmin } = require('../services/courses.service');

// GET /api/admin/users — listar todos los usuarios (solo ADMIN)
router.get('/users', auth, admin, getUsers);

// GET /api/admin/courses — listar todos los cursos activos e inactivos (solo ADMIN)
router.get('/courses', auth, admin, async (req, res, next) => {
  try {
    const courses = await getAllCoursesAdmin();
    res.status(200).json(courses);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
