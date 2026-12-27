const express = require("express");

const { registerUser, loginUser, getCurrentUser, updateName, changePassword } = require("../controllers/auth.controller");
const authMiddleware = require("../middleware/auth.middleware");

const router = express.Router();

router.get("/me", authMiddleware, getCurrentUser);
router.patch("/me", authMiddleware, updateName);
router.patch("/password", authMiddleware, changePassword);
router.post("/register", registerUser);
router.post("/login", loginUser);

module.exports = router;