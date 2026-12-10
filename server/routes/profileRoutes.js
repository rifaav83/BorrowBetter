
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  getMyProfile,
  updateMyProfile,
  switchMyRole,
  updateMyLocation,
} = require("../controllers/profileController");

router.get("/me", authMiddleware, getMyProfile);

router.patch("/me", authMiddleware, updateMyProfile);

router.patch("/role", authMiddleware, switchMyRole);

router.patch("/location", authMiddleware, updateMyLocation);

module.exports = router;
