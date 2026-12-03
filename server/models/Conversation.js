
const mongoose = require("mongoose");

const conversationSchema = new mongoose.Schema(
  {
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

    item: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Item",
      required: true,
    },

    lastMessage: {
      type: String,
      default: "",
    },

    lastMessageAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Only one conversation for each borrower, lender and item
conversationSchema.index(
  { borrower: 1, lender: 1, item: 1 },
  { unique: true }
);

module.exports = mongoose.model("Conversation", conversationSchema);
