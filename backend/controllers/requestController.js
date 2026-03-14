const Request = require("../models/Request");
const Unit = require("../models/Unit");

// User creates a new MMU request
const createRequest = async (req, res, next) => {
  try {
    const { village, district, reason, urgency } = req.body;
    const request = await Request.create({
      requesterUserId: req.user._id,
      requesterName: req.user.name,
      village,
      district: district || req.user.district,
      reason,
      urgency: urgency || "medium"
    });
    res.status(201).json(request);
  } catch (error) {
    next(error);
  }
};

// Get requests – filtered by role
const getRequests = async (req, res, next) => {
  try {
    let query = {};

    if (req.user.role === "user") {
      // Users see only their own requests
      query = { requesterUserId: req.user._id };
    } else if (req.user.role === "mmu_staff") {
      // Staff see requests assigned to units in their district
      const units = await Unit.find({ district: req.user.district });
      const unitIds = units.map((u) => u.unitId);
      query = { assignedUnitId: { $in: unitIds }, status: { $in: ["approved", "deployed"] } };
    }
    // Admin sees all

    const requests = await Request.find(query).sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    next(error);
  }
};

// Admin approves a request and assigns a unit
const approveRequest = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { assignedUnitId, adminNotes } = req.body;

    if (!assignedUnitId) {
      return res.status(400).json({ message: "Must assign a unit when approving" });
    }

    const request = await Request.findByIdAndUpdate(
      id,
      {
        status: "approved",
        assignedUnitId,
        assignedAt: new Date(),
        adminNotes: adminNotes || ""
      },
      { new: true }
    );

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    res.json(request);
  } catch (error) {
    next(error);
  }
};

// Staff deploys for a request – marks deployed + pins location
const deployRequest = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { latitude, longitude } = req.body;

    const updateData = {
      status: "deployed",
      deployedAt: new Date()
    };

    if (latitude && longitude) {
      updateData.location = { latitude: Number(latitude), longitude: Number(longitude) };
    }

    const request = await Request.findByIdAndUpdate(id, updateData, { new: true });

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    // Also update the assigned unit's location and status
    if (request.assignedUnitId && latitude && longitude) {
      await Unit.findOneAndUpdate(
        { unitId: request.assignedUnitId },
        {
          status: "active",
          currentLocation: {
            latitude: Number(latitude),
            longitude: Number(longitude),
            timestamp: new Date()
          },
          lastSync: new Date()
        }
      );
    }

    res.json(request);
  } catch (error) {
    next(error);
  }
};

// Admin rejects a request
const rejectRequest = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { adminNotes } = req.body;

    const request = await Request.findByIdAndUpdate(
      id,
      { status: "rejected", adminNotes: adminNotes || "" },
      { new: true }
    );

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    res.json(request);
  } catch (error) {
    next(error);
  }
};

module.exports = { createRequest, getRequests, approveRequest, deployRequest, rejectRequest };
