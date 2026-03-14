const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const Unit = require("./models/Unit");
const Inventory = require("./models/Inventory");
require("dotenv").config();

mongoose.connect(process.env.MONGO_URI, { autoIndex: true })
  .then(async () => {
    console.log("Connected to MongoDB for tracking seeding");

    await User.deleteMany({});
    await Unit.deleteMany({});
    await Inventory.deleteMany({});
    
    // Seed Users
    const adminPassword = await bcrypt.hash("password123", 10);
    const staffPassword = await bcrypt.hash("password123", 10);

    const users = [
      {
        name: "Admin Developer",
        email: "admin@mmu.in",
        password: adminPassword,
        role: "admin",
        district: "HQ",
        languagePreference: "en"
      },
      {
        name: "Pune Staff",
        email: "staff1@mmu.in",
        password: staffPassword,
        role: "mmu_staff",
        district: "Pune",
        languagePreference: "en"
      }
    ];

    await User.insertMany(users);
    console.log("Users seeded");

    // Seed Units
    const units = [
      {
        unitId: "MMU-UNIT-01",
        vehicleNumber: "MH-12-AB-1234",
        driverName: "Ramesh Sharma",
        doctorName: "Dr. Anjali Desai",
        members: ["Rajesh Patil", "Pooja Varma"],
        district: "Pune",
        status: "active",
        currentLocation: { latitude: 18.5204, longitude: 73.8567, timestamp: new Date() }
      },
      {
        unitId: "MMU-UNIT-02",
        vehicleNumber: "MH-14-XY-9876",
        driverName: "Suresh Singh",
        doctorName: "Dr. Milind Joshi",
        members: ["Neha Kulkarni"],
        district: "Pune",
        status: "inactive",
        currentLocation: { latitude: 18.6204, longitude: 73.7567, timestamp: new Date() }
      },
      {
        unitId: "MMU-UNIT-03",
        vehicleNumber: "MH-09-PQ-4567",
        driverName: "Ravi Patil",
        doctorName: "Dr. Kavita Sharma",
        members: ["Sunil G.", "Amit S."],
        district: "Kolhapur",
        status: "inactive",
        currentLocation: { latitude: 16.7050, longitude: 74.2433, timestamp: new Date() }
      }
    ];

    await Unit.insertMany(units);
    console.log("Units seeded");

    // Seed Inventory
    const inventoryItems = [
      { unitId: "MMU-UNIT-01", medicineName: "Paracetamol", quantity: 450, expiryDate: new Date("2026-12-31"), syncStatus: "synced" },
      { unitId: "MMU-UNIT-01", medicineName: "Amoxicillin", quantity: 200, expiryDate: new Date("2025-10-15"), syncStatus: "synced" },
      { unitId: "MMU-UNIT-01", medicineName: "Ibuprofen", quantity: 15, expiryDate: new Date("2026-05-20"), syncStatus: "synced" },
      { unitId: "MMU-UNIT-02", medicineName: "Cetirizine", quantity: 300, expiryDate: new Date("2027-01-10"), syncStatus: "synced" },
    ];

    await Inventory.insertMany(inventoryItems);
    console.log("Inventory seeded");

    process.exit(0);
  })
  .catch((err) => {
    console.error("Seeding error", err);
    process.exit(1);
  });
