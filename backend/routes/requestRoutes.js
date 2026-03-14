const express = require("express");
const {
  createRequest,
  getRequests,
  approveRequest,
  deployRequest,
  rejectRequest
} = require("../controllers/requestController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", protect, getRequests);
router.post("/", protect, authorize("user"), createRequest);
router.patch("/:id/approve", protect, authorize("admin", "district_officer"), approveRequest);
router.patch("/:id/deploy", protect, authorize("mmu_staff"), deployRequest);
router.patch("/:id/reject", protect, authorize("admin", "district_officer"), rejectRequest);

module.exports = router;
