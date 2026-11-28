
const Item = require("../models/Item");

const getAllItems = async (req, res) => {
  try {
    const items = await Item.find({
      status: "approved",
      isAvailable: true,
    })
      .populate("category", "name")
      .populate("lender", "name")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: items.length,
      items: items,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch items",
    });
  }
};

const getMyItems = async (req, res) => {
  try {
    if (!req.user.roles.includes("lender")) {
      return res.status(403).json({
        success: false,
        message: "Only lenders can access their items",
      });
    }

    const items = await Item.find({
      lender: req.user._id,
    })
      .populate("category", "name")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: items.length,
      items: items,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch your items",
    });
  }
};

const createItem = async (req, res) => {
  try {
    if (!req.user.roles.includes("lender")) {
      return res.status(403).json({
        success: false,
        message: "Only lenders can add items",
      });
    }

    const {
      title,
      description,
      pricePerDay,
      location,
      latitude,
      longitude,
      category,
    } = req.body;

    // Read blocked dates from the frontend
    let blockedDates = [];

    if (req.body.blockedDates) {
      try {
        blockedDates = JSON.parse(req.body.blockedDates);

        if (
          !Array.isArray(blockedDates) ||
          !blockedDates.every((date) =>
            /^\d{4}-\d{2}-\d{2}$/.test(date)
          )
        ) {
          return res.status(400).json({
            success: false,
            message: "Invalid blocked dates",
          });
        }
      } catch (error) {
        return res.status(400).json({
          success: false,
          message: "Invalid blocked dates",
        });
      }
    }

    const images = req.files
      ? req.files.map((file) => file.path)
      : [];

    const newItem = await Item.create({
      title,
      description,
      pricePerDay,
      location,
      latitude:
        latitude !== "" && latitude !== undefined
          ? Number(latitude)
          : null,
      longitude:
        longitude !== "" && longitude !== undefined
          ? Number(longitude)
          : null,
      category,
      images,
      blockedDates,
      lender: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Item created successfully",
      item: newItem,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getAllItems,
  getMyItems,
  createItem,
};
