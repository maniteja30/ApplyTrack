const mysql = require("mysql2/promise");
const { dbPort, ssl } = require("./runtime");

const poolConfig = {
    // Keep calendar dates unchanged when the server serializes rows to JSON.
    dateStrings: ["DATE"],
    host: process.env.DB_HOST,
	user: process.env.DB_USER,
	password: process.env.DB_PASSWORD,
	database: process.env.DB_NAME,
	port: dbPort,
	waitForConnections: true,
	connectionLimit: 10,
	queueLimit: 0
};

if (ssl) poolConfig.ssl = ssl;

const pool = mysql.createPool(poolConfig);

module.exports = pool;