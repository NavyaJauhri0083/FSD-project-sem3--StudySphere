
const express = require("express");
const router = express.Router();
const Task = require("../models/Task");
const jwt = require("jsonwebtoken");

// Check whether the user is logged in
const verifyToken = (req, res, next) => {
    const authorization = req.headers.authorization;
    const [scheme, token] = authorization?.split(" ") || [];

    if (scheme !== "Bearer" || !token) {
        return res.status(401).json({
            message: "Access denied. Please login."
        });
    }

    try {
        const verified = jwt.verify(token, process.env.JWT_SECRET);
        req.user = verified;
        next();
    } catch (error) {
        return res.status(401).json({
            message: error.name === "TokenExpiredError" ? "Session expired. Please login again." : "Invalid token."
        });
    }
};

// Get all tasks of logged-in user
router.get("/", verifyToken, async (req, res) => {
    try {
        const tasks = await Task.find({ user: req.user.id }).sort({ createdAt: -1 });
        res.json(tasks);
   } catch (error) {
    console.error("FETCH TASKS ERROR:", error);
    res.status(500).json({ message: "Unable to fetch tasks" });
}
});

// Add a new task
router.post("/", verifyToken, async (req, res) => {
    try {
        const title = typeof req.body.title === "string" ? req.body.title.trim() : "";

        if (!title) {
            return res.status(400).json({ message: "Task title is required" });
        }

        const task = new Task({
            title,
            description: typeof req.body.description === "string" ? req.body.description : "",
            user: req.user.id
        });

        await task.save();
        res.status(201).json(task);
    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({ message: "Invalid task data" });
        }
        res.status(500).json({ message: "Unable to add task" });
    }
});

// Update a task
router.put("/:id", verifyToken, async (req, res) => {
    try {
        const updates = {};

        if (typeof req.body.title === "string") {
            updates.title = req.body.title.trim();
        }
        if (typeof req.body.description === "string") {
            updates.description = req.body.description;
        }
        if (typeof req.body.completed === "boolean") {
            updates.completed = req.body.completed;
        }

        if (updates.title === "") {
            return res.status(400).json({ message: "Task title is required" });
        }

        const task = await Task.findOneAndUpdate(
            { _id: req.params.id, user: req.user.id },
            updates,
            { new: true, runValidators: true }
        );

        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }

        res.json(task);
    } catch (error) {
        if (error.name === "CastError") {
            return res.status(404).json({ message: "Task not found" });
        }
        if (error.name === "ValidationError") {
            return res.status(400).json({ message: "Invalid task data" });
        }
        res.status(500).json({ message: "Unable to update task" });
    }
});

// Delete a task
router.delete("/:id", verifyToken, async (req, res) => {
    try {
        const task = await Task.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }

        res.json({ message: "Task deleted successfully" });
    } catch (error) {
        if (error.name === "CastError") {
            return res.status(404).json({ message: "Task not found" });
        }
        res.status(500).json({ message: "Unable to delete task" });
    }
});

module.exports = router;
