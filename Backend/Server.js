
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./Database");

const authRoutes = require("./Authentaction/auth");
const taskRoutes = require("./Tasks/task");
const expenseRoutes = require("./Expenses/expense");
const habitRoutes = require("./Habits/habit");
const goalRoutes = require("./Goals/goal");
const calendarRoutes = require("./Calendar/calendar");
const quickNoteRoutes = require("./QuickNotes/quickNote");
const subscriptionRoutes = require("./Subscriptions/subscription");
const userSettingsRoutes = require("./UserSetting/userSettings");
const habitLogRoutes = require("./HabitLogs/habitLog");

const app = express();

// CORS Configuration
const allowedOrigins = process.env.FRONTEND_URL
    ? process.env.FRONTEND_URL.split(",").map(origin => origin.trim())
    : [];

app.use(
    cors({
        origin: (origin, callback) => {
            // Allow requests without an Origin header (e.g. Postman)
            if (!origin) {
                return callback(null, true);
            }

            // Allow all origins during local development
            if (process.env.NODE_ENV !== "production") {
                return callback(null, true);
            }

            if (allowedOrigins.includes(origin)) {
                return callback(null, true);
            }

            return callback(new Error("Not allowed by CORS"));
        }
    })
);

app.use(express.json());

// Home Route
app.get("/", (req, res) => {
    res.send("LifeSync Backend is Running!");
});

// Health Check Route
app.get("/health", (req, res) => {
    res.status(200).json({
        status: "OK",
        message: "LifeSync Backend is Healthy!"
    });
});

// Database Test Route
app.get("/db-test", (req, res) => {
    db.query("SHOW TABLES", (err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Database connection failed"
            });
        }

        res.json({
            message: "LifeSync Database Connected Successfully!",
            tables: results
        });
    });
});

// Authentication Routes
app.use("/api/auth", authRoutes);

// Tasks Routes
app.use("/api/tasks", taskRoutes);

// Expenses Routes
app.use("/api/expenses", expenseRoutes);

// Habits Routes
app.use("/api/habits", habitRoutes);

// Goals Routes
app.use("/api/goals", goalRoutes);

// Calendar Routes
app.use("/api/calendar", calendarRoutes);

// Quick Notes Routes
app.use("/api/quick-notes", quickNoteRoutes);

// Subscription Routes
app.use("/api/subscriptions", subscriptionRoutes);

// User Settings Routes
app.use("/api/user-settings", userSettingsRoutes);

// Habit Logs Routes
app.use("/api/habit-logs", habitLogRoutes);

// Test Profile Route
app.get("/test-profile", (req, res) => {
    res.json({
        message: "Test route working!"
    });
});

// Global Error Handler
app.use((err, req, res, next) => {
    console.error(err.message);

    res.status(err.status || 500).json({
        message: "Something went wrong on the server."
    });
});

// Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`LifeSync Server running on port ${PORT}`);
});






