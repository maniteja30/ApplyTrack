const express = require("express");
const pool = require("../config/db");

const router = express.Router();

router.get("/health", (req, res) => {
    res.status(200).json({
        status: "OK",
        message: "ApplyTrack API is running"
    });
});

router.get("/health/db", async (req, res) => {
    try {
        await pool.query("SELECT 1");

        res.status(200).json({
            status: "OK",
            message: "Database connection is healthy"
        });
    } catch (error) {
        res.status(503).json({
            status: "ERROR",
            message: "Database connection failed"
        });
    }
});

module.exports = router;