const { body, validationResult } = require('express-validator');

const validateRegister = [
  body('name')
    .isString()
    .withMessage('El nombre debe ser un texto válido')
    .trim()
    .isLength({ min: 2, max: 120 })
    .withMessage('El nombre es obligatorio y debe tener entre 2 y 120 caracteres'),
  body('email')
    .isString()
    .withMessage('El correo electrónico es obligatorio')
    .trim()
    .toLowerCase()
    .isEmail()
    .withMessage('El formato del correo electrónico no es válido')
    .isLength({ max: 150 })
    .withMessage('El correo electrónico no puede superar los 150 caracteres'),
  body('password')
    .isString()
    .withMessage('La contraseña es obligatoria')
    .custom((value) => value.trim().length >= 8)
    .withMessage('La contraseña debe tener un mínimo de 8 caracteres válidos'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: errors.array()[0].msg,
        detalles: errors.array().map((e) => e.msg),
      });
    }
    next();
  },
];

const validateLogin = [
  body('email')
    .isString()
    .withMessage('El correo electrónico es obligatorio')
    .trim()
    .toLowerCase()
    .isEmail()
    .withMessage('Debes ingresar un correo electrónico válido'),
  body('password')
    .isString()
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
