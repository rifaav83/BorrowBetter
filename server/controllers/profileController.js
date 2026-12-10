
const User = require("../models/User");

// Get logged-in user's profile
const getMyProfile = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      message: "Profile fetched successfully",
      user: {
        _id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        roles: req.user.roles,
        activeRole: req.user.activeRole,
        status: req.user.status,
        pickupLocation: req.user.pickupLocation || "",
        pickupLatitude: req.user.pickupLatitude ?? null,
        pickupLongitude: req.user.pickupLongitude ?? null,
      },
    });
  } catch (error) {
    console.error("Get profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch profile",
    });
  }
};

// Update logged-in user's name and email
const updateMyProfile = async (req, res) => {
  try {
    const { name, email } = req.body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof email !== "string" ||
      !email.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Name and email are required",
      });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2) {
      return res.status(400).json({
        success: false,
        message: "Name must contain at least 2 characters",
      });
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address",
      });
    }

    const existingUser = await User.findOne({
      email: cleanEmail,
      _id: { $ne: req.user._id },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "This email address is already being used",
      });
    }

    req.user.name = cleanName;
    req.user.email = cleanEmail;

    await req.user.save();

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: {
        _id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        roles: req.user.roles,
        activeRole: req.user.activeRole,
        status: req.user.status,
      },
    });
  } catch (error) {
    console.error("Update profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update profile",
    });
  }
};

// Switch between Borrower and Lender roles
const switchMyRole = async (req, res) => {
  try {
    const { role } = req.body;

    // Admin accounts must always remain Admin
    if (req.user.roles.includes("admin")) {
      return res.status(403).json({
        success: false,
        message: "Admin accounts cannot switch roles",
      });
    }

    if (!["borrower", "lender"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid role",
      });
    }

    // Add the selected role if the account does not have it yet.
    // Never remove the user's existing role.
    if (!req.user.roles.includes(role)) {
      req.user.roles.push(role);
    }

    // Save the selected dashboard in MongoDB
    req.user.activeRole = role;

    await req.user.save();

    return res.status(200).json({
      success: true,
      message: `Switched to ${role} successfully`,
      user: {
        _id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        roles: req.user.roles,
        activeRole: req.user.activeRole,
        status: req.user.status,
      },
    });
  } catch (error) {
    console.error("Switch role error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to switch role",
    });
  }
};

// Save or update borrower's default location
const updateMyLocation = async (req, res) => {
  try {
    if (!req.user.roles.includes("borrower")) {
      return res.status(403).json({
        success: false,
        message: "Only borrowers can add a location",
      });
    }

    const {
      pickupLocation,
      pickupLatitude,
      pickupLongitude,
    } = req.body;

    if (
      typeof pickupLocation !== "string" ||
      !pickupLocation.trim() ||
      typeof pickupLatitude !== "number" ||
      !Number.isFinite(pickupLatitude) ||
      pickupLatitude < -90 ||
      pickupLatitude > 90 ||
      typeof pickupLongitude !== "number" ||
      !Number.isFinite(pickupLongitude) ||
      pickupLongitude < -180 ||
      pickupLongitude > 180
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid location and coordinates",
      });
    }

    req.user.pickupLocation = pickupLocation.trim();
    req.user.pickupLatitude = pickupLatitude;
    req.user.pickupLongitude = pickupLongitude;

    await req.user.save();

    return res.status(200).json({
      success: true,
      message: "Location saved successfully",
      user: {
        pickupLocation: req.user.pickupLocation,
        pickupLatitude: req.user.pickupLatitude,
        pickupLongitude: req.user.pickupLongitude,
      },
    });
  } catch (error) {
    console.error("Update location error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to save location",
    });
  }
};

module.exports = {
  getMyProfile,
  updateMyProfile,
  switchMyRole,
  updateMyLocation,
};
