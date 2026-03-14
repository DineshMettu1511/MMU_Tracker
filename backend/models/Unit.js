const mongoose = require("mongoose");

const locationSchema = new mongoose.Schema(
  {
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    timestamp: { type: Date, default: Date.now }
  },
  { _id: false }
);

const unitSchema = new mongoose.Schema(
  {
    unitId: { type: String, required: true, unique: true },
    vehicleNumber: { type: String, required: true },
    driverName: { type: String, required: true },
    doctorName: { type: String, required: true },
    members: [{ type: String }],
    district: { type: String, required: true },
    status: { type: String, enum: ["active", "inactive"], default: "inactive" },
    currentLocation: locationSchema,
    lastSync: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Unit", unitSchema);
