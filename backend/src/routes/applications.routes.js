const express = require("express");
const authMiddleware = require("../middleware/auth.middleware");
const {createApplication, getApplications,getApplicationStats, updateApplication, deleteApplication} = require("../controllers/applications.controller");

const router = express.Router();

router.post("/", authMiddleware, createApplication);
router.get("/", authMiddleware, getApplications);
router.get("/stats", authMiddleware, getApplicationStats);
router.put("/:id", authMiddleware, updateApplication);
router.delete("/:id", authMiddleware, deleteApplication);

module.exports = router;