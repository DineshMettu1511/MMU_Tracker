const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const compression = require("compression");
const dotenv = require("dotenv");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const mongoSanitize = require("express-mongo-sanitize");

const connectDB = require("./config/db");

dotenv.config();
connectDB();

const app = express();

app.use(helmet());
app.use(mongoSanitize());

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: "Too many requests from this IP, please try again after 15 minutes",
});
app.use("/api/", apiLimiter);

app.use(compression());
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(morgan("tiny"));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: Date.now() });
});

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/units", require("./routes/unitRoutes"));
app.use("/api/visits", require("./routes/visitRoutes"));
app.use("/api/patients", require("./routes/patientRoutes"));
app.use("/api/inventory", require("./routes/inventoryRoutes"));
app.use("/api/requests", require("./routes/requestRoutes"));

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({
    message: err.message || "Server error"
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
