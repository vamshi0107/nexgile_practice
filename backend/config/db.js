const mysql = require("mysql2/promise");
require("dotenv").config();

// Connection pool: reuses connections instead of opening one per request
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  dataStrings: true,
});

module.exports = pool;
