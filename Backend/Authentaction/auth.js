
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../Database");
const authMiddleware = require("./authMiddleware");

const router = express.Router();

console.log("AUTH ROUTES FILE LOADED");

// REGISTER API
router.post("/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters"
            });
        }

        const checkUser = "SELECT id FROM users WHERE email = ?";

        db.query(checkUser, [email], async (err, results) => {
            if (err) {
                console.error("REGISTER CHECK ERROR:", err);
                return res.status(500).json({
                    message: "Database error"
                });
            }

            if (results.length > 0) {
                return res.status(409).json({
                    message: "Email already registered"
                });
            }

            try {
                const hashedPassword = await bcrypt.hash(password, 10);

                const sql = "INSERT INTO users (name, email, password) VALUES (?, ?, ?)";

                db.query(sql, [name, email, hashedPassword], (err, result) => {
                    if (err) {
                        console.error("REGISTER INSERT ERROR:", err);
                        return res.status(500).json({
                            message: "Registration failed"
                        });
                    }

                    res.status(201).json({
                        message: "User registered successfully!",
                        userId: result.insertId
                    });
                });

            } catch (error) {
                console.error("PASSWORD HASH ERROR:", error);
                res.status(500).json({
                    message: "Password processing failed"
                });
            }
        });

    } catch (error) {
        console.error("REGISTER SERVER ERROR:", error);
        res.status(500).json({
            message: "Server error"
        });
    }
});

// LOGIN API
router.post("/login", (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            message: "Email and password are required"
        });
    }

    const sql = "SELECT * FROM users WHERE email = ?";

    db.query(sql, [email], async (err, results) => {
        if (err) {
            console.error("LOGIN DATABASE ERROR:", err);
            return res.status(500).json({
                message: "Database error"
            });
        }

        if (results.length === 0) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        try {
            const user = results[0];

            const isMatch = await bcrypt.compare(password, user.password);

            if (!isMatch) {
                return res.status(401).json({
                    message: "Invalid email or password"
                });
            }

            const token = jwt.sign(
                { id: user.id },
                process.env.JWT_SECRET,
                { expiresIn: "1d" }
            );

            res.json({
                message: "Login successful!",
                token,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email
                }
            });

        } catch (error) {
            console.error("LOGIN SERVER ERROR:", error);
            res.status(500).json({
                message: "Server error"
            });
        }
    });
});

// PROTECTED PROFILE API
console.log("PROFILE ROUTE REGISTERED");

router.get("/profile", authMiddleware, (req, res) => {
    const sql = "SELECT id, name, email, created_at FROM users WHERE id = ?";

    db.query(sql, [req.user.id], (err, results) => {
        if (err) {
            console.error("PROFILE DATABASE ERROR:", err);
            return res.status(500).json({
                message: "Database error"
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.json({
            message: "Profile fetched successfully!",
            user: results[0]
        });
    });
});

module.exports = router;


