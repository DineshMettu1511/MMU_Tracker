const mongoose = require("mongoose");

const visitSchema = new mongoose.Schema(
  {
    unitId: { type: String, required: true },
    villageName: { type: String, required: true },
    district: { type: String, required: true },
    date: { type: Date, default: Date.now },
    servicesProvided: [{ type: String }],
    patientsTreated: { type: Number, default: 0 },
    gpsLocation: {
      latitude: Number,
      longitude: Number,
      timestamp: { type: Date, default: Date.now }
    },
    syncStatus: { type: String, enum: ["pending", "synced"], default: "synced" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Visit", visitSchema);
