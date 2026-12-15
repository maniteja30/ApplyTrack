const express = require("express");
const healthRoutes = require("./routes/health.routes.js");
const authRoutes = require("./routes/auth.routes.js");
const applicationsRoutes = require("./routes/applications.routes.js");

const app = express();

app.use(express.json());
app.use("/api", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/applications", applicationsRoutes);

module.exports = app;