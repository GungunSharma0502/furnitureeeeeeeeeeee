const Review = require('../models/Review');

// Submit a new review
exports.submitReview = async (req, res) => {
  try {
    const { name, email, rating, title, review, productType } = req.body;
    
    const newReview = await Review.create({
      name,
      email,
      rating,
      title,
      review,
      productType,
      approved: false // Reviews need admin approval by default
    });

    res.status(201).json({
      success: true,
      message: 'Review submitted for approval',
      data: newReview
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to submit review',
      details: error.message
    });
  }
};

// Get approved reviews for frontend
// controllers/reviewController.js
exports.getApprovedReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ approved: true })
      .sort({ createdAt: -1 });
    
    res.json({ 
      success: true, 
      data: reviews,
      message: 'Approved reviews fetched successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch reviews',
      details: error.message
    });
  }
};

// Admin: Get all reviews (approved and pending)
exports.getAllReviews = async (req, res) => {
  try {
    const reviews = await Review.find().sort({ createdAt: -1 });
    res.json({ success: true, data: reviews });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch reviews',
      details: error.message
    });
  }
};

// Admin: Approve a review
exports.approveReview = async (req, res) => {
  try {
    const review = await Review.findByIdAndUpdate(
      req.params.id,
      { approved: true },
      { new: true }
    );
    
    if (!review) {
      return res.status(404).json({
        success: false,
        error: 'Review not found'
      });
    }
    
    res.json({ success: true, data: review });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to approve review',
      details: error.message
    });
  }
};

// Admin: Delete a review
exports.deleteReview = async (req, res) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);
    
    if (!review) {
      return res.status(404).json({
        success: false,
        error: 'Review not found'
      });
    }
    
    res.json({ success: true, message: 'Review deleted' });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to delete review',
      details: error.message
    });
  }
};