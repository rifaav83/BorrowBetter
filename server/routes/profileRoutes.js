
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  getMyProfile,
  updateMyLocation,
} = require("../controllers/profileController");

router.get("/me", authMiddleware, getMyProfile);

router.patch("/location", authMiddleware, updateMyLocation);

module.exports = router;
