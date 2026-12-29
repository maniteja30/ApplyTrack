const express = require("express");
const cors = require("cors");
const { missingRoute, apiError } = require("./middleware/api-errors");
const healthRoutes = require("./routes/health.routes.js");
const authRoutes = require("./routes/auth.routes.js");
const applicationsRoutes = require("./routes/applications.routes.js");

const app = express();

const frontendURL = process.env.FRONTEND_URL || "http://localhost:5173";

app.use(cors({
    origin: frontendURL
}));

app.use(express.json());
app.use("/api", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/applications", applicationsRoutes);
app.use("/api", missingRoute);
app.use(apiError);

module.exports = app;