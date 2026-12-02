
const mongoose = require("mongoose");
const Booking = require("../models/Booking");
const Item = require("../models/Item");

// Helper: Check lender role
const isLender = (req) => req.user.roles.includes("lender");

// Helper: Create an error with HTTP status
const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// Helper: Expire approved bookings whose payment deadline has passed
const expireOverdueBookings = async () => {
  const result = await Booking.updateMany(
    {
      status: "approved",
      paymentStatus: "pending",
      paymentDeadline: { $lte: new Date() },
    },
    {
      $set: {
        status: "expired",
      },
    }
  );

  if (result.modifiedCount > 0) {
    console.log(
      `${result.modifiedCount} unpaid booking(s) expired.`
    );
  }
};

// Automatically check for expired bookings every 30 seconds
const expiryInterval = setInterval(() => {
  expireOverdueBookings().catch((error) => {
    console.error("Booking expiry error:", error.message);
  });
}, 30 * 1000);

expiryInterval.unref();

// Create a booking request (Borrower)
const createBooking = async (req, res) => {
  try {
    await expireOverdueBookings();

    if (!req.user.roles.includes("borrower")) {
      return res.status(403).json({
        success: false,
        message: "Only borrowers can request bookings",
      });
    }

    const { itemId, selectedDates } = req.body;

    if (
      !itemId ||
      !Array.isArray(selectedDates) ||
      selectedDates.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please select an item and at least one date",
      });
    }

    // Get borrower's saved location from their profile
    const borrowerLocation = req.user.pickupLocation;
    const borrowerLatitude = req.user.pickupLatitude;
    const borrowerLongitude = req.user.pickupLongitude;

    // Validate borrower's saved location
    if (
      typeof borrowerLocation !== "string" ||
      !borrowerLocation.trim() ||
      typeof borrowerLatitude !== "number" ||
      !Number.isFinite(borrowerLatitude) ||
      borrowerLatitude < -90 ||
      borrowerLatitude > 90 ||
      typeof borrowerLongitude !== "number" ||
      !Number.isFinite(borrowerLongitude) ||
      borrowerLongitude < -180 ||
      borrowerLongitude > 180
    ) {
      return res.status(400).json({
        success: false,
        message: "Please add your location before requesting a booking",
      });
    }

    // Validate item ID
    if (!mongoose.Types.ObjectId.isValid(itemId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid item ID",
      });
    }

    // Validate date format and remove duplicates
    const dates = [...new Set(selectedDates)];

    const validDates = dates.every((date) => {
      if (
        typeof date !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date)
      ) {
        return false;
      }

      const parsedDate = new Date(`${date}T00:00:00.000Z`);

      return (
        !Number.isNaN(parsedDate.getTime()) &&
        parsedDate.toISOString().slice(0, 10) === date
      );
    });

    if (!validDates) {
      return res.status(400).json({
        success: false,
        message: "Invalid selected dates",
      });
    }

    const today = new Date();
    const todayKey =
      `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

    if (dates.some((date) => date < todayKey)) {
      return res.status(400).json({
        success: false,
        message: "Past dates cannot be booked",
      });
    }

    const item = await Item.findById(itemId);

    if (!item || item.status !== "approved" || !item.isAvailable) {
      return res.status(404).json({
        success: false,
        message: "This item is not available for booking",
      });
    }

    if (item.lender.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: "You cannot book your own item",
      });
    }

    // Check lender-blocked dates
    const blockedDates = item.blockedDates || [];

    if (dates.some((date) => blockedDates.includes(date))) {
      return res.status(400).json({
        success: false,
        message: "Some selected dates are blocked by the lender",
      });
    }

    // Check dates reserved by approved or confirmed bookings
    const existingBooking = await Booking.findOne({
      item: itemId,
      status: { $in: ["approved", "confirmed"] },
      selectedDates: { $in: dates },
    });

    if (existingBooking) {
      return res.status(400).json({
        success: false,
        message:
          "Some selected dates are already reserved. Please choose different dates.",
      });
    }

    // Calculate amount on the server
    const totalDays = dates.length;
    const pricePerDay = item.pricePerDay;
    const totalAmount = totalDays * pricePerDay;

    // Save a snapshot of the borrower's current location
    const booking = await Booking.create({
      item: itemId,
      borrower: req.user._id,
      lender: item.lender,
      selectedDates: dates.sort(),

      borrowerLocation: borrowerLocation.trim(),
      borrowerLatitude,
      borrowerLongitude,

      totalDays,
      pricePerDay,
      totalAmount,
    });

    return res.status(201).json({
      success: true,
      message:
        "Booking request submitted successfully. You will receive an update after lender approval. Payment must be completed within 30 minutes after approval.",
      booking,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all booking requests received by the logged-in lender
const getLenderBookingRequests = async (req, res) => {
  try {
    await expireOverdueBookings();

    if (!isLender(req)) {
      return res.status(403).json({
        success: false,
        message: "Only lenders can view booking requests",
      });
    }

    const bookings = await Booking.find({
      lender: req.user._id,
    })
      .populate("borrower", "name email")
      .populate("item", "title images pricePerDay location")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Approve a booking request (Lender)
const approveBooking = async (req, res) => {
  let session;

  try {
    await expireOverdueBookings();

    if (!isLender(req)) {
      return res.status(403).json({
        success: false,
        message: "Only lenders can approve booking requests",
      });
    }

    const { bookingId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    session = await mongoose.startSession();

    let approvedBookingId;

    await session.withTransaction(async () => {
      // Find a pending request belonging to this lender
      const booking = await Booking.findOne({
        _id: bookingId,
        lender: req.user._id,
        status: "pending",
      }).session(session);

      if (!booking) {
        throw createError(
          "Pending booking request not found. It may already have been processed.",
          404
        );
      }

      const item = await Item.findById(booking.item).session(session);

      if (!item || item.status !== "approved" || !item.isAvailable) {
        throw createError(
          "This item is no longer available",
          400
        );
      }

      // Write to the item document inside the transaction.
      // This creates a shared write point for approvals of the same item.
      const lockResult = await Item.updateOne(
        { _id: item._id },
        { $inc: { __v: 1 } },
        { session }
      );

      if (lockResult.matchedCount !== 1) {
        throw createError("Unable to reserve this item", 409);
      }

      // Check whether another approved or confirmed booking
      // already occupies any of these dates
      const conflictingBooking = await Booking.findOne({
        _id: { $ne: booking._id },
        item: booking.item,
        status: { $in: ["approved", "confirmed"] },
        selectedDates: { $in: booking.selectedDates },
      }).session(session);

      if (conflictingBooking) {
        throw createError(
          "Some selected dates have already been reserved by another booking. This request cannot be approved.",
          409
        );
      }

      // Set the 30-minute payment deadline
      const paymentDeadline = new Date(
        Date.now() + 30 * 60 * 1000
      );

      booking.status = "approved";
      booking.paymentStatus = "pending";
      booking.paymentDeadline = paymentDeadline;

      await booking.save({ session });

      // Automatically reject other pending requests
      // for the same item if at least one date overlaps
      const overlappingBookings = await Booking.updateMany(
        {
          _id: { $ne: booking._id },
          item: booking.item,
          status: "pending",
          selectedDates: { $in: booking.selectedDates },
        },
        {
          $set: {
            status: "rejected",
            rejectionReason:
              "Sorry! The dates you requested are no longer available because another borrower's booking has been approved. Please select different available dates and submit a new booking request.",
          },
        },
        { session }
      );

      console.log(
        `${overlappingBookings.modifiedCount} overlapping booking request(s) automatically rejected.`
      );

      approvedBookingId = booking._id;
    });

    const updatedBooking = await Booking.findById(
      approvedBookingId
    )
      .populate("borrower", "name email")
      .populate("item", "title images pricePerDay location");

    return res.status(200).json({
      success: true,
      message:
        "Booking approved successfully. The borrower has 30 minutes to complete payment.",
      booking: updatedBooking,
    });
  } catch (error) {
    console.error("Approve booking error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message,
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

// Reject a booking request (Lender)
const rejectBooking = async (req, res) => {
  try {
    if (!isLender(req)) {
      return res.status(403).json({
        success: false,
        message: "Only lenders can reject booking requests",
      });
    }

    const { bookingId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    const booking = await Booking.findOneAndUpdate(
      {
        _id: bookingId,
        lender: req.user._id,
        status: "pending",
      },
      {
        $set: {
          status: "rejected",
        },
      },
      {
        new: true,
        runValidators: true,
      }
    )
      .populate("borrower", "name email")
      .populate("item", "title images pricePerDay location");

    if (!booking) {
      return res.status(404).json({
        success: false,
        message:
          "Pending booking request not found. It may already have been processed.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Booking request rejected successfully",
      booking,
    });
  } catch (error) {
    console.error("Reject booking error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Mark a booking as completed after the item is returned (Lender)
const completeBooking = async (req, res) => {
  try {
    if (!isLender(req)) {
      return res.status(403).json({
        success: false,
        message: "Only lenders can complete bookings",
      });
    }

    const { bookingId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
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

    if (
      booking.status !== "confirmed" ||
      booking.paymentStatus !== "paid"
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Only paid and confirmed bookings can be marked as completed.",
      });
    }

    const completedBooking = await Booking.findOneAndUpdate(
      {
        _id: bookingId,
        lender: req.user._id,
        status: "confirmed",
        paymentStatus: "paid",
      },
      {
        $set: {
          status: "completed",
        },
      },
      {
        new: true,
        runValidators: true,
      }
    )
      .populate("borrower", "name email")
      .populate("item", "title images pricePerDay location");

    if (!completedBooking) {
      return res.status(409).json({
        success: false,
        message:
          "This booking has already been processed or is no longer eligible for completion.",
      });
    }

    return res.status(200).json({
      success: true,
      message:
        "Booking marked as completed successfully. You can now review the borrower.",
      booking: completedBooking,
    });
  } catch (error) {
    console.error("Complete booking error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get dates reserved by approved and confirmed bookings
const getItemReservedDates = async (req, res) => {
  try {
    await expireOverdueBookings();

    const { itemId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(itemId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid item ID",
      });
    }

    const bookings = await Booking.find({
      item: itemId,
      status: { $in: ["approved", "confirmed"] },
    }).select("selectedDates -_id");

    const reservedDates = [
      ...new Set(
        bookings.flatMap((booking) => booking.selectedDates)
      ),
    ];

    return res.status(200).json({
      success: true,
      reservedDates,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createBooking,
  getLenderBookingRequests,
  approveBooking,
  rejectBooking,
  completeBooking,
  getItemReservedDates,
};
