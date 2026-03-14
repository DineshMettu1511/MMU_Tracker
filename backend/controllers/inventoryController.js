const Inventory = require("../models/Inventory");

const getInventory = async (_req, res, next) => {
  try {
    const inventory = await Inventory.find().sort({ updatedAt: -1 }).limit(300);
    res.json(inventory);
  } catch (error) {
    next(error);
  }
};

const getInventoryByUnit = async (req, res, next) => {
  try {
    const inventory = await Inventory.find({ unitId: req.params.unitId }).sort({ updatedAt: -1 });
    res.json(inventory);
  } catch (error) {
    next(error);
  }
};

const addInventory = async (req, res, next) => {
  try {
    const { unitId, medicineName, quantity, expiryDate } = req.body;
    const addQty = Number(quantity);

    // Upsert: if same unitId + medicineName exists, add quantity to existing
    const existing = await Inventory.findOne({ unitId, medicineName });

    if (existing) {
      existing.quantity += addQty;
      existing.expiryDate = expiryDate || existing.expiryDate;
      existing.lastUpdated = new Date();
      existing.syncStatus = req.body.syncStatus || "synced";
      await existing.save();
      return res.status(200).json(existing);
    }

    const item = await Inventory.create({
      unitId,
      medicineName,
      quantity: addQty,
      expiryDate,
      syncStatus: req.body.syncStatus || "synced",
      lastUpdated: new Date()
    });
    res.status(201).json(item);
  } catch (error) {
    next(error);
  }
};

const updateInventory = async (req, res, next) => {
  try {
    const item = await Inventory.findByIdAndUpdate(
      req.params.id,
      { ...req.body, lastUpdated: new Date() },
      { new: true }
    );

    if (!item) {
      return res.status(404).json({ message: "Inventory item not found" });
    }

    res.json(item);
  } catch (error) {
    next(error);
  }
};

module.exports = { getInventory, getInventoryByUnit, addInventory, updateInventory };
