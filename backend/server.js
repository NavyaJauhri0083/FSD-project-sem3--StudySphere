
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const taskRoutes = require("./routes/taskRoutes");

const app = express();

// Middleware
const configuredOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
    .split(",")
    .map(origin => origin.trim())
    .filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        const isLocalDevelopmentOrigin =
            /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin || "");

        if (!origin || configuredOrigins.includes(origin) || isLocalDevelopmentOrigin) {
            callback(null, true);
            return;
        }

        callback(new Error("Origin not allowed by CORS"));
    }
}));
app.use(express.json({ limit: "10kb" }));
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);

// Home route
app.get("/", (req, res) => {
    res.send("Welcome to StudySphere Backend!");
});

// Test API route
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "StudySphere backend is running successfully!"
    });
});

app.use((error, req, res, next) => {
    console.error(error.message);
    res.status(error.message === "Origin not allowed by CORS" ? 403 : 500).json({
        message: error.message === "Origin not allowed by CORS"
            ? "Request origin is not allowed"
            : "Unexpected server error"
    });
});

app.use((req, res) => {
    res.status(404).json({ message: "Route not found" });
});

// Connect MongoDB and start server
const PORT = process.env.PORT || 5000;

if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
    console.error("Missing required environment variables: MONGO_URI and/or JWT_SECRET");
    process.exit(1);
}

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB Connected Successfully!");

        app.listen(PORT, "0.0.0.0", () => {
            console.log(`StudySphere server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error("MongoDB Connection Failed:", error.message);
        process.exit(1);
    });
