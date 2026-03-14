const mongoose = require("mongoose");
const Unit = require("../models/Unit");

const getUnits = async (req, res, next) => {
  try {
    const query = req.user.role === "admin" ? {} : { district: req.user.district };
    const units = await Unit.find(query).sort({ updatedAt: -1 });
    res.json(units);
  } catch (error) {
    next(error);
  }
};

const createUnit = async (req, res, next) => {
  try {
    const payload = {
      ...req.body,
      district: req.body.district || req.user.district,
      lastSync: new Date()
    };
    const unit = await Unit.create(payload);
    res.status(201).json(unit);
  } catch (error) {
    next(error);
  }
};

const updateLocation = async (req, res, next) => {
  try {
    const { unitId, latitude, longitude, timestamp } = req.body;
    const unit = await Unit.findOneAndUpdate(
      { unitId },
      {
        currentLocation: {
          latitude,
          longitude,
          timestamp: timestamp || new Date()
        },
        lastSync: new Date()
      },
      { new: true }
    );

    if (!unit) {
      return res.status(404).json({ message: "Unit not found" });
    }

    res.json(unit);
  } catch (error) {
    next(error);
  }
};

const deployUnit = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { doctorName, driverName, members, latitude, longitude } = req.body;

    // We allow finding by _id or unitId
    const query = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { unitId: id };

    const updateData = {
      status: "active",
      lastSync: new Date()
    };

    if (doctorName) updateData.doctorName = doctorName;
    if (driverName) updateData.driverName = driverName;
    if (members) updateData.members = members;
    
    if (latitude && longitude) {
      updateData.currentLocation = {
        latitude: Number(latitude),
        longitude: Number(longitude),
        timestamp: new Date()
      };
    }

    const unit = await Unit.findOneAndUpdate(query, updateData, { new: true });

    if (!unit) {
      return res.status(404).json({ message: "Unit not found" });
    }

    res.json(unit);
  } catch (error) {
    next(error);
  }
};

const updateUnit = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    const query = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { unitId: id };
    const unit = await Unit.findOneAndUpdate(query, updateData, { new: true });

    if (!unit) {
      return res.status(404).json({ message: "Unit not found" });
    }

    res.json(unit);
  } catch (error) {
    next(error);
  }
};

module.exports = { getUnits, createUnit, updateLocation, deployUnit, updateUnit };
