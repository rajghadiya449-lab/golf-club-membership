const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const User = require('../models/User');
const { isDatabaseConnected } = require('../config/database');
const { readStore, updateStore } = require('../lib/fileStore');

const normalizeEmail = (email = '') => email.trim().toLowerCase();

const serializeUser = (user) => {
  if (!user) {
    return null;
  }

  return {
    id: String(user._id || user.id),
    name: user.name,
    email: user.email,
    role: user.role || 'user',
    isActive: user.isActive !== false,
    createdAt: user.createdAt || null,
    updatedAt: user.updatedAt || null
  };
};

const findByEmail = async (email, options = {}) => {
  const normalizedEmail = normalizeEmail(email);
  const { includePassword = false } = options;

  if (isDatabaseConnected()) {
    const user = await User.findOne({ email: normalizedEmail });
    return includePassword ? user : serializeUser(user);
  }

  const store = await readStore();
  const user = store.users.find((entry) => normalizeEmail(entry.email) === normalizedEmail);
  return includePassword ? user || null : serializeUser(user);
};

const findById = async (id, options = {}) => {
  const { includePassword = false } = options;

  if (isDatabaseConnected()) {
    const user = await User.findById(id);
    return includePassword ? user : serializeUser(user);
  }

  const store = await readStore();
  const user = store.users.find((entry) => String(entry.id) === String(id));
  return includePassword ? user || null : serializeUser(user);
};

const createUser = async ({ name, email, password, role = 'user' }) => {
  const normalizedEmail = normalizeEmail(email);

  if (isDatabaseConnected()) {
    const user = new User({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role
    });

    await user.save();
    return serializeUser(user);
  }

  const timestamp = new Date().toISOString();
  const passwordHash = await bcrypt.hash(password, 10);
  const user = {
    id: crypto.randomUUID(),
    name: name.trim(),
    email: normalizedEmail,
    password: passwordHash,
    role,
    isActive: true,
    createdAt: timestamp,
    updatedAt: timestamp
  };

  await updateStore((store) => {
    store.users.push(user);
    return store;
  });

  return serializeUser(user);
};

const verifyCredentials = async (email, password) => {
  const user = await findByEmail(email, { includePassword: true });

  if (!user || user.isActive === false) {
    return null;
  }

  const isPasswordValid = typeof user.comparePassword === 'function'
    ? await user.comparePassword(password)
    : await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    return null;
  }

  return serializeUser(user);
};

const getAllActiveUsers = async () => {
  if (isDatabaseConnected()) {
    const users = await User.find({ isActive: true }).sort({ createdAt: -1 });
    return users.map(serializeUser);
  }

  const store = await readStore();
  return store.users
    .filter((user) => user.isActive !== false)
    .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt))
    .map(serializeUser);
};

const emailInUse = async (email, excludeUserId = null) => {
  const normalizedEmail = normalizeEmail(email);

  if (isDatabaseConnected()) {
    const existingUser = await User.findOne({ email: normalizedEmail });
    return Boolean(existingUser && String(existingUser._id) !== String(excludeUserId));
  }

  const store = await readStore();
  return store.users.some((user) => (
    normalizeEmail(user.email) === normalizedEmail &&
    String(user.id) !== String(excludeUserId)
  ));
};

const updateUser = async (id, updates) => {
  const nextUpdates = { ...updates };

  if (nextUpdates.email) {
    nextUpdates.email = normalizeEmail(nextUpdates.email);
  }

  if (isDatabaseConnected()) {
    const user = await User.findByIdAndUpdate(
      id,
      nextUpdates,
      {
        new: true,
        runValidators: true
      }
    );

    return serializeUser(user);
  }

  let updatedUser = null;

  await updateStore((store) => {
    const index = store.users.findIndex((user) => String(user.id) === String(id));

    if (index === -1) {
      return store;
    }

    updatedUser = {
      ...store.users[index],
      ...nextUpdates,
      updatedAt: new Date().toISOString()
    };

    store.users[index] = updatedUser;
    return store;
  });

  return serializeUser(updatedUser);
};

const deactivateUser = async (id) => updateUser(id, { isActive: false });

const countActiveUsers = async () => {
  if (isDatabaseConnected()) {
    return User.countDocuments({ isActive: true });
  }

  const store = await readStore();
  return store.users.filter((user) => user.isActive !== false).length;
};

module.exports = {
  createUser,
  countActiveUsers,
  deactivateUser,
  emailInUse,
  findByEmail,
  findById,
  getAllActiveUsers,
  updateUser,
  verifyCredentials
};
