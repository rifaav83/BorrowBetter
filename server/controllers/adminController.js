
const User = require("../models/User");
const Item = require("../models/Item");
const Booking = require("../models/Booking");

// Get Admin Dashboard Statistics
const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();

    const totalBorrowers = await User.countDocuments({
      roles: "borrower",
    });

    const totalLenders = await User.countDocuments({
      roles: "lender",
    });

    const totalItems = await Item.countDocuments();
    const totalBookings = await Booking.countDocuments();

    const paymentSummary = await Booking.aggregate([
      { $match: { paymentStatus: "paid" } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$totalAmount" },
        },
      },
    ]);

    const totalRevenue = paymentSummary[0]?.totalRevenue || 0;

    return res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalBorrowers,
        totalLenders,
        totalItems,
        totalBookings,
        totalRevenue,
        platformRevenue: totalRevenue * 0.05,
        lenderEarnings: totalRevenue * 0.95,
      },
    });
  } catch (error) {
    console.error("Admin dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard statistics",
    });
  }
};

// Get All Users (excluding Admin accounts)
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({
      roles: { $nin: ["admin"] },
    })
      .select("name email roles status createdAt")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      users,
    });
  } catch (error) {
    console.error("Get all users error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch users",
    });
  }
};

// Block User
const blockUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.roles.includes("admin")) {
      return res.status(403).json({
        success: false,
        message: "Admin accounts cannot be blocked",
      });
    }

    user.status = "blocked";
    await user.save();

    return res.status(200).json({
      success: true,
      message: "User blocked successfully",
      user,
    });
  } catch (error) {
    console.error("Block user error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to block user",
    });
  }
};

// Unblock User
const unblockUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.roles.includes("admin")) {
      return res.status(403).json({
        success: false,
        message: "Admin accounts cannot be changed here",
      });
    }

    user.status = "active";
    await user.save();

    return res.status(200).json({
      success: true,
      message: "User unblocked successfully",
      user,
    });
  } catch (error) {
    console.error("Unblock user error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to unblock user",
    });
  }
};

// Get All Items for Admin
const getAllItems = async (req, res) => {
  try {
    const items = await Item.find()
      .populate("lender", "name email")
      .populate("category", "name")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      items,
    });
  } catch (error) {
    console.error("Get all items error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch items",
    });
  }
};

// Approve Item
const approveItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    const item = await Item.findById(itemId);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Item not found",
      });
    }

    if (item.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending items can be approved",
      });
    }

    item.status = "approved";
    await item.save();

    return res.status(200).json({
      success: true,
      message: "Item approved successfully",
      item,
    });
  } catch (error) {
    console.error("Approve item error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to approve item",
    });
  }
};

// Reject Item
const rejectItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    const item = await Item.findById(itemId);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Item not found",
      });
    }

    if (item.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending items can be rejected",
      });
    }

    item.status = "rejected";
    await item.save();

    return res.status(200).json({
      success: true,
      message: "Item rejected successfully",
      item,
    });
  } catch (error) {
    console.error("Reject item error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to reject item",
    });
  }
};

// Remove Item
const removeItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    const item = await Item.findById(itemId);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Item not found",
      });
    }

    item.status = "removed";
    item.isAvailable = false;
    await item.save();

    return res.status(200).json({
      success: true,
      message: "Item removed successfully",
      item,
    });
  } catch (error) {
    console.error("Remove item error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to remove item",
    });
  }
};

// Get All Successful Payments for Admin
const getAllPayments = async (req, res) => {
  try {
    const payments = await Booking.find({
      paymentStatus: "paid",
    })
      .populate("item", "title images")
      .populate("borrower", "name email")
      .populate("lender", "name email")
      .sort({ updatedAt: -1 });

    const totalPayments = payments.length;

    const totalRevenue = payments.reduce(
      (total, payment) => total + Number(payment.totalAmount || 0),
      0
    );

    const platformRevenue = totalRevenue * 0.05;
    const lenderEarnings = totalRevenue * 0.95;

    return res.status(200).json({
      success: true,
      summary: {
        totalPayments,
        totalRevenue,
        platformRevenue,
        lenderEarnings,
      },
      payments,
    });
  } catch (error) {
    console.error("Get all payments error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch payments",
    });
  }
};

module.exports = {
  getDashboardStats,
  getAllUsers,
  blockUser,
  unblockUser,
  getAllItems,
  approveItem,
  rejectItem,
  removeItem,
  getAllPayments,
};
