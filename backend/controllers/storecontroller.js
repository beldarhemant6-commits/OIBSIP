const Pizza = require("../models/Pizza");
const InventoryItem = require("../models/InventoryItem");

// user ko pizzas aur custom builder ke options bhejega
async function getMenu(req, res) {
  try {
    const pizzas = await Pizza.find({ isAvailable: true });
    const items = await InventoryItem.find();

    const bases = items.filter((i) => i.category === "base");
    const sauces = items.filter((i) => i.category === "sauce");
    const cheeses = items.filter((i) => i.category === "cheese");
    const vegetables = items.filter((i) => i.category === "vegetable");

    res.json({
      pizzas,
      options: { bases, sauces, cheeses, vegetables },
    });
  } catch (err) {
    res.status(500).json({ msg: "Menu load karne mein dikkat aayi", error: err.message });
  }
}

// home pe inventory items show karne ke liye
async function getInventoryItems(req, res) {
  try {
    const items = await InventoryItem.find().sort({ name: 1 });
    res.json({ items });
  } catch (err) {
    res.status(500).json({ message: "Inventory load karne mein error aaya", error: err.message });
  }
}

// admin ke liye pura inventory stock dikhayega
async function getInventory(req, res) {
  try {
    const items = await InventoryItem.find().sort({ category: 1, name: 1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ msg: "Inventory load nahi ho paayi", error: err.message });
  }
}

// admin naya inventory item photo ke saath add karega
async function addInventoryItem(req, res) {
  try {
    const { name, category, quantity, threshold, price } = req.body;
    const cleanName = (name || "").trim();
    if (!cleanName) {
      return res.status(400).json({ message: "Item name required hai" });
    }

    const imagePath = req.file ? `/uploads/${req.file.filename}` : "";

    const item = await InventoryItem.create({
      name: cleanName,
      category: category || "base",
      quantity: quantity !== undefined && quantity !== "" ? Math.max(0, Number(quantity)) : 0,
      threshold: threshold !== undefined && threshold !== "" ? Math.max(0, Number(threshold)) : 5,
      price: price !== undefined && price !== "" ? Number(price) : 149,
      image: imagePath,
    });

    res.status(201).json({ message: "Inventory item add ho gaya", item });
  } catch (err) {
    res.status(500).json({ message: "Inventory item add karne mein error aaya", error: err.message });
  }
}

// admin kisi item ka stock, threshold ya price update karega
async function updateInventory(req, res) {
  try {
    const item = await InventoryItem.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ msg: "Item nahi mila" });
    }

    const { quantity, threshold, price } = req.body;
    if (quantity !== undefined) item.quantity = Number(quantity);
    if (threshold !== undefined) item.threshold = Number(threshold);
    if (price !== undefined) item.price = Number(price);
    if (req.file) item.image = `/uploads/${req.file.filename}`;

    await item.save();
    res.json({ msg: "Stock update ho gaya", item });
  } catch (err) {
    res.status(500).json({ msg: "Stock update karne mein error aaya", error: err.message });
  }
}

// admin naya pizza photo ke saath add karega
async function createMenuPizza(req, res) {
  try {
    const { name, description, price, isAvailable, initialStock, threshold } = req.body;
    const cleanName = (name || "").trim();
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : "";

    const pizza = await Pizza.create({
      name: cleanName,
      description,
      price: Number(price),
      image: imageUrl,
      isAvailable: isAvailable !== undefined ? isAvailable : true,
    });

    const stockQty =
      initialStock !== undefined && initialStock !== ""
        ? Math.max(0, Number(initialStock))
        : 10;
    const stockThreshold =
      threshold !== undefined && threshold !== ""
        ? Math.max(0, Number(threshold))
        : 5;

    const escapedName = cleanName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const inventoryItem = await InventoryItem.findOneAndUpdate(
      { name: { $regex: new RegExp(`^${escapedName}$`, "i") } },
      {
        $setOnInsert: {
          name: cleanName,
          quantity: stockQty,
          threshold: stockThreshold,
          image: imageUrl,
        },
      },
      { upsert: true, new: true }
    );

    res.status(201).json({
      msg: "Pizza aur inventory stock add ho gaya",
      pizza,
      inventoryItem,
    });
  } catch (err) {
    res.status(500).json({ msg: "Pizza add karne mein error aaya", error: err.message });
  }
}

// DELETE /api/store/menu/:id
const deleteMenuPizza = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedPizza = await Pizza.findByIdAndDelete(id);
    if (!deletedPizza) {
      return res.status(404).json({ message: "Pizza not found" });
    }

    return res.status(200).json({
      message: "Pizza deleted successfully",
      deletedId: id,
    });
  } catch (error) {
    console.error("Error deleting pizza:", error);
    return res.status(500).json({ message: "Server error while deleting pizza" });
  }
};

module.exports = {
  getMenu,
  getInventoryItems,
  getInventory,
  addInventoryItem,
  updateInventory,
  createMenuPizza,
  deleteMenuPizza,
};