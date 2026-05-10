const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { auth, adminAuth } = require('../middleware/auth');

// Routes
router.get('/', auth, adminAuth, userController.getAllUsers); // Only admins can get all users
router.get('/:id', auth, userController.getUserById);
router.post('/', userController.createUser); // Public registration
router.put('/:id', auth, userController.updateUser);
router.delete('/:id', auth, adminAuth, userController.deleteUser); // Only admins can delete

module.exports = router;