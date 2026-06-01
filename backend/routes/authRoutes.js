const express = require('express');
const { body } = require('express-validator');
const { register, login, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Validation rules for register
const registerValidation = [
  body('name').notEmpty().withMessage('Name is required').trim(),
  body('email').isEmail().withMessage('Please provide a valid email').normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
];

// POST /api/auth/        -> Register
router.post('/', registerValidation, register);

// POST /api/auth/login   -> Login
router.post('/login', login);

// GET  /api/auth/me      -> Get current user
router.get('/me', protect, getMe);

module.exports = router;
