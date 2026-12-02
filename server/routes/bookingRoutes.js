
const express = require("express");
const router = express.Router();

const {
  createBooking,
  getLenderBookingRequests,
  approveBooking,
  rejectBooking,
  getItemReservedDates,
  completeBooking,
} = require("../controllers/bookingController");

const authMiddleware = require("../middleware/authMiddleware");

// Create a booking request (Borrower)
router.post("/", authMiddleware, createBooking);

// Get booking requests (Lender)
router.get("/lender", authMiddleware, getLenderBookingRequests);

// Get reserved dates for an item
router.get(
  "/item/:itemId/reserved-dates",
  authMiddleware,
  getItemReservedDates
);

// Approve a booking request (Lender)
router.patch("/:bookingId/approve", authMiddleware, approveBooking);

// Reject a booking request (Lender)
router.patch("/:bookingId/reject", authMiddleware, rejectBooking);

// Mark a paid and confirmed booking as completed (Lender)
router.patch("/:bookingId/complete", authMiddleware, completeBooking);

module.exports = router;
