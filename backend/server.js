import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "./src/config/db.js";
import userRoutes from "./src/routes/userRoutes.js";
import examRoutes from "./src/routes/examRoutes.js";
import { initializeDefaultUsers } from "./src/controllers/indexController.js";

dotenv.config();

console.log("Starting server...");
console.log("Connecting to DB...");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/users", userRoutes);
app.use("/api/exams", examRoutes);

// Health check
app.get("/", (req, res) => {
    res.json({
        message: "Online Examination System API",
        version: "1.0.0",
        status: "Server is running"
    });
});

app.get("/health", (req, res) => {
    res.json({
        status: "OK",
        timestamp: new Date(),
        database: mongoose.connection.readyState === 1 ? "connected" : "disconnected"
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        message: "Route not found",
        requestedUrl: req.originalUrl
    });
});

// Error handler
app.use((err, req, res, next) => {
    console.error("Error:", err.stack);
    res.status(err.status || 500).json({
        message: err.message || "Internal Server Error"
    });
});

// Start server
const PORT = process.env.PORT || 3000;

// Connect to DB then start server
connectDB().then(() => {
    // Initialize default users
    initializeDefaultUsers();
    
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
        console.log(`Visit: http://localhost:${PORT}`);
    });
});

process.on("unhandledRejection", (err) => {
    console.error("Unhandled Rejection! Shutting down...");
    console.error(err);
    process.exit(1);
});