function missingRoute(req, res) {
    return res.status(404).json({ status: "ERROR", message: "API route not found." });
}

function apiError(error, req, res, next) {
    if (res.headersSent) return next(error);

    // Parser errors can contain the original request body. Only return fixed messages.
    const messages = {
        400: "Invalid request. Check the JSON format.",
        413: "Request too large. Reduce the amount of data and try again.",
        415: "Unsupported request encoding."
    };
    const status = Number.isInteger(error.status) && Object.hasOwn(messages, error.status)
        ? error.status : 500;

    if (status === 500) {
        console.error("Unhandled API error", req.method);
    }

    return res.status(status).json({
        status: "ERROR",
        message: messages[status] || "An unexpected server error occurred."
    });
}

module.exports = { missingRoute, apiError };
