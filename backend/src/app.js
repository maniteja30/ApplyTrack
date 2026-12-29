const express = require("express");
const cors = require("cors");
const { missingRoute, apiError } = require("./middleware/api-errors");
const healthRoutes = require("./routes/health.routes.js");
const authRoutes = require("./routes/auth.routes.js");
const applicationsRoutes = require("./routes/applications.routes.js");

const app = express();

const { frontendURL, trustProxyHops } = require("./config/runtime");

// Only trust a verified production proxy path.
app.set("trust proxy", trustProxyHops ?? false);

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