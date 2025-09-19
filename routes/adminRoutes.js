// routes/adminRoutes.js
const express = require('express');
const router = express.Router();
const { getAdminDashboard } = require('../controllers/adminController');
const { grantAdminAccess } = require('../controllers/adminController');
router.post('/grant-access', grantAdminAccess);
// Remove authMiddleware since we're handling auth inside the controller
router.get('/dashboard', getAdminDashboard);

module.exports = router;