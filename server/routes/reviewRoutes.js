
const express = require("express");
const router = express.Router();

const {
  createReview,
  getBorrowerReviewsForBooking,
  getMyReviews,
} = require("../controllers/reviewController");

const authMiddleware = require("../middleware/authMiddleware");

// Submit a review after completing a booking
router.post("/", authMiddleware, createReview);

// Get previous reviews of a borrower for a booking the lender received
router.get(
  "/booking/:bookingId/borrower-reviews",
  authMiddleware,
  getBorrowerReviewsForBooking
);

// Get reviews written about the logged-in borrower
router.get("/my-reviews", authMiddleware, getMyReviews);

module.exports = router;
