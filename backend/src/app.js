const express = require("express");

const healthRoutes = require("./routes/health.routes.js");

const app = express();

app.use(express.json());

app.use("/api", healthRoutes);

module.exports = app;