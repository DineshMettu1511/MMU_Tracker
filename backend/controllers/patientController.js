const Patient = require("../models/Patient");

const createPatient = async (req, res, next) => {
  try {
    const patient = await Patient.create(req.body);
    res.status(201).json(patient);
  } catch (error) {
    next(error);
  }
};

const getPatients = async (_req, res, next) => {
  try {
    const patients = await Patient.find().sort({ createdAt: -1 }).limit(200);
    res.json(patients);
  } catch (error) {
    next(error);
  }
};

module.exports = { createPatient, getPatients };
