const express = require("express");
const { getInventory, getInventoryByUnit, addInventory, updateInventory } = require("../controllers/inventoryController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", protect, getInventory);
router.get("/unit/:unitId", protect, getInventoryByUnit);
router.post("/", protect, addInventory);
router.put("/:id", protect, updateInventory);

module.exports = router;
