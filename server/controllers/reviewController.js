
const mongoose = require("mongoose");
const Review = require("../models/Review");
const Booking = require("../models/Booking");

// LENDER writes a review about the BORROWER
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

    const existingReview = await Review.findOne({
      booking: bookingId,
      $or: [
        { reviewType: "lenderToBorrower" },
        { reviewType: { $exists: false } },
      ],
    });

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: "You have already reviewed this booking.",
      });
    }

    const review = await Review.create({
      booking: booking._id,
      borrower: booking.borrower,
      lender: booking.lender,
      reviewType: "lenderToBorrower",
      rating: Number(rating),
      comment: comment.trim(),
    });

    return res.status(201).json({
      success: true,
      message: "Borrower review submitted successfully.",
      review,
    });
  } catch (error) {
    console.error("Create lender review error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to submit review.",
    });
  }
};

// BORROWER writes a review about the LENDER
const createBorrowerReview = async (req, res) => {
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
      borrower: req.user._id,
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
        message: "You can review a lender only after the booking is completed.",
      });
    }

    const existingReview = await Review.findOne({
      booking: bookingId,
      reviewType: "borrowerToLender",
    });

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: "You have already reviewed this booking.",
      });
    }

    const review = await Review.create({
      booking: booking._id,
      borrower: booking.borrower,
      lender: booking.lender,
      reviewType: "borrowerToLender",
      rating: Number(rating),
      comment: comment.trim(),
    });

    return res.status(201).json({
      success: true,
      message: "Lender review submitted successfully.",
      review,
    });
  } catch (error) {
    console.error("Create borrower review error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to submit review.",
    });
  }
};

// BORROWER writes a review about the RENTED ITEM
const createItemReview = async (req, res) => {
  try {
    const { bookingId, rating, comment } = req.body;

    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID.",
      });
    }

    if (
      !Number.isInteger(Number(rating)) ||
      Number(rating) < 1 ||
      Number(rating) > 5
    ) {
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

    // Booking must belong to the logged-in borrower
    const booking = await Booking.findOne({
      _id: bookingId,
      borrower: req.user._id,
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found.",
      });
    }

    // Only completed rentals can be reviewed
    if (booking.status !== "completed") {
      return res.status(400).json({
        success: false,
        message: "You can review an item only after the booking is completed.",
      });
    }

    // Prevent duplicate item reviews for this booking
    const existingReview = await Review.findOne({
      booking: bookingId,
      reviewType: "borrowerToItem",
    });

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: "You have already reviewed this item.",
      });
    }

    const review = await Review.create({
      booking: booking._id,
      borrower: booking.borrower,
      lender: booking.lender,
      reviewType: "borrowerToItem",
      rating: Number(rating),
      comment: comment.trim(),
    });

    return res.status(201).json({
      success: true,
      message: "Item review submitted successfully.",
      review,
    });
  } catch (error) {
    // Duplicate index protection
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "You have already reviewed this item.",
      });
    }

    console.error("Create item review error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to submit item review.",
    });
  }
};

// Get reviews about a borrower for the lender's booking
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
      $or: [
        { reviewType: "lenderToBorrower" },
        { reviewType: { $exists: false } },
      ],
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
      $or: [
        { reviewType: "lenderToBorrower" },
        { reviewType: { $exists: false } },
      ],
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

// Get reviews written by borrowers about a particular item
const getItemReviews = async (req, res) => {
  try {
    const { itemId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(itemId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid item ID.",
      });
    }

    const bookings = await Booking.find({
      item: itemId,
    }).select("_id");

    const bookingIds = bookings.map((booking) => booking._id);

    const reviews = await Review.find({
      booking: { $in: bookingIds },
      reviewType: "borrowerToItem",
    })
      .populate("borrower", "name")
      .populate("lender", "name")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      reviews,
    });
  } catch (error) {
    console.error("Get item reviews error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch item reviews.",
    });
  }
};

module.exports = {
  createReview,
  createBorrowerReview,
  createItemReview,
  getBorrowerReviewsForBooking,
  getMyReviews,
  getItemReviews,
};
