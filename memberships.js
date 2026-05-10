const express = require('express');

const membershipController = require('../controllers/membershipController');
const { auth, optionalAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/catalog', membershipController.getCatalog);
router.get('/purchases', auth, membershipController.getMyPurchases);
router.post('/purchases', optionalAuth, membershipController.createPurchase);

module.exports = router;
