// backend/server.js

const express = require("express");
const connectDB = require("./config/db");
const path = require("path");
const cors = require('cors');
require("dotenv").config();

const app = express();

// Connect Database
connectDB();

// Init Middleware
app.use(express.json({ extended: false }));

// CORS: allow requests from frontend (handles preflight OPTIONS)
// Use CORS and allow preflight; limit origin to frontend for security
app.use(cors({
  origin: 'http://localhost:3000',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// Define Routes — THESE MUST BE EXACTLY MATCH FILE NAMES
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/assignments", require("./routes/assignmentRoutes"));
// Admin routes (teacher management)
app.use("/api/admin", require("./routes/adminRoutes"));
// Student submission and user routes
app.use("/api/submissions", require("./routes/submissionRoutes"));
app.use("/api/users", require("./routes/usersRoutes"));

// Serve uploaded files
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server started on port ${PORT}`));