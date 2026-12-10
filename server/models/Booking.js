
const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    item: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Item",
      required: true,
    },

    borrower: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    lender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    selectedDates: {
      type: [String],
      required: true,
    },

    borrowerLocation: {
      type: String,
      trim: true,
      default: "",
    },

    borrowerLatitude: {
      type: Number,
      default: null,
    },

    borrowerLongitude: {
      type: Number,
      default: null,
    },

    totalDays: {
      type: Number,
      required: true,
    },

    pricePerDay: {
      type: Number,
      required: true,
    },

    totalAmount: {
      type: Number,
      required: true,
    },

    status: {
      type: String,
      enum: [
        "pending",
        "approved",
        "confirmed",
        "rejected",
        "expired",
        "cancelled",
        "completed",
      ],
      default: "pending",
    },

    rejectionReason: {
      type: String,
      default: "",
    },

    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending",
    },

    paymentDeadline: {
      type: Date,
      default: null,
    },

    cashfreeOrderId: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Booking", bookingSchema);
