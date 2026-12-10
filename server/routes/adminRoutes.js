
const express = require("express");
const router = express.Router();

const {
  getDashboardStats,
  getAllUsers,
  blockUser,
  unblockUser,
  getAllItems,
  approveItem,
  rejectItem,
  removeItem,
  getAllPayments,
} = require("../controllers/adminController");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// Admin dashboard statistics
router.get(
  "/dashboard",
  authMiddleware,
  adminMiddleware,
  getDashboardStats
);

// Get all users
router.get(
  "/users",
  authMiddleware,
  adminMiddleware,
  getAllUsers
);

// Block a user
router.patch(
  "/users/:userId/block",
  authMiddleware,
  adminMiddleware,
  blockUser
);

// Unblock a user
router.patch(
  "/users/:userId/unblock",
  authMiddleware,
  adminMiddleware,
  unblockUser
);

// Get all items
router.get(
  "/items",
  authMiddleware,
  adminMiddleware,
  getAllItems
);

// Approve an item
router.patch(
  "/items/:itemId/approve",
  authMiddleware,
  adminMiddleware,
  approveItem
);

// Reject an item
router.patch(
  "/items/:itemId/reject",
  authMiddleware,
  adminMiddleware,
  rejectItem
);

// Remove an item
router.patch(
  "/items/:itemId/remove",
  authMiddleware,
  adminMiddleware,
  removeItem
);

// Get all successful payments
router.get(
  "/payments",
  authMiddleware,
  adminMiddleware,
  getAllPayments
);

module.exports = router;
