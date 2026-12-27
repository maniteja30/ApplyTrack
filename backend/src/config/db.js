const mysql = require("mysql2/promise");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

const isProduction = process.env.NODE_ENV === "production";

const poolConfig = {
    // Keep calendar dates unchanged when the server serializes rows to JSON.
    dateStrings: ["DATE"],
    host: process.env.DB_HOST,
	user: process.env.DB_USER,
	password: process.env.DB_PASSWORD,
	database: process.env.DB_NAME,
	port: Number(process.env.DB_PORT || 3306),
	waitForConnections: true,
	connectionLimit: 10,
	queueLimit: 0
};

if (isProduction) {
    const caPath = process.env.DB_CA_PATH || path.join(__dirname, "../../certs/ca.pam");

	poolConfig.ssl = {
		ca: fs.readFileSync(caPath, "utf8"),
		rejectUnauthorized: true
	};
}

const pool = mysql.createPool(poolConfig);

module.exports = pool;