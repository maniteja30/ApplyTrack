const express = require("express");
const authMiddleware = require("../middleware/auth.middleware");
const {createApplication, getApplications, updateApplication, deleteApplication} = require("../controllers/applications.controller");

const router = express.Router();

router.post("/", authMiddleware, createApplication);
router.get("/", authMiddleware, getApplications);
router.put("/:id", authMiddleware, updateApplication);
router.delete("/:id", authMiddleware, deleteApplication);

module.exports = router;