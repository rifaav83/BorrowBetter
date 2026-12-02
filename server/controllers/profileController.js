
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
        status: req.user.status,

        pickupLocation: req.user.pickupLocation || "",
        pickupLatitude: req.user.pickupLatitude ?? null,
        pickupLongitude: req.user.pickupLongitude ?? null,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch profile",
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
    return res.status(500).json({
      success: false,
      message: "Failed to save location",
    });
  }
};

module.exports = {
  getMyProfile,
  updateMyLocation,
};
