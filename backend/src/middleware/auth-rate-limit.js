const { rateLimit } = require("express-rate-limit");

const minute = 60_000;

function limiter(windowMs, limit, message, options = {}) {
    return rateLimit({
        windowMs,
        limit,
        standardHeaders: "draft-7",
        legacyHeaders: false,
        message: { status: "ERROR", message },
        ...options
    });
}

const loginLimit = limiter(15 * minute, 10,
    "Too many sign-in attempts. Please try again in 15 minutes.",
    { skipSuccessfulRequests: true });

const registerLimit = limiter(60 * minute, 5,
    "Too many registration attempts. Please try again in an hour.");

// Both actions verify the current password. Share one budget after authentication.
const accountLimit = limiter(15 * minute, 5,
    "Too many account security requests. Please try again in 15 minutes.",
    { keyGenerator: req => String(req.user.id) });

module.exports = { loginLimit, registerLimit, accountLimit };
