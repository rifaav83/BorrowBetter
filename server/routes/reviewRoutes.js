
const express = require("express");
const router = express.Router();

const {
  createReview,
  createBorrowerReview,
  createItemReview,
  getBorrowerReviewsForBooking,
  getMyReviews,
  getItemReviews,
} = require("../controllers/reviewController");

const authMiddleware = require("../middleware/authMiddleware");

// Lender submits a review about a borrower
router.post("/", authMiddleware, createReview);

// Borrower submits a review about a lender
router.post("/borrower", authMiddleware, createBorrowerReview);

// Borrower submits a review about a rented item
router.post("/item", authMiddleware, createItemReview);

// Get previous reviews of a borrower for a lender's booking
router.get(
  "/booking/:bookingId/borrower-reviews",
  authMiddleware,
  getBorrowerReviewsForBooking
);

// Get reviews written about the logged-in borrower
router.get("/my-reviews", authMiddleware, getMyReviews);

// Get reviews for a particular item
router.get("/item/:itemId", authMiddleware, getItemReviews);

module.exports = router;
