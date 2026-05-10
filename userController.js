const {
  createUser,
  deactivateUser,
  emailInUse,
  findById,
  getAllActiveUsers,
  updateUser
} = require('../repositories/userRepository');

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Get all users
exports.getAllUsers = async (req, res) => {
  try {
    const users = await getAllActiveUsers();
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get user by ID
exports.getUserById = async (req, res) => {
  try {
    const isSelf = String(req.user.userId) === String(req.params.id);
    if (!isSelf && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'You can only view your own profile' });
    }

    const user = await findById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Create new user
exports.createUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || name.trim().length < 2) {
      return res.status(400).json({ error: 'Please enter a valid full name' });
    }

    if (!email || !emailPattern.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address' });
    }

    if (!password || password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long' });
    }

    // Check if user already exists
    if (await emailInUse(email)) {
      return res.status(409).json({ error: 'User already exists' });
    }

    const user = await createUser({ name, email, password, role: 'user' });
    res.status(201).json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update user
exports.updateUser = async (req, res) => {
  try {
    const { name, email, role, isActive } = req.body;
    const isSelf = String(req.user.userId) === String(req.params.id);

    if (!isSelf && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'You can only update your own profile' });
    }

    if (email && !emailPattern.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address' });
    }

    if (email && await emailInUse(email, req.params.id)) {
      return res.status(409).json({ error: 'Email is already in use' });
    }

    const updates = {};

    if (name) {
      updates.name = name.trim();
    }

    if (email) {
      updates.email = email;
    }

    if (req.user.role === 'admin') {
      if (role) {
        updates.role = role;
      }

      if (typeof isActive === 'boolean') {
        updates.isActive = isActive;
      }
    }

    const user = await updateUser(req.params.id, updates);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete user (soft delete)
exports.deleteUser = async (req, res) => {
  try {
    const user = await deactivateUser(req.params.id);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
