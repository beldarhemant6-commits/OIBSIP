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
      { name: "Classic Hand-Tossed Pizza", category: "base", price: 329, quantity: 40, threshold: 20 },
      { name: "Thin Crust Pizza", category: "base", price: 359, quantity: 35, threshold: 20 },
      { name: "Cheese Burst Pizza", category: "base", price: 289, quantity: 25, threshold: 20 },
      { name: "Wheat Thin Crust Pizza", category: "base", price: 249, quantity: 30, threshold: 20 },
      { name: "Pan Base Pizza", category: "base", price: 259, quantity: 30, threshold: 20 },

      // 5 Sauces
      { name: "Classic Marinara Pizza", category: "sauce", price: 369, quantity: 50, threshold: 20 },
      { name: "Spicy Arrabbiata Pizza", category: "sauce", price: 359, quantity: 40, threshold: 20 },
      { name: "Barbecue Pizza", category: "sauce", price: 379, quantity: 35, threshold: 20 },
      { name: "Pesto Pizza", category: "sauce", price: 269, quantity: 30, threshold: 20 },
      { name: "Creamy Garlic Pizza", category: "sauce", price: 249, quantity: 35, threshold: 20 },

      // Cheeses
      { name: "Mozzarella Pizza", category: "cheese", price: 329, quantity: 50, threshold: 20 },
      { name: "Cheddar Pizza", category: "cheese", price: 289, quantity: 35, threshold: 20 },
      { name: "Parmesan", category: "cheese", price: 429, quantity: 25, threshold: 20 },

      // Vegetables
      { name: "Onion Pizza", category: "vegetable", price: 239, quantity: 60, threshold: 20 },
      { name: "Capsicum Pizza", category: "vegetable", price: 399, quantity: 55, threshold: 20 },
      { name: "Black Olives Pizza", category: "vegetable", price: 409, quantity: 40, threshold: 20 },
      { name: "Sweet Corn Pizza", category: "vegetable", price: 369, quantity: 50, threshold: 20 },
      { name: "Jalapeno Pizza", category: "vegetable", price: 419, quantity: 40, threshold: 20 },
      { name: "Mushroom Pizza", category: "vegetable", price: 439, quantity: 35, threshold: 20 },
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