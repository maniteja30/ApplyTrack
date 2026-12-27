const jwt = require("jsonwebtoken");
const pool = require("../config/db");

function rejectSession(res) {
    return res.status(401).json({
        status: "ERROR",
        code: "SESSION_INVALID",
        message: "Your session is no longer valid. Please sign in again."
    });
}

const authMiddleware = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return rejectSession(res);
    }

    let decoded;

    try {
        decoded = jwt.verify(authHeader.slice(7), process.env.JWT_SECRET, {
            algorithms: ["HS256"]
        });
    } catch {
        return rejectSession(res);
    }

    if (
        !Number.isSafeInteger(decoded?.id) || decoded.id < 1 ||
        !Number.isInteger(decoded.tokenVersion) || decoded.tokenVersion < 0 ||
        !Number.isInteger(decoded.exp)
    ) {
        return rejectSession(res);
    }

    try {
        const [rows] = await pool.query(
            "SELECT token_version FROM users WHERE id = ?",
            [decoded.id]
        );

        if (rows.length === 0 || rows[0].token_version !== decoded.tokenVersion) {
            return rejectSession(res);
        }
    } catch (error) {
        console.error("Session lookup failed:", error.code);
        return res.status(503).json({
            status: "ERROR",
            message: "Unable to verify your session. Please try again."
        });
    }

    req.user = decoded;
    return next();
};

module.exports = authMiddleware;
