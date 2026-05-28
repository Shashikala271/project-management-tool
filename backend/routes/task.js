import express from "express";
import Task from "../models/Task.js";
import { verifyToken, isLead } from "../middleware/auth.js";
import multer from "multer";

const upload = multer({ dest: "uploads/" });

const router = express.Router();

// CREATE
router.post("/", verifyToken, isLead, async (req, res) => {
    const task = new Task(req.body);
    await task.save();
    res.json(task);
});

// GET

// GET TASKS
router.get("/", verifyToken, async (req, res) => {

    // ADMIN + LEAD
    if (req.user.role === "admin" || req.user.role === "lead") {

        const tasks = await Task.find()
            .populate("assignedTo", "name email");

        return res.json(tasks);
    }

    // USER
    const tasks = await Task.find({ assignedTo: req.user.id })
        .populate("assignedTo", "name email");

    res.json(tasks);
});

// UPDATE (USER)
router.put("/:id", verifyToken, upload.single("file"), async (req, res) => {
    const task = await Task.findById(req.params.id);

    if (req.user.role === "user") {
        task.status = "completed";
        task.file = req.file ? req.file.filename : null;

        await task.save();
        return res.json(task);
    }

    if (req.user.role === "lead") {
        const updated = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });
        return res.json(updated);
    }

    res.status(403).json({ message: "Not allowed" });
});


// DELETE TASK
router.delete("/:id", verifyToken, async (req, res) => {

    try {

        const deletedTask = await Task.findByIdAndDelete(req.params.id);

        if (!deletedTask) {

            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.json({
            message: "Task deleted successfully"
        });

    } catch (err) {

        console.log(err);

        res.status(500).json({
            message: "Delete failed"
        });
    }
});

export default router;