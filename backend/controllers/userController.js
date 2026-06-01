const User = require('../models/User');

/**
 * Safe user shape to return to clients
 */
const safeUser = (u) => ({
  _id: u._id,
  name: u.name,
  email: u.email,
  role: u.role,
  createdAt: u.createdAt,
});

// ------------------------------------------------------------------ //
// @desc    Get all users
// @route   GET /api/users/
// @access  Private (protect)
// ------------------------------------------------------------------ //
const getUsers = async (req, res, next) => {
  try {
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });

    if (req.user.role === 'admin') {
      // Admins see full user details
      return res.status(200).json({ users: users.map(safeUser) });
    }

    // Members only need id + name for assignee dropdowns
    const memberView = users.map((u) => ({ _id: u._id, name: u.name, email: u.email }));
    return res.status(200).json({ users: memberView });
  } catch (error) {
    next(error);
  }
};

// ------------------------------------------------------------------ //
// @desc    Admin creates a new user
// @route   POST /api/users/
// @access  Private (protect, adminOnly)
// ------------------------------------------------------------------ //
const createUser = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      return res.status(400).json({ message: 'A user with that email already exists' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: role && ['admin', 'member'].includes(role) ? role : 'member',
    });

    return res.status(201).json({ user: safeUser(user) });
  } catch (error) {
    next(error);
  }
};

// ------------------------------------------------------------------ //
// @desc    Admin deletes a user
// @route   DELETE /api/users/:id
// @access  Private (protect, adminOnly)
// ------------------------------------------------------------------ //
const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Prevent self-deletion
    if (id === req.user.id) {
      return res.status(400).json({ message: 'You cannot delete your own account' });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await user.deleteOne();

    return res.status(200).json({ message: 'User deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getUsers, createUser, deleteUser };
