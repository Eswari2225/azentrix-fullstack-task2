const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const User = require('../models/User');

/**
 * Generate a signed JWT for a given user id
 */
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

/**
 * Build a safe user object to send in responses (no password)
 */
const userResponse = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt,
});

// ------------------------------------------------------------------ //
// @desc    Register a new user
// @route   POST /api/auth/
// @access  Public
// ------------------------------------------------------------------ //
const register = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }

    const { name, email, password, role } = req.body;

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ message: 'A user with that email already exists' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: role && ['admin', 'member'].includes(role) ? role : 'member',
    });

    const token = generateToken(user._id);

    return res.status(201).json({
      token,
      user: userResponse(user),
    });
  } catch (error) {
    next(error);
  }
};

// ------------------------------------------------------------------ //
// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
// ------------------------------------------------------------------ //
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    // Explicitly select password since it has select: false in schema
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(user._id);

    return res.status(200).json({
      token,
      user: userResponse(user),
    });
  } catch (error) {
    next(error);
  }
};

// ------------------------------------------------------------------ //
// @desc    Get current authenticated user
// @route   GET /api/auth/me
// @access  Private (protect)
// ------------------------------------------------------------------ //
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    return res.status(200).json({ user: userResponse(user) });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getMe };
