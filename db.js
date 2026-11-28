// MySQL connection pool. Settings come from the .env file.
require('dotenv').config();
const mysql = require('mysql2/promise');

module.exports = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'pheonix_gym',
  dateStrings: true,        // return DATE / DATETIME as plain text like 2026-11-28
  connectionLimit: 10
});
