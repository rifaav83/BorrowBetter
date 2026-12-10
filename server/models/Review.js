
const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: true,
    },

    // Who wrote the review and what is being reviewed
    reviewType: {
      type: String,
      enum: [
        "lenderToBorrower",
        "borrowerToLender",
        "borrowerToItem",
      ],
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

    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },

    comment: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
  },
  { timestamps: true }
);

// Allow one review of each type per booking
reviewSchema.index(
  { booking: 1, reviewType: 1 },
  { unique: true }
);

// Review lookup indexes
reviewSchema.index({ borrower: 1, createdAt: -1 });
reviewSchema.index({ lender: 1, createdAt: -1 });

module.exports = mongoose.model("Review", reviewSchema);
