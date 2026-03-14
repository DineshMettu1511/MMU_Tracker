const express = require("express");
const { getUnits, createUnit, updateLocation, deployUnit, updateUnit } = require("../controllers/unitController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", protect, getUnits);
router.post("/", protect, authorize("admin", "district_officer"), createUnit);
router.put("/:id", protect, authorize("admin", "district_officer"), updateUnit);
router.post("/location", protect, updateLocation);
router.patch("/:id/deploy", protect, deployUnit);

module.exports = router;
