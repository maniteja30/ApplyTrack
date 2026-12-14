const express = require("express");
const healthRoutes = require("./routes/health.routes.js");
const authRoutes = require("./routes/auth.routes.js");

const app = express();

app.use(express.json());
app.use("/api", healthRoutes);
app.use("/api/auth", authRoutes);

module.exports = app;