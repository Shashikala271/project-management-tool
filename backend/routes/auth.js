import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = express.Router();


// ✅ REGISTER
router.post("/register", async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        console.log("Register request:", req.body);

        const existing = await User.findOne({ email });
        if (existing) {
            return res.status(400).json({ message: "User already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = new User({
            name,
            email,
            password: hashedPassword,
            role: role   // ✅ IMPORTANT
        });
        await user.save();

        console.log("User saved:", user);

        res.json({
            message: "Registered successfully",
            role: user.role
        });

    } catch (err) {
        console.log("Register error:", err);
        res.status(500).json({ message: "Error" });
    }
});

router.get("/users", async (req, res) => {

    try {

        const users = await User.find()
            .select("_id name email role");

        res.json(users);

    } catch (err) {

        console.log(err);

        res.status(500).json({
            message: "Failed to fetch users"
        });
    }
});

// ✅ LOGIN (WITH ROLE CHECK)
router.post("/login", async (req, res) => {
    try {
        const { email, password, role } = req.body;

        console.log("Login request:", req.body);

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({ message: "User not found" });
        }

        if (user.role !== role) {
            return res.status(400).json({ message: "Incorrect role selected" });
        }

        const valid = await bcrypt.compare(password, user.password);

        if (!valid) {
            return res.status(400).json({ message: "Invalid password" });
        }

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET
        );

        res.json({
            token,
            role: user.role
        });

    } catch (err) {
        console.log("Login error:", err);
        res.status(500).json({ message: "Error" });
    }
});

export default router;