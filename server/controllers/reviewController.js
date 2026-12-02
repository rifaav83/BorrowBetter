
const mongoose = require("mongoose");
const Review = require("../models/Review");
const Booking = require("../models/Booking");

// Submit a review for a completed booking
const createReview = async (req, res) => {
  try {
    const { bookingId, rating, comment } = req.body;

    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID.",
      });
    }

    if (!Number.isInteger(Number(rating)) || Number(rating) < 1 || Number(rating) > 5) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5.",
      });
    }

    if (!comment || !comment.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please write a review.",
      });
    }

    const booking = await Booking.findOne({
      _id: bookingId,
      lender: req.user._id,
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found.",
      });
    }

    if (booking.status !== "completed") {
      return res.status(400).json({
        success: false,
        message: "You can review a borrower only after the booking is completed.",
      });
    }

    const existingReview = await Review.findOne({ booking: bookingId });

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: "You have already reviewed this booking.",
      });
    }

    const review = await Review.create({
      booking: booking._id,
      borrower: booking.borrower,
      lender: req.user._id,
      rating: Number(rating),
      comment: comment.trim(),
    });

    return res.status(201).json({
      success: true,
      message: "Borrower review submitted successfully.",
      review,
    });
  } catch (error) {
    console.error("Create review error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to submit review.",
    });
  }
};

// Get reviews for a borrower when a lender is handling their booking request
const getBorrowerReviewsForBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID.",
      });
    }

    const booking = await Booking.findOne({
      _id: bookingId,
      lender: req.user._id,
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found.",
      });
    }

    const reviews = await Review.find({
      borrower: booking.borrower,
    })
      .populate("lender", "name")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      reviews,
    });
  } catch (error) {
    console.error("Get borrower reviews error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch borrower reviews.",
    });
  }
};

// Get reviews written about the logged-in borrower
const getMyReviews = async (req, res) => {
  try {
    const reviews = await Review.find({
      borrower: req.user._id,
    })
      .populate("lender", "name")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      reviews,
    });
  } catch (error) {
    console.error("Get my reviews error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch your reviews.",
    });
  }
};

module.exports = {
  createReview,
  getBorrowerReviewsForBooking,
  getMyReviews,
};
