
const express = require("express");
const router = express.Router();

const {
  createBooking,
  getLenderBookingRequests,
  approveBooking,
  rejectBooking,
  getItemReservedDates,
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

module.exports = router;
