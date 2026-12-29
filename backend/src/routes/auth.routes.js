const express = require("express");

const { registerUser, loginUser, getCurrentUser, updateName, changePassword, deleteAccount } = require("../controllers/auth.controller");
const authMiddleware = require("../middleware/auth.middleware");

const { loginLimit, registerLimit, accountLimit } = require("../middleware/auth-rate-limit");

const router = express.Router();

router.get("/me", authMiddleware, getCurrentUser);
router.patch("/me", authMiddleware, updateName);
router.patch("/password", authMiddleware, accountLimit, changePassword);
router.delete("/account", authMiddleware, accountLimit, deleteAccount);
router.post("/register", registerLimit, registerUser);
router.post("/login", loginLimit, loginUser);

module.exports = router;