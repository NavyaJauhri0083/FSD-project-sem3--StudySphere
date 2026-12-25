
const express = require("express");
const Task = require("../models/task");
const verifyToken = require("../middleware/authMiddleware");

const router = express.Router();

// GET ALL TASKS OF LOGGED-IN USER
router.get("/", verifyToken, async (req, res) => {
    try {
        const tasks = await Task.find({ user: req.user.id })
            .sort({ createdAt: -1 });

        res.status(200).json(tasks);
    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch tasks"
        });
    }
});

// CREATE A NEW TASK
router.post("/", verifyToken, async (req, res) => {
    try {
        const { title, description, priority, dueDate } = req.body;

        if (typeof title !== "string" || !title.trim()) {
            return res.status(400).json({
                message: "Task title is required"
            });
        }

        const validPriorities = ["Low", "Medium", "High"];

        if (priority !== undefined && !validPriorities.includes(priority)) {
            return res.status(400).json({
                message: "Invalid task priority"
            });
        }

        let parsedDueDate = null;

        if (dueDate) {
            parsedDueDate = new Date(dueDate);

            if (isNaN(parsedDueDate.getTime())) {
                return res.status(400).json({
                    message: "Invalid due date"
                });
            }
        }

        const newTask = new Task({
            title: title.trim(),
            description: typeof description === "string" ? description.trim() : "",
            priority: priority || "Medium",
            dueDate: parsedDueDate,
            user: req.user.id
        });

        const savedTask = await newTask.save();

        res.status(201).json(savedTask);
    } catch (error) {
        res.status(500).json({
            message: "Unable to create task"
        });
    }
});

// UPDATE OR EDIT A TASK
router.put("/:id", verifyToken, async (req, res) => {
    try {
        const { title, description, completed, priority, dueDate } = req.body;

        const updates = {};

        if (title !== undefined) {
            if (typeof title !== "string" || !title.trim()) {
                return res.status(400).json({
                    message: "Task title cannot be empty"
                });
            }

            updates.title = title.trim();
        }

        if (description !== undefined) {
            if (typeof description !== "string") {
                return res.status(400).json({
                    message: "Invalid description"
                });
            }

            updates.description = description;
        }

        if (completed !== undefined) {
            if (typeof completed !== "boolean") {
                return res.status(400).json({
                    message: "Invalid completion status"
                });
            }

            updates.completed = completed;
        }

        if (priority !== undefined) {
            const validPriorities = ["Low", "Medium", "High"];

            if (!validPriorities.includes(priority)) {
                return res.status(400).json({
                    message: "Invalid task priority"
                });
            }

            updates.priority = priority;
        }

        if (dueDate !== undefined) {
            if (dueDate === null || dueDate === "") {
                updates.dueDate = null;
            } else {
                const parsedDueDate = new Date(dueDate);

                if (isNaN(parsedDueDate.getTime())) {
                    return res.status(400).json({
                        message: "Invalid due date"
                    });
                }

                updates.dueDate = parsedDueDate;
            }
        }

        const updatedTask = await Task.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user.id
            },
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedTask) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.status(200).json(updatedTask);
    } catch (error) {
        res.status(500).json({
            message: "Unable to update task"
        });
    }
});

// DELETE A TASK
router.delete("/:id", verifyToken, async (req, res) => {
    try {
        const deletedTask = await Task.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!deletedTask) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.status(200).json({
            message: "Task deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            message: "Unable to delete task"
        });
    }
});

module.exports = router;
