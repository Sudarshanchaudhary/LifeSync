
const express = require("express");
const db = require("../Database");
const authMiddleware = require("../Authentaction/authMiddleware");

const router = express.Router();

// CREATE EVENT
router.post("/", authMiddleware, (req, res) => {
    const {
        title,
        description,
        event_date,
        start_time,
        end_time,
        category
    } = req.body;

    if (!title || !title.trim() || !event_date) {
        return res.status(400).json({
            message: "Title and event date are required"
        });
    }

    const sql = `
        INSERT INTO calendar_events
        (user_id, title, description, event_date, start_time, end_time, category)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(sql, [
        req.user.id,
        title.trim(),
        description || null,
        event_date,
        start_time || null,
        end_time || null,
        category || null
    ], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Event creation failed",
                error: err.message
            });
        }

        res.status(201).json({
            message: "Event created successfully!",
            eventId: result.insertId
        });
    });
});

// GET ALL EVENTS
router.get("/", authMiddleware, (req, res) => {
    const sql = `
        SELECT * FROM calendar_events
        WHERE user_id = ?
        ORDER BY event_date ASC
    `;

    db.query(sql, [req.user.id], (err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Failed to fetch events"
            });
        }

        res.json({
            message: "Events fetched successfully!",
            events: results
        });
    });
});

// GET SINGLE EVENT
router.get("/:id", authMiddleware, (req, res) => {
    const sql = `
        SELECT * FROM calendar_events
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
                message: "Event not found"
            });
        }

        res.json({
            message: "Event fetched successfully!",
            event: results[0]
        });
    });
});

// UPDATE EVENT
router.put("/:id", authMiddleware, (req, res) => {
    const {
        title,
        description,
        event_date,
        start_time,
        end_time,
        category
    } = req.body;

    if (!title || !title.trim() || !event_date) {
        return res.status(400).json({
            message: "Title and event date are required"
        });
    }

    const sql = `
        UPDATE calendar_events
        SET title = ?, description = ?, event_date = ?,
            start_time = ?, end_time = ?, category = ?
        WHERE id = ? AND user_id = ?
    `;

    db.query(sql, [
        title.trim(),
        description || null,
        event_date,
        start_time || null,
        end_time || null,
        category || null,
        req.params.id,
        req.user.id
    ], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Event update failed"
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Event not found"
            });
        }

        res.json({
            message: "Event updated successfully!"
        });
    });
});

// DELETE EVENT
router.delete("/:id", authMiddleware, (req, res) => {
    const sql = `
        DELETE FROM calendar_events
        WHERE id = ? AND user_id = ?
    `;

    db.query(sql, [req.params.id, req.user.id], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Event deletion failed"
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Event not found"
            });
        }

        res.json({
            message: "Event deleted successfully!"
        });
    });
});

module.exports = router;
