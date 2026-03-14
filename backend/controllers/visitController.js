const Visit = require("../models/Visit");

const createVisit = async (req, res, next) => {
  try {
    const payload = {
      ...req.body,
      district: req.body.district || req.user.district,
      syncStatus: req.body.syncStatus || "synced"
    };
    const visit = await Visit.create(payload);
    res.status(201).json(visit);
  } catch (error) {
    next(error);
  }
};

const getVisits = async (req, res, next) => {
  try {
    const query = req.user.role === "admin" ? {} : { district: req.user.district };
    const visits = await Visit.find(query).sort({ date: -1 });
    res.json(visits);
  } catch (error) {
    next(error);
  }
};

module.exports = { createVisit, getVisits };
