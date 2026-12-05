const { body, validationResult } = require('express-validator');

const validateRegister = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('El nombre es obligatorio y no puede estar vacío'),
  body('email')
    .trim()
    .isEmail()
    .withMessage('El formato del correo electrónico no es válido')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 8 })
    .withMessage('La contraseña debe tener un mínimo de 8 caracteres'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: errors.array().msg,
        detalles: errors.array().map((e) => e.msg),
      });
    }
    next();
  },
];

const validateLogin = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('Debes ingresar un correo electrónico válido')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('La contraseña es obligatoria'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Credenciales inválidas',
        detalles: errors.array().map((e) => e.msg),
      });
    }
    next();
  },
];

module.exports = { validateRegister, validateLogin };
