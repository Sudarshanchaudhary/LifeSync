
const express = require("express");
const db = require("../Database");
const authMiddleware = require("../Authentaction/authMiddleware");

const router = express.Router();

// GET USER SETTINGS
router.get("/", authMiddleware, (req, res) => {
    const sql = `
        SELECT * FROM user_settings
        WHERE user_id = ?
    `;

    db.query(sql, [req.user.id], (err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Failed to fetch settings"
            });
        }

        if (results.length === 0) {
            return res.json({
                message: "Settings fetched successfully!",
                settings: {
                    phone: null,
                    profile_image: null,
                    email_notifications: 1,
                    push_notifications: 1,
                    theme: "Dark"
                }
            });
        }

        res.json({
            message: "Settings fetched successfully!",
            settings: results[0]
        });
    });
});

// UPDATE USER SETTINGS
router.put("/", authMiddleware, (req, res) => {
    const {
        phone,
        profile_image,
        email_notifications,
        push_notifications,
        theme
    } = req.body;

    const emailNotify = Number(email_notifications);
    const pushNotify = Number(push_notifications);

    if (![0, 1].includes(emailNotify) ||
        ![0, 1].includes(pushNotify)) {
        return res.status(400).json({
            message: "Notification values must be 0 or 1"
        });
    }

    if (theme && !["Dark", "Light"].includes(theme)) {
        return res.status(400).json({
            message: "Theme must be Dark or Light"
        });
    }

    const sql = `
        INSERT INTO user_settings
        (user_id, phone, profile_image, email_notifications,
         push_notifications, theme)
        VALUES (?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
        phone = VALUES(phone),
        profile_image = VALUES(profile_image),
        email_notifications = VALUES(email_notifications),
        push_notifications = VALUES(push_notifications),
        theme = VALUES(theme)
    `;

    db.query(sql, [
        req.user.id,
        phone || null,
        profile_image || null,
        emailNotify,
        pushNotify,
        theme || "Dark"
    ], (err) => {
        if (err) {
            return res.status(500).json({
                message: "Settings update failed"
            });
        }

        res.json({
            message: "Settings updated successfully!"
        });
    });
});

module.exports = router;
