const express = require('express');

const bookingController = require('../controllers/bookingController');
const { auth, optionalAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', auth, bookingController.getMyBookings);
router.post('/', optionalAuth, bookingController.createBooking);

module.exports = router;
