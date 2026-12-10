const express = require("express");
const router = express.Router();

const {
  createBooking,
  getBorrowerBookings,
  getLenderBookingRequests,
  approveBooking,
  rejectBooking,
  getItemReservedDates,
  completeBooking,
  createCashfreePayment,
  verifyCashfreePayment,
} = require("../controllers/bookingController");

const authMiddleware = require("../middleware/authMiddleware");

// Create a booking request (Borrower)
router.post("/", authMiddleware, createBooking);

// Get all bookings made by the logged-in borrower
router.get("/borrower", authMiddleware, getBorrowerBookings);

// Get booking requests received by the logged-in lender
router.get("/lender", authMiddleware, getLenderBookingRequests);

// Get reserved dates for an item
router.get(
  "/item/:itemId/reserved-dates",
  authMiddleware,
  getItemReservedDates
);

// Create Cashfree payment order (Borrower)
router.post(
  "/:bookingId/create-payment",
  authMiddleware,
  createCashfreePayment
);

// Verify Cashfree payment (Borrower)
router.post(
  "/:bookingId/verify-payment",
  authMiddleware,
  verifyCashfreePayment
);

// Approve a booking request (Lender)
router.patch("/:bookingId/approve", authMiddleware, approveBooking);

// Reject a booking request (Lender)
router.patch("/:bookingId/reject", authMiddleware, rejectBooking);

// Mark a paid and confirmed booking as completed (Lender)
router.patch("/:bookingId/complete", authMiddleware, completeBooking);

module.exports = router;