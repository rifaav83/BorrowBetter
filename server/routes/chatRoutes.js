
const express = require("express");
const router = express.Router();

const {
  createOrGetConversation,
  getMyConversations,
  getConversationMessages,
  sendMessage,
} = require("../controllers/chatController");

const authMiddleware = require("../middleware/authMiddleware");

// Create or find a conversation for an item
router.post("/conversation", authMiddleware, createOrGetConversation);

// Get all conversations of the logged-in user
router.get("/conversations", authMiddleware, getMyConversations);

// Get messages in a conversation
router.get(
  "/:conversationId/messages",
  authMiddleware,
  getConversationMessages
);

// Send a message
router.post(
  "/:conversationId/messages",
  authMiddleware,
  sendMessage
);

module.exports = router;
