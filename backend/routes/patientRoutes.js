const express = require("express");
const { createPatient, getPatients } = require("../controllers/patientController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", protect, createPatient);
router.get("/", protect, getPatients);

module.exports = router;
