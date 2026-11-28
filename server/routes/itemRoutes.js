
const express = require("express");
const router = express.Router();

const {
  getAllItems,
  getMyItems,
  createItem,
} = require("../controllers/itemController");

const authMiddleware = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

router.get("/", getAllItems);

router.get("/my-items", authMiddleware, getMyItems);

router.post(
  "/",
  authMiddleware,
  (req, res, next) => {
    if (!req.user.roles.includes("lender")) {
      return res.status(403).json({
        success: false,
        message: "Only lenders can add items",
      });
    }

    next();
  },
  upload.array("images", 5),
  createItem
);

module.exports = router;
