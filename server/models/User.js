
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      default: null,
    },

    googleId: {
      type: String,
      default: null,
    },

    roles: {
      type: [
        {
          type: String,
          enum: ["borrower", "lender", "admin"],
        },
      ],
      required: true,
      validate: {
        validator: function (roles) {
          return roles.length > 0;
        },
        message: "At least one role must be selected.",
      },
    },

    // Currently selected dashboard
    activeRole: {
      type: String,
      enum: ["borrower", "lender", "admin"],
      default: "borrower",
    },

    // Borrower's saved default location
    pickupLocation: {
      type: String,
      trim: true,
      default: "",
    },

    pickupLatitude: {
      type: Number,
      default: null,
    },

    pickupLongitude: {
      type: Number,
      default: null,
    },

    status: {
      type: String,
      enum: ["active", "blocked"],
      default: "active",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("User", userSchema);
