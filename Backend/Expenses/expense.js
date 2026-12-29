
const express = require("express");
const db = require("../Database");
const authMiddleware = require("../Authentaction/authMiddleware");

const router = express.Router();

// CREATE EXPENSE API
router.post("/", authMiddleware, (req, res) => {
    const {
        title,
        amount,
        category,
        expense_date,
        payment_method,
        notes
    } = req.body;

    if (!title || amount === undefined || amount === null || amount === "" || !expense_date) {
        return res.status(400).json({
            message: "Title, amount and expense date are required"
        });
    }

    if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
        return res.status(400).json({
            message: "Amount must be greater than zero"
        });
    }

    const sql = `
        INSERT INTO expenses
        (user_id, title, amount, category, expense_date, payment_method, notes)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [
            req.user.id,
            title,
            amount,
            category || null,
            expense_date,
            payment_method || null,
            notes || null
        ],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: "Expense creation failed",
                    error: err.message
                });
            }

            res.status(201).json({
                message: "Expense created successfully!",
                expenseId: result.insertId
            });
        }
    );
});

// GET ALL EXPENSES API
router.get("/", authMiddleware, (req, res) => {
    const sql = `
        SELECT * FROM expenses
        WHERE user_id = ?
        ORDER BY expense_date DESC, created_at DESC
    `;

    db.query(sql, [req.user.id], (err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Failed to fetch expenses"
            });
        }

        res.json({
            message: "Expenses fetched successfully!",
            expenses: results
        });
    });
});

// GET SINGLE EXPENSE API
router.get("/:id", authMiddleware, (req, res) => {
    const sql = `
        SELECT * FROM expenses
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
                message: "Expense not found"
            });
        }

        res.json({
            message: "Expense fetched successfully!",
            expense: results[0]
        });
    });
});

// UPDATE EXPENSE API
router.put("/:id", authMiddleware, (req, res) => {
    const {
        title,
        amount,
        category,
        expense_date,
        payment_method,
        notes
    } = req.body;

    if (!title || amount === undefined || amount === null || amount === "" || !expense_date) {
        return res.status(400).json({
            message: "Title, amount and expense date are required"
        });
    }

    if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
        return res.status(400).json({
            message: "Amount must be greater than zero"
        });
    }

    const sql = `
        UPDATE expenses
        SET title = ?, amount = ?, category = ?,
            expense_date = ?, payment_method = ?, notes = ?
        WHERE id = ? AND user_id = ?
    `;

    db.query(
        sql,
        [
            title,
            amount,
            category || null,
            expense_date,
            payment_method || null,
            notes || null,
            req.params.id,
            req.user.id
        ],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: "Expense update failed"
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Expense not found"
                });
            }

            res.json({
                message: "Expense updated successfully!"
            });
        }
    );
});

// DELETE EXPENSE API
router.delete("/:id", authMiddleware, (req, res) => {
    const sql = `
        DELETE FROM expenses
        WHERE id = ? AND user_id = ?
    `;

    db.query(sql, [req.params.id, req.user.id], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Expense deletion failed"
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Expense not found"
            });
        }

        res.json({
            message: "Expense deleted successfully!"
        });
    });
});

module.exports = router;
