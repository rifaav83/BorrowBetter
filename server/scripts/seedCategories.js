
const mongoose = require("mongoose");
require("dotenv").config();

const Category = require("../models/Category");

const categories = [
  {
    name: "Electronics",
    description: "Cameras, projectors, laptops and other electronic devices",
  },
  {
    name: "Books",
    description: "Novels, textbooks and other reading materials",
  },
  {
    name: "Tools",
    description: "Drills, repair tools and other equipment",
  },
  {
    name: "Sports and Camping",
    description: "Sports equipment, tents and camping gear",
  },
  {
    name: "Musical Instruments",
    description: "Guitars, keyboards and other musical instruments",
  },
  {
    name: "Home Appliances",
    description: "Mixers, kitchen appliances and home equipment",
  },
  {
    name: "Other",
    description: "Other items available for rent",
  },
];

const seedCategories = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    console.log("MongoDB connected successfully!");

    for (const categoryData of categories) {
      await Category.updateOne(
        { name: categoryData.name },
        { $setOnInsert: categoryData },
        { upsert: true }
      );
    }

    console.log("Categories seeded successfully!");
  } catch (error) {
    console.error("Error seeding categories:", error);
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB connection closed.");
  }
};

seedCategories();
