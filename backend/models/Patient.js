const mongoose = require("mongoose");

const patientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    age: { type: Number, required: true },
    gender: { type: String, enum: ["male", "female", "other"], required: true },
    mobile: { type: String },
    village: { type: String, required: true },
    diagnosis: { type: String },
    treatment: { type: String },
    visitId: { type: mongoose.Schema.Types.ObjectId, ref: "Visit" },
    doctorName: { type: String }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Patient", patientSchema);
