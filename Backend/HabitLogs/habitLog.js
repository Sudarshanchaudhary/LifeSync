
const express = require("express");
const router = express.Router();

const db = require("../Database");
const authMiddleware = require("../Authentaction/authMiddleware");

// Create Habit Log
router.post("/", authMiddleware, (req, res) => {
    const { habit_id, log_date, completed } = req.body;

    if (!habit_id || !log_date) {
        return res.status(400).json({
            message: "Habit ID and log date are required!"
        });
    }

    const sql = `
        INSERT INTO habit_logs (habit_id, log_date, completed)
        SELECT id, ?, ?
        FROM habits
        WHERE id = ? AND user_id = ?
    `;

    db.query(
        sql,
        [log_date, completed ?? 0, habit_id, req.user.id],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: "Error creating habit log",
                    error: err.message
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Habit not found!"
                });
            }

            res.status(201).json({
                message: "Habit log created successfully!",
                logId: result.insertId
            });
        }
    );
});

// Get All Habit Logs
router.get("/", authMiddleware, (req, res) => {
    const sql = `
        SELECT hl.*, h.name AS habit_name
        FROM habit_logs hl
        JOIN habits h ON hl.habit_id = h.id
        WHERE h.user_id = ?
        ORDER BY hl.log_date DESC
    `;

    db.query(sql, [req.user.id], (err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Error fetching habit logs",
                error: err.message
            });
        }

        res.json({
            message: "Habit logs fetched successfully!",
            logs: results
        });
    });
});

// Get Single Habit Log
router.get("/:id", authMiddleware, (req, res) => {
    const sql = `
        SELECT hl.*, h.name AS habit_name
        FROM habit_logs hl
        JOIN habits h ON hl.habit_id = h.id
        WHERE hl.id = ? AND h.user_id = ?
    `;

    db.query(sql, [req.params.id, req.user.id], (err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Error fetching habit log",
                error: err.message
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                message: "Habit log not found!"
            });
        }

        res.json({
            message: "Habit log fetched successfully!",
            log: results[0]
        });
    });
});

// Update Habit Log
router.put("/:id", authMiddleware, (req, res) => {
    const { completed, log_date } = req.body;

    const sql = `
        UPDATE habit_logs hl
        JOIN habits h ON hl.habit_id = h.id
        SET hl.completed = COALESCE(?, hl.completed),
            hl.log_date = COALESCE(?, hl.log_date)
        WHERE hl.id = ? AND h.user_id = ?
    `;

    db.query(
        sql,
        [completed ?? null, log_date ?? null, req.params.id, req.user.id],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: "Error updating habit log",
                    error: err.message
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Habit log not found!"
                });
            }

            res.json({
                message: "Habit log updated successfully!"
            });
        }
    );
});

// Delete Habit Log
router.delete("/:id", authMiddleware, (req, res) => {
    const sql = `
        DELETE hl FROM habit_logs hl
        JOIN habits h ON hl.habit_id = h.id
        WHERE hl.id = ? AND h.user_id = ?
    `;

    db.query(sql, [req.params.id, req.user.id], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Error deleting habit log",
                error: err.message
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Habit log not found!"
            });
        }

        res.json({
            message: "Habit log deleted successfully!"
        });
    });
});

module.exports = router;
