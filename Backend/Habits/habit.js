
const express = require("express");
const db = require("../Database");
const authMiddleware = require("../Authentaction/authMiddleware");

const router = express.Router();

// CREATE HABIT API
router.post("/", authMiddleware, (req, res) => {
    const { name, description, frequency } = req.body;

    if (!name || !name.trim()) {
        return res.status(400).json({
            message: "Habit name is required"
        });
    }

    if (frequency && !["Daily", "Weekly"].includes(frequency)) {
        return res.status(400).json({
            message: "Frequency must be Daily or Weekly"
        });
    }

    const sql = `
        INSERT INTO habits (user_id, name, description, frequency)
        VALUES (?, ?, ?, ?)
    `;

    db.query(
        sql,
        [
            req.user.id,
            name.trim(),
            description || null,
            frequency || "Daily"
        ],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: "Habit creation failed",
                    error: err.message
                });
            }

            res.status(201).json({
                message: "Habit created successfully!",
                habitId: result.insertId
            });
        }
    );
});

// GET ALL HABITS API
router.get("/", authMiddleware, (req, res) => {
    const sql = `
        SELECT * FROM habits
        WHERE user_id = ?
        ORDER BY created_at DESC
    `;

    db.query(sql, [req.user.id], (err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Failed to fetch habits"
            });
        }

        res.json({
            message: "Habits fetched successfully!",
            habits: results
        });
    });
});

// GET SINGLE HABIT API
router.get("/:id", authMiddleware, (req, res) => {
    const sql = `
        SELECT * FROM habits
        WHERE id = ? AND user_id = ?
    `;

    db.query(sql, [req.params.id, req.user.id], (err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Database error"
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                message: "Habit not found"
            });
        }

        res.json({
            message: "Habit fetched successfully!",
            habit: results[0]
        });
    });
});

// UPDATE HABIT API
router.put("/:id", authMiddleware, (req, res) => {
    const { name, description, frequency } = req.body;

    if (!name || !name.trim()) {
        return res.status(400).json({
            message: "Habit name is required"
        });
    }

    if (frequency && !["Daily", "Weekly"].includes(frequency)) {
        return res.status(400).json({
            message: "Frequency must be Daily or Weekly"
        });
    }

    const sql = `
        UPDATE habits
        SET name = ?, description = ?, frequency = ?
        WHERE id = ? AND user_id = ?
    `;

    db.query(
        sql,
        [
            name.trim(),
            description || null,
            frequency || "Daily",
            req.params.id,
            req.user.id
        ],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: "Habit update failed"
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Habit not found"
                });
            }

            res.json({
                message: "Habit updated successfully!"
            });
        }
    );
});

// DELETE HABIT API
router.delete("/:id", authMiddleware, (req, res) => {
    const sql = `
        DELETE FROM habits
        WHERE id = ? AND user_id = ?
    `;

    db.query(sql, [req.params.id, req.user.id], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Habit deletion failed"
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Habit not found"
            });
        }

        res.json({
            message: "Habit deleted successfully!"
        });
    });
});

module.exports = router;
