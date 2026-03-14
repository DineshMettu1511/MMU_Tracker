const express = require("express");
const { createVisit, getVisits } = require("../controllers/visitController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", protect, createVisit);
router.get("/", protect, getVisits);

module.exports = router;
