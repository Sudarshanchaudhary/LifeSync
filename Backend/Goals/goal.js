
const express = require("express");
const db = require("../Database");
const authMiddleware = require("../Authentaction/authMiddleware");

const router = express.Router();

// CREATE GOAL API
router.post("/", authMiddleware, (req, res) => {
    const {
        title,
        description,
        category,
        target_date,
        progress,
        status
    } = req.body;

    if (!title || !title.trim()) {
        return res.status(400).json({
            message: "Goal title is required"
        });
    }

    const goalProgress = progress === undefined ? 0 : Number(progress);

    if (!Number.isInteger(goalProgress) || goalProgress < 0 || goalProgress > 100) {
        return res.status(400).json({
            message: "Progress must be between 0 and 100"
        });
    }

    const validStatuses = ["Not Started", "In Progress", "Completed"];

    if (status && !validStatuses.includes(status)) {
        return res.status(400).json({
            message: "Invalid goal status"
        });
    }

    const sql = `
        INSERT INTO goals
        (user_id, title, description, category, target_date, progress, status)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [
            req.user.id,
            title.trim(),
            description || null,
            category || null,
            target_date || null,
            goalProgress,
            status || "Not Started"
        ],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: "Goal creation failed",
                    error: err.message
                });
            }

            res.status(201).json({
                message: "Goal created successfully!",
                goalId: result.insertId
            });
        }
    );
});

// GET ALL GOALS API
router.get("/", authMiddleware, (req, res) => {
    const sql = `
        SELECT * FROM goals
        WHERE user_id = ?
        ORDER BY created_at DESC
    `;

    db.query(sql, [req.user.id], (err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Failed to fetch goals"
            });
        }

        res.json({
            message: "Goals fetched successfully!",
            goals: results
        });
    });
});

// GET SINGLE GOAL API
router.get("/:id", authMiddleware, (req, res) => {
    const sql = `
        SELECT * FROM goals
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
                message: "Goal not found"
            });
        }

        res.json({
            message: "Goal fetched successfully!",
            goal: results[0]
        });
    });
});

// UPDATE GOAL API
router.put("/:id", authMiddleware, (req, res) => {
    const {
        title,
        description,
        category,
        target_date,
        progress,
        status
    } = req.body;

    if (!title || !title.trim()) {
        return res.status(400).json({
            message: "Goal title is required"
        });
    }

    const goalProgress = progress === undefined ? 0 : Number(progress);

    if (!Number.isInteger(goalProgress) || goalProgress < 0 || goalProgress > 100) {
        return res.status(400).json({
            message: "Progress must be between 0 and 100"
        });
    }

    const validStatuses = ["Not Started", "In Progress", "Completed"];

    if (status && !validStatuses.includes(status)) {
        return res.status(400).json({
            message: "Invalid goal status"
        });
    }

    const sql = `
        UPDATE goals
        SET title = ?, description = ?, category = ?,
            target_date = ?, progress = ?, status = ?
        WHERE id = ? AND user_id = ?
    `;

    db.query(
        sql,
        [
            title.trim(),
            description || null,
            category || null,
            target_date || null,
            goalProgress,
            status || "Not Started",
            req.params.id,
            req.user.id
        ],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: "Goal update failed"
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Goal not found"
                });
            }

            res.json({
                message: "Goal updated successfully!"
            });
        }
    );
});

// DELETE GOAL API
router.delete("/:id", authMiddleware, (req, res) => {
    const sql = `
        DELETE FROM goals
        WHERE id = ? AND user_id = ?
    `;

    db.query(sql, [req.params.id, req.user.id], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Goal deletion failed"
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Goal not found"
            });
        }

        res.json({
            message: "Goal deleted successfully!"
        });
    });
});

module.exports = router;
