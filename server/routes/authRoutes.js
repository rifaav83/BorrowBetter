
const express = require("express");
const router = express.Router();

const { registerUser, loginUser, googleAuth, logoutUser,} = require("../controllers/authController");

// Register a new user
router.post("/register", registerUser);

// Log in an existing user
router.post("/login", loginUser);
router.post("/google", googleAuth);

router.post("/logout", logoutUser);

module.exports = router;
