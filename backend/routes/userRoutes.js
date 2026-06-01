const express = require('express');
const { getUsers, createUser, deleteUser } = require('../controllers/userController');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// GET  /api/users/      -> Get all users (any authenticated user)
router.get('/', protect, getUsers);

// POST /api/users/      -> Admin creates a user
router.post('/', protect, adminOnly, createUser);

// DELETE /api/users/:id -> Admin deletes a user
router.delete('/:id', protect, adminOnly, deleteUser);

module.exports = router;
