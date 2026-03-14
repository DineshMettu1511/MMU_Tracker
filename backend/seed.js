const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const Unit = require("./models/Unit");
const Inventory = require("./models/Inventory");
const Patient = require("./models/Patient");
const Visit = require("./models/Visit");
const Request = require("./models/Request");
require("dotenv").config();

mongoose.connect(process.env.MONGO_URI, { autoIndex: true })
  .then(async () => {
    console.log("Connected to MongoDB for seeding...\n");

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Unit.deleteMany({}),
      Inventory.deleteMany({}),
      Patient.deleteMany({}),
      Visit.deleteMany({}),
      Request.deleteMany({})
    ]);
    console.log("✓ Cleared all collections");

    // ── Users ──
    const hashedPw = await bcrypt.hash("password123", 10);
    const users = await User.insertMany([
      { name: "Admin User", email: "admin@mmu.in", password: hashedPw, role: "admin", district: "HQ" },
      { name: "Dr. Priya Sharma", email: "staff1@mmu.in", password: hashedPw, role: "mmu_staff", district: "District 1" },
      { name: "Dr. Ravi Kumar", email: "staff2@mmu.in", password: hashedPw, role: "mmu_staff", district: "District 2" },
      { name: "Ramesh Patel", email: "user@mmu.in", password: hashedPw, role: "user", district: "District 1" },
      { name: "Sunita Devi", email: "user2@mmu.in", password: hashedPw, role: "user", district: "District 2" }
    ]);
    console.log("✓ Seeded 5 users");

    // ── Units ──
    const units = await Unit.insertMany([
      {
        unitId: "MMU-001", vehicleNumber: "AP-12-AB-1234", driverName: "Suresh Yadav",
        doctorName: "Dr. Priya Sharma", members: ["Nurse Anu", "Lab Tech Vijay"],
        district: "District 1", status: "inactive"
      },
      {
        unitId: "MMU-002", vehicleNumber: "AP-14-CD-5678", driverName: "Manoj Singh",
        doctorName: "Dr. Ravi Kumar", members: ["Nurse Meena", "Pharmacist Roy"],
        district: "District 2", status: "inactive"
      },
      {
        unitId: "MMU-003", vehicleNumber: "TS-09-EF-9012", driverName: "Anil Reddy",
        doctorName: "Dr. Kavitha Rao", members: ["Nurse Lakshmi", "Lab Tech Sai"],
        district: "District 1", status: "active",
        currentLocation: { latitude: 17.3850, longitude: 78.4867, timestamp: new Date() }
      },
      {
        unitId: "MMU-004", vehicleNumber: "KA-05-GH-3456", driverName: "Rajesh Nair",
        doctorName: "Dr. Amit Joshi", members: ["Nurse Deepa"],
        district: "District 2", status: "inactive"
      },
      {
        unitId: "MMU-005", vehicleNumber: "TN-07-IJ-7890", driverName: "Karthik M",
        doctorName: "Dr. Sudha Menon", members: ["Nurse Priya", "Lab Tech Ganesh", "Pharmacist Ravi"],
        district: "District 1", status: "active",
        currentLocation: { latitude: 13.0827, longitude: 80.2707, timestamp: new Date() }
      }
    ]);
    console.log("✓ Seeded 5 MMU units");

    // ── Inventory ──
    await Inventory.insertMany([
      // MMU-001
      { unitId: "MMU-001", medicineName: "Paracetamol 500mg", quantity: 500, expiryDate: new Date("2027-06-15") },
      { unitId: "MMU-001", medicineName: "Amoxicillin 250mg", quantity: 200, expiryDate: new Date("2027-03-20") },
      { unitId: "MMU-001", medicineName: "ORS Packets", quantity: 300, expiryDate: new Date("2028-01-10") },
      { unitId: "MMU-001", medicineName: "Metformin 500mg", quantity: 150, expiryDate: new Date("2027-09-25") },
      { unitId: "MMU-001", medicineName: "Bandages (Roll)", quantity: 80, expiryDate: new Date("2029-12-31") },
      // MMU-002
      { unitId: "MMU-002", medicineName: "Paracetamol 500mg", quantity: 350, expiryDate: new Date("2027-08-10") },
      { unitId: "MMU-002", medicineName: "Cetirizine 10mg", quantity: 100, expiryDate: new Date("2027-05-15") },
      { unitId: "MMU-002", medicineName: "Ibuprofen 400mg", quantity: 250, expiryDate: new Date("2027-11-20") },
      { unitId: "MMU-002", medicineName: "Antiseptic Solution", quantity: 40, expiryDate: new Date("2028-06-30") },
      // MMU-003
      { unitId: "MMU-003", medicineName: "Paracetamol 500mg", quantity: 180, expiryDate: new Date("2027-04-15") },
      { unitId: "MMU-003", medicineName: "Omeprazole 20mg", quantity: 120, expiryDate: new Date("2027-07-18") },
      { unitId: "MMU-003", medicineName: "Amoxicillin 250mg", quantity: 90, expiryDate: new Date("2027-02-28") },
      { unitId: "MMU-003", medicineName: "Vitamin B Complex", quantity: 400, expiryDate: new Date("2028-03-12") },
      // MMU-004
      { unitId: "MMU-004", medicineName: "Paracetamol 500mg", quantity: 600, expiryDate: new Date("2027-12-01") },
      { unitId: "MMU-004", medicineName: "Dolo 650mg", quantity: 300, expiryDate: new Date("2027-10-15") },
      { unitId: "MMU-004", medicineName: "Cough Syrup 100ml", quantity: 45, expiryDate: new Date("2027-06-30") },
      // MMU-005
      { unitId: "MMU-005", medicineName: "Paracetamol 500mg", quantity: 420, expiryDate: new Date("2027-09-10") },
      { unitId: "MMU-005", medicineName: "Azithromycin 500mg", quantity: 75, expiryDate: new Date("2027-05-20") },
      { unitId: "MMU-005", medicineName: "Iron Tablets", quantity: 500, expiryDate: new Date("2028-08-15") },
      { unitId: "MMU-005", medicineName: "ORS Packets", quantity: 200, expiryDate: new Date("2028-02-28") },
      { unitId: "MMU-005", medicineName: "Gloves Box (100pc)", quantity: 25, expiryDate: new Date("2029-06-01") }
    ]);
    console.log("✓ Seeded 21 inventory items across 5 units");

    // ── Patients ──
    await Patient.insertMany([
      { name: "Lakshmi Bai", age: 45, gender: "female", village: "Rampur", diagnosis: "Type 2 Diabetes", treatment: "Metformin 500mg twice daily" },
      { name: "Raju Verma", age: 32, gender: "male", village: "Govindpur", diagnosis: "Acute Bronchitis", treatment: "Amoxicillin 250mg + Cough Syrup" },
      { name: "Meena Kumari", age: 28, gender: "female", village: "Siddipet", diagnosis: "Anemia", treatment: "Iron tablets + Vitamin B Complex" },
      { name: "Arjun Rao", age: 55, gender: "male", village: "Nalgonda", diagnosis: "Hypertension", treatment: "Amlodipine 5mg daily" },
      { name: "Sita Devi", age: 60, gender: "female", village: "Medak", diagnosis: "Osteoarthritis", treatment: "Ibuprofen 400mg as needed" },
      { name: "Venkat Reddy", age: 40, gender: "male", village: "Warangal", diagnosis: "Gastritis", treatment: "Omeprazole 20mg before meals" },
      { name: "Padma G", age: 35, gender: "female", village: "Karimnagar", diagnosis: "Upper Respiratory Infection", treatment: "Rest + Paracetamol" },
      { name: "Krishna Das", age: 50, gender: "male", village: "Rampur", diagnosis: "Skin Infection", treatment: "Antiseptic wash + Cetirizine" }
    ]);
    console.log("✓ Seeded 8 patient records");

    // ── Visits ──
    const daysAgo = (n) => new Date(Date.now() - n * 86400000);
    await Visit.insertMany([
      { unitId: "MMU-003", villageName: "Rampur", district: "District 1", date: daysAgo(1), patientsTreated: 42, servicesProvided: ["Consultation", "Pharmacy"] },
      { unitId: "MMU-005", villageName: "Siddipet", district: "District 1", date: daysAgo(1), patientsTreated: 35, servicesProvided: ["Consultation", "Lab Tests"] },
      { unitId: "MMU-001", villageName: "Govindpur", district: "District 1", date: daysAgo(3), patientsTreated: 28, servicesProvided: ["Consultation"] },
      { unitId: "MMU-002", villageName: "Nalgonda", district: "District 2", date: daysAgo(2), patientsTreated: 50, servicesProvided: ["Consultation", "Pharmacy", "Lab Tests"] },
      { unitId: "MMU-004", villageName: "Warangal", district: "District 2", date: daysAgo(4), patientsTreated: 22, servicesProvided: ["Consultation"] },
      { unitId: "MMU-003", villageName: "Medak", district: "District 1", date: daysAgo(5), patientsTreated: 38, servicesProvided: ["Consultation", "Pharmacy"] }
    ]);
    console.log("✓ Seeded 6 visit records");

    // ── Requests ──
    const userRamesh = users.find(u => u.email === "user@mmu.in");
    const userSunita = users.find(u => u.email === "user2@mmu.in");

    await Request.insertMany([
      {
        requesterUserId: userRamesh._id, requesterName: "Ramesh Patel",
        village: "Rampur", district: "District 1",
        reason: "Several villagers have fever and cold symptoms. Need medical checkup camp urgently.",
        urgency: "high", status: "approved", assignedUnitId: "MMU-001",
        assignedAt: daysAgo(1)
      },
      {
        requesterUserId: userSunita._id, requesterName: "Sunita Devi",
        village: "Nalgonda", district: "District 2",
        reason: "Pregnant women in the village need prenatal checkups. No hospital nearby.",
        urgency: "critical", status: "approved", assignedUnitId: "MMU-004",
        assignedAt: daysAgo(0)
      },
      {
        requesterUserId: userRamesh._id, requesterName: "Ramesh Patel",
        village: "Siddipet", district: "District 1",
        reason: "Annual health camp needed for school children vaccination.",
        urgency: "medium", status: "pending"
      },
      {
        requesterUserId: userSunita._id, requesterName: "Sunita Devi",
        village: "Karimnagar", district: "District 2",
        reason: "Water-borne diseases reported in the area. Need immediate medical support.",
        urgency: "critical", status: "pending"
      },
      {
        requesterUserId: userRamesh._id, requesterName: "Ramesh Patel",
        village: "Medak", district: "District 1",
        reason: "Completed health camp successfully.",
        urgency: "medium", status: "deployed",
        assignedUnitId: "MMU-003", assignedAt: daysAgo(5), deployedAt: daysAgo(5),
        location: { latitude: 17.3850, longitude: 78.4867 }
      }
    ]);
    console.log("✓ Seeded 5 requests (2 approved, 2 pending, 1 deployed)");

    console.log("\n══════════════════════════════════════════");
    console.log("  SEED COMPLETE! Login credentials:");
    console.log("──────────────────────────────────────────");
    console.log("  Admin:  admin@mmu.in    / password123");
    console.log("  Staff1: staff1@mmu.in   / password123");
    console.log("  Staff2: staff2@mmu.in   / password123");
    console.log("  User1:  user@mmu.in     / password123");
    console.log("  User2:  user2@mmu.in    / password123");
    console.log("══════════════════════════════════════════\n");

    process.exit(0);
  })
  .catch((err) => {
    console.error("Seeding error", err);
    process.exit(1);
  });
