
const express = require("express");
const db = require("../Database");
const authMiddleware = require("../Authentaction/authMiddleware");

const router = express.Router();

// CREATE NOTE
router.post("/", authMiddleware, (req, res) => {
    const { title, content, is_pinned } = req.body;

    if (!title || !title.trim()) {
        return res.status(400).json({
            message: "Note title is required"
        });
    }

    const pinned = is_pinned === undefined ? 0 : Number(is_pinned);

    if (![0, 1].includes(pinned)) {
        return res.status(400).json({
            message: "is_pinned must be 0 or 1"
        });
    }

    const sql = `
        INSERT INTO quick_notes (user_id, title, content, is_pinned)
        VALUES (?, ?, ?, ?)
    `;

    db.query(sql, [
        req.user.id,
        title.trim(),
        content || null,
        pinned
    ], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Note creation failed"
            });
        }

        res.status(201).json({
            message: "Note created successfully!",
            noteId: result.insertId
        });
    });
});

// GET ALL NOTES
router.get("/", authMiddleware, (req, res) => {
    const sql = `
        SELECT * FROM quick_notes
        WHERE user_id = ?
        ORDER BY is_pinned DESC, updated_at DESC
    `;

    db.query(sql, [req.user.id], (err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Failed to fetch notes"
            });
        }

        res.json({
            message: "Notes fetched successfully!",
            notes: results
        });
    });
});

// GET SINGLE NOTE
router.get("/:id", authMiddleware, (req, res) => {
    const sql = `
        SELECT * FROM quick_notes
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
                message: "Note not found"
            });
        }

        res.json({
            message: "Note fetched successfully!",
            note: results[0]
        });
    });
});

// UPDATE NOTE
router.put("/:id", authMiddleware, (req, res) => {
    const { title, content, is_pinned } = req.body;

    if (!title || !title.trim()) {
        return res.status(400).json({
            message: "Note title is required"
        });
    }

    const pinned = is_pinned === undefined ? 0 : Number(is_pinned);

    if (![0, 1].includes(pinned)) {
        return res.status(400).json({
            message: "is_pinned must be 0 or 1"
        });
    }

    const sql = `
        UPDATE quick_notes
        SET title = ?, content = ?, is_pinned = ?
        WHERE id = ? AND user_id = ?
    `;

    db.query(sql, [
        title.trim(),
        content || null,
        pinned,
        req.params.id,
        req.user.id
    ], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Note update failed"
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Note not found"
            });
        }

        res.json({
            message: "Note updated successfully!"
        });
    });
});

// DELETE NOTE
router.delete("/:id", authMiddleware, (req, res) => {
    const sql = `
        DELETE FROM quick_notes
        WHERE id = ? AND user_id = ?
    `;

    db.query(sql, [req.params.id, req.user.id], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Note deletion failed"
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Note not found"
            });
        }

        res.json({
            message: "Note deleted successfully!"
        });
    });
});

module.exports = router;
