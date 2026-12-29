
const express = require("express");
const db = require("../Database");
const authMiddleware = require("../Authentaction/authMiddleware");

const router = express.Router();

// CREATE SUBSCRIPTION
router.post("/", authMiddleware, (req, res) => {
    const {
        name,
        plan,
        price,
        billing_cycle,
        renewal_date,
        status
    } = req.body;

    if (!name || !name.trim() || price === undefined) {
        return res.status(400).json({
            message: "Name and price are required"
        });
    }

    const subscriptionPrice = Number(price);

    if (!Number.isFinite(subscriptionPrice) || subscriptionPrice < 0) {
        return res.status(400).json({
            message: "Price must be a valid non-negative number"
        });
    }

    const validCycles = ["Monthly", "Yearly"];
    const validStatuses = ["Active", "Cancelled", "Expired"];

    if (billing_cycle && !validCycles.includes(billing_cycle)) {
        return res.status(400).json({
            message: "Invalid billing cycle"
        });
    }

    if (status && !validStatuses.includes(status)) {
        return res.status(400).json({
            message: "Invalid subscription status"
        });
    }

    const sql = `
        INSERT INTO subscriptions
        (user_id, name, plan, price, billing_cycle, renewal_date, status)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(sql, [
        req.user.id,
        name.trim(),
        plan || null,
        subscriptionPrice,
        billing_cycle || "Monthly",
        renewal_date || null,
        status || "Active"
    ], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Subscription creation failed"
            });
        }

        res.status(201).json({
            message: "Subscription created successfully!",
            subscriptionId: result.insertId
        });
    });
});

// GET ALL SUBSCRIPTIONS
router.get("/", authMiddleware, (req, res) => {
    const sql = `
        SELECT * FROM subscriptions
        WHERE user_id = ?
        ORDER BY created_at DESC
    `;

    db.query(sql, [req.user.id], (err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Failed to fetch subscriptions"
            });
        }

        res.json({
            message: "Subscriptions fetched successfully!",
            subscriptions: results
        });
    });
});

// GET SINGLE SUBSCRIPTION
router.get("/:id", authMiddleware, (req, res) => {
    const sql = `
        SELECT * FROM subscriptions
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
                message: "Subscription not found"
            });
        }

        res.json({
            message: "Subscription fetched successfully!",
            subscription: results[0]
        });
    });
});

// UPDATE SUBSCRIPTION
router.put("/:id", authMiddleware, (req, res) => {
    const {
        name,
        plan,
        price,
        billing_cycle,
        renewal_date,
        status
    } = req.body;

    if (!name || !name.trim() || price === undefined) {
        return res.status(400).json({
            message: "Name and price are required"
        });
    }

    const subscriptionPrice = Number(price);

    if (!Number.isFinite(subscriptionPrice) || subscriptionPrice < 0) {
        return res.status(400).json({
            message: "Price must be a valid non-negative number"
        });
    }

    const validCycles = ["Monthly", "Yearly"];
    const validStatuses = ["Active", "Cancelled", "Expired"];

    if (billing_cycle && !validCycles.includes(billing_cycle)) {
        return res.status(400).json({
            message: "Invalid billing cycle"
        });
    }

    if (status && !validStatuses.includes(status)) {
        return res.status(400).json({
            message: "Invalid subscription status"
        });
    }

    const sql = `
        UPDATE subscriptions
        SET name = ?, plan = ?, price = ?,
            billing_cycle = ?, renewal_date = ?, status = ?
        WHERE id = ? AND user_id = ?
    `;

    db.query(sql, [
        name.trim(),
        plan || null,
        subscriptionPrice,
        billing_cycle || "Monthly",
        renewal_date || null,
        status || "Active",
        req.params.id,
        req.user.id
    ], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Subscription update failed"
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Subscription not found"
            });
        }

        res.json({
            message: "Subscription updated successfully!"
        });
    });
});

// DELETE SUBSCRIPTION
router.delete("/:id", authMiddleware, (req, res) => {
    const sql = `
        DELETE FROM subscriptions
        WHERE id = ? AND user_id = ?
    `;

    db.query(sql, [req.params.id, req.user.id], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Subscription deletion failed"
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Subscription not found"
            });
        }

        res.json({
            message: "Subscription deleted successfully!"
        });
    });
});

module.exports = router;
