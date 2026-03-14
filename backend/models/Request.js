const mongoose = require("mongoose");

const requestSchema = new mongoose.Schema(
  {
    requesterUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    requesterName: { type: String, required: true },
    village: { type: String, required: true },
    district: { type: String, required: true },
    reason: { type: String, required: true },
    urgency: { type: String, enum: ["low", "medium", "high", "critical"], default: "medium" },
    status: {
      type: String,
      enum: ["pending", "approved", "deployed", "rejected"],
      default: "pending"
    },
    assignedUnitId: { type: String, default: null },
    assignedAt: { type: Date, default: null },
    deployedAt: { type: Date, default: null },
    location: {
      latitude: { type: Number },
      longitude: { type: Number }
    },
    adminNotes: { type: String, default: "" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Request", requestSchema);
