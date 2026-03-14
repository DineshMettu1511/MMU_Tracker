const mongoose = require("mongoose");

const inventorySchema = new mongoose.Schema(
  {
    unitId: { type: String, required: true },
    medicineName: { type: String, required: true },
    quantity: { type: Number, required: true, min: 0 },
    expiryDate: { type: Date, required: true },
    lastUpdated: { type: Date, default: Date.now },
    syncStatus: { type: String, enum: ["pending", "synced"], default: "synced" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Inventory", inventorySchema);
