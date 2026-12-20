require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const InventoryItem = require("./models/InventoryItem");
const Pizza = require("./models/Pizza");

const seedData = async () => {
  try {
    await connectDB();

    await InventoryItem.deleteMany({});
    await Pizza.deleteMany({});

    const inventoryItems = await InventoryItem.insertMany([
      // 5 Pizza Bases
      { name: "Classic Hand-Tossed", category: "base", price: 120, quantity: 40, threshold: 20 },
      { name: "Thin Crust", category: "base", price: 130, quantity: 35, threshold: 20 },
      { name: "Cheese Burst", category: "base", price: 180, quantity: 25, threshold: 20 },
      { name: "Wheat Thin Crust", category: "base", price: 140, quantity: 30, threshold: 20 },
      { name: "Pan Base", category: "base", price: 135, quantity: 30, threshold: 20 },

      // 5 Sauces
      { name: "Classic Marinara", category: "sauce", price: 40, quantity: 50, threshold: 20 },
      { name: "Spicy Arrabbiata", category: "sauce", price: 50, quantity: 40, threshold: 20 },
      { name: "Barbecue", category: "sauce", price: 55, quantity: 35, threshold: 20 },
      { name: "Pesto", category: "sauce", price: 60, quantity: 30, threshold: 20 },
      { name: "Creamy Garlic", category: "sauce", price: 50, quantity: 35, threshold: 20 },

      // Cheeses
      { name: "Mozzarella", category: "cheese", price: 70, quantity: 50, threshold: 20 },
      { name: "Cheddar", category: "cheese", price: 80, quantity: 35, threshold: 20 },
      { name: "Parmesan", category: "cheese", price: 90, quantity: 25, threshold: 20 },

      // Vegetables
      { name: "Onion", category: "vegetable", price: 25, quantity: 60, threshold: 20 },
      { name: "Capsicum", category: "vegetable", price: 30, quantity: 55, threshold: 20 },
      { name: "Black Olives", category: "vegetable", price: 45, quantity: 40, threshold: 20 },
      { name: "Sweet Corn", category: "vegetable", price: 30, quantity: 50, threshold: 20 },
      { name: "Jalapeno", category: "vegetable", price: 40, quantity: 40, threshold: 20 },
      { name: "Mushroom", category: "vegetable", price: 45, quantity: 35, threshold: 20 },
    ]);

    const base = inventoryItems.find((i) => i.category === "base");
    const sauce = inventoryItems.find((i) => i.category === "sauce");
    const cheese = inventoryItems.find((i) => i.category === "cheese");
    const veggies = inventoryItems.filter((i) => i.category === "vegetable").slice(0, 2);

    await Pizza.insertMany([
      {
        name: "Margherita Classic",
        description: "Classic marinara sauce with rich mozzarella cheese.",
        price: 249,
        defaultIngredients: {
          base: base._id,
          sauce: sauce._id,
          cheese: cheese._id,
          vegetables: [],
        },
      },
      {
        name: "Farmhouse Veggie",
        description: "Loaded with fresh onion, capsicum, mozzarella, and herbs.",
        price: 329,
        defaultIngredients: {
          base: base._id,
          sauce: sauce._id,
          cheese: cheese._id,
          vegetables: veggies.map((v) => v._id),
        },
      },
    ]);

    console.log("Database seeded successfully");
    process.exit(0);
  } catch (error) {
    console.error("Seed error:", error.message);
    process.exit(1);
  }
};

seedData();