const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
    role: {
      type: String,
      enum: ["admin", "district_officer", "mmu_staff", "user"],
      default: "user"
    },
    district: { type: String, required: true },
    languagePreference: {
      type: String,
      enum: ["en", "hi", "te", "ta", "bn", "mr"],
      default: "en"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
