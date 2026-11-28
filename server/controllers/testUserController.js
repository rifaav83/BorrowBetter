const User = require("../models/User");

const createTestUser = async (req, res) => {
  try {
    const user = await User.create({
      name: "Test Lender",
      email: "testlender@example.com",
      password: null,
      roles: ["lender"],
    });

    res.status(201).json({
      success: true,
      message: "Test lender created successfully",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        roles: user.roles,
      },
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = { createTestUser };