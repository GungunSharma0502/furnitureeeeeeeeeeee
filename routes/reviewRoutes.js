// routes/reviewRoutes.js
const express = require('express');
const router = express.Router();
const {
  submitReview,
  getApprovedReviews,
  getAllReviews,
  approveReview,
  deleteReview
} = require('../controllers/reviewController');
const adminMiddleware = require('../middleware/adminMiddleware');

// Public routes
router.post('/', submitReview);
router.get('/', getApprovedReviews);

// Admin routes - protected with admin middleware
router.get('/admin', adminMiddleware, getAllReviews);
router.put('/admin/approve/:id', adminMiddleware, approveReview);
router.delete('/admin/:id', adminMiddleware, deleteReview);

module.exports = router;