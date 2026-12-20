const express = require("express");
const router = express.Router();

// Ek hi multer setup rakho (agar ../middleware/upload use karna hai toh config/multer hatao)
const upload = require("../middleware/uploads");

const {
  getMenu,
  getInventory,
  addInventoryItem,
  updateInventory,
  createMenuPizza,
  deleteMenuPizza,
  getInventoryItems,
} = require("../controllers/storecontroller");

const { auth, isAdmin } = require("../middleware/authMiddleware");

router.get("/menu", getMenu);
router.get("/inventory", auth, getInventory);
router.post("/inventory", auth, isAdmin, upload.single("image"), addInventoryItem);
router.put("/inventory/:id", auth, isAdmin, updateInventory);

router.post("/menu", auth, isAdmin, upload.single("image"), createMenuPizza);
router.delete("/menu/:id", auth, isAdmin, deleteMenuPizza);
router.get("/inventory-public", getInventoryItems);

module.exports = router;