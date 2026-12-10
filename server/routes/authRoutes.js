
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  registerUser,
  loginUser,
  googleAuth,
  logoutUser,
  changePassword,
} = require("../controllers/authController");

// Register
router.post("/register", registerUser);

// Login
router.post("/login", loginUser);

// Google login
router.post("/google", googleAuth);

// Logout
router.post("/logout", logoutUser);

// Change password (requires login)
router.patch("/change-password", authMiddleware, changePassword);

module.exports = router;
