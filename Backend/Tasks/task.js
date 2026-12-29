
const express = require("express");
const db = require("../Database");
const authMiddleware = require("../Authentaction/authMiddleware");

const router = express.Router();

// CREATE TASK API
router.post("/", authMiddleware, (req, res) => {
    const { title, description, priority, status, due_date } = req.body;

    if (!title) {
        return res.status(400).json({
            message: "Task title is required"
        });
    }

    const sql = `
        INSERT INTO tasks
        (user_id, title, description, priority, status, due_date)
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [
            req.user.id,
            title,
            description || null,
            priority || "Medium",
            status || "Pending",
            due_date || null
        ],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: "Task creation failed",
                    error: err.message
                });
            }

            res.status(201).json({
                message: "Task created successfully!",
                taskId: result.insertId
            });
        }
    );
});

// GET ALL TASKS API
router.get("/", authMiddleware, (req, res) => {
    const sql = "SELECT * FROM tasks WHERE user_id = ? ORDER BY created_at DESC";

    db.query(sql, [req.user.id], (err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Failed to fetch tasks"
            });
        }

        res.json({
            message: "Tasks fetched successfully!",
            tasks: results
        });
    });
});

// GET SINGLE TASK API
router.get("/:id", authMiddleware, (req, res) => {
    const sql = "SELECT * FROM tasks WHERE id = ? AND user_id = ?";

    db.query(sql, [req.params.id, req.user.id], (err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Database error"
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.json({
            message: "Task fetched successfully!",
            task: results[0]
        });
    });
});

// UPDATE TASK API
router.put("/:id", authMiddleware, (req, res) => {
    const { title, description, priority, status, due_date } = req.body;

    if (!title) {
        return res.status(400).json({
            message: "Task title is required"
        });
    }

    const sql = `
        UPDATE tasks
        SET title = ?, description = ?, priority = ?, status = ?, due_date = ?
        WHERE id = ? AND user_id = ?
    `;

    db.query(
        sql,
        [
            title,
            description || null,
            priority || "Medium",
            status || "Pending",
            due_date || null,
            req.params.id,
            req.user.id
        ],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: "Task update failed"
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Task not found"
                });
            }

            res.json({
                message: "Task updated successfully!"
            });
        }
    );
});

// DELETE TASK API
router.delete("/:id", authMiddleware, (req, res) => {
    const sql = "DELETE FROM tasks WHERE id = ? AND user_id = ?";

    db.query(sql, [req.params.id, req.user.id], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Task deletion failed"
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.json({
            message: "Task deleted successfully!"
        });
    });
});

module.exports = router;
