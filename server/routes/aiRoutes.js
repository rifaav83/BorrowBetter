
const express = require("express");
const router = express.Router();

const {
  testGroq,
  smartItemFinder,
} = require("../controllers/aiController");

// Test Groq connection
router.get("/test", testGroq);

// AI Smart Item Finder
router.post("/smart-finder", smartItemFinder);

module.exports = router;
