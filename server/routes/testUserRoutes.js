const express = require("express");
const router = express.Router();

const {
  createTestUser,
} = require("../controllers/testUserController");

router.post("/", createTestUser);

module.exports = router;   