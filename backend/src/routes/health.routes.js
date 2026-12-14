const express = require("express");

const router = express.Router();

router.get("/health", (req, res)=>{
    res.status(200).json({
        status: "OK",
        message: "ApplyTrack API is running"
    });
});

module.exports = router;