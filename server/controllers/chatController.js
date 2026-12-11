
const mongoose = require("mongoose");
const Conversation = require("../models/Conversation");
const Message = require("../models/Message");
const Item = require("../models/Item");

// Check whether the logged-in user belongs to the correct side
// of a conversation based on their currently active role.
const isActiveRoleParticipant = (conversation, user) => {
  const userId = user._id.toString();

  if (user.activeRole === "borrower") {
    return conversation.borrower.toString() === userId;
  }

  if (user.activeRole === "lender") {
    return conversation.lender.toString() === userId;
  }

  return false;
};

// Create a new conversation or return an existing one
const createOrGetConversation = async (req, res) => {
  try {
    if (req.user.activeRole !== "borrower") {
      return res.status(403).json({
        success: false,
        message: "Switch to Borrower mode to start a conversation",
      });
    }

    const { itemId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(itemId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid item ID",
      }):
    }

    const item = await Item.findById(itemId);

    if (!item || item.status !== "approved" || !item.isAvailable) {
      return res.status(404).json({
        success: false,
        message: "This item is not available",
      });
    }

    if (item.lender.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: "You cannot message yourself about your own item",
      });
    }

    let conversation = await Conversation.findOne({
      borrower: req.user._id,
      lender: item.lender,
      item: item._id,
    })
      .populate("borrower", "name")
      .populate("lender", "name")
      .populate("item", "title images");

    if (!conversation) {
      try {
        conversation = await Conversation.create({
          borrower: req.user._id,
          lender: item.lender,
          item: item._id,
        });
      } catch (error) {
        // Another request may have created the same conversation
        if (error.code !== 11000) {
          throw error;
        }

        conversation = await Conversation.findOne({
          borrower: req.user._id,
          lender: item.lender,
          item: item._id,
        });
      }

      conversation = await Conversation.findById(conversation._id)
        .populate("borrower", "name")
        .populate("lender", "name")
        .populate("item", "title images");
    }

    return res.status(200).json({
      success: true,
      conversation,
    });
  } catch (error) {
    console.error("Create conversation error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get conversations belonging only to the active role
const getMyConversations = async (req, res) => {
  try {
    let filter = {};

    if (req.user.activeRole === "borrower") {
      filter = {
        borrower: req.user._id,
      };
    } else if (req.user.activeRole === "lender") {
      filter = {
        lender: req.user._id,
      };
    } else {
      return res.status(403).json({
        success: false,
        message: "This account cannot access conversations",
      });
    }

    const conversations = await Conversation.find(filter)
      .populate("borrower", "name")
      .populate("lender", "name")
      .populate("item", "title images")
      .sort({ lastMessageAt: -1, updatedAt: -1 });

    return res.status(200).json({
      success: true,
      count: conversations.length,
      conversations,
    });
  } catch (error) {
    console.error("Get conversations error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get messages from a conversation
const getConversationMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(conversationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID",
      });
    }

    const conversation = await Conversation.findById(conversationId);

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found",
      });
    }

    if (!isActiveRoleParticipant(conversation, req.user)) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to access this conversation in the current role",
      });
    }

    const messages = await Message.find({
      conversation: conversationId,
    })
      .populate("sender", "name")
      .sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      count: messages.length,
      messages,
    });
  } catch (error) {
    console.error("Get messages error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Send and save a message
const sendMessage = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { text } = req.body;

    if (!mongoose.Types.ObjectId.isValid(conversationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID",
      });
    }

    if (typeof text !== "string" || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Message cannot be empty",
      });
    }

    if (text.trim().length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Message cannot exceed 2000 characters",
      });
    }

    const conversation = await Conversation.findById(conversationId);

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found",
      });
    }

    if (!isActiveRoleParticipant(conversation, req.user)) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to send messages in this conversation in the current role",
      });
    }

    const message = await Message.create({
      conversation: conversationId,
      sender: req.user._id,
      text: text.trim(),
      readBy: [req.user._id],
    });

    conversation.lastMessage = message.text;
    conversation.lastMessageAt = message.createdAt;

    await conversation.save();

    const populatedMessage = await Message.findById(message._id)
      .populate("sender", "name");

    // Notify the other participant in real time
    const io = req.app.get("io");

    if (io) {
      const receiverId =
        conversation.borrower.toString() === req.user._id.toString()
          ? conversation.lender.toString()
          : conversation.borrower.toString();

      io.to(`user:${receiverId}`).emit("newMessage", {
        conversationId: conversation._id,
        message: populatedMessage,
      });
    }

    return res.status(201).json({
      success: true,
      message: populatedMessage,
    });
  } catch (error) {
    console.error("Send message error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createOrGetConversation,
  getMyConversations,
  getConversationMessages,
  sendMessage,
};






