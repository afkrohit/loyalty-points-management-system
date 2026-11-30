// ============================================================
// config/db.js - MySQL Connection Pool Configuration
// Uses mysql2 with connection pooling and parameterized queries
// ============================================================

require('dotenv').config();
const mysql = require('mysql2');

// Create a connection pool.
// A pool reuses database connections instead of opening a new
// connection for every request, which is much faster.
const pool = mysql.createPool({
  host:               process.env.DB_HOST     || 'localhost',
  port:               parseInt(process.env.DB_PORT) || 3306,
  user:               process.env.DB_USER     || 'root',
  password:           process.env.DB_PASSWORD || '',
  database:           process.env.DB_NAME     || 'loyalty_db',
  waitForConnections: true,
  connectionLimit:    10,    // max simultaneous connections
  queueLimit:         0,     // unlimited queue
  charset:            'utf8mb4',
  timezone:           '+05:30'  // IST
});

// Convert pool to use Promises so we can use async/await
const promisePool = pool.promise();

// Test the connection when the server starts
pool.getConnection((err, connection) => {
  if (err) {
    console.error('❌ Database connection failed:', err.message);
    console.error('   Please check your .env file and make sure MySQL is running.');
    return;
  }
  console.log('✅ Connected to MySQL database:', process.env.DB_NAME);
  connection.release(); // Release connection back to pool
});

module.exports = promisePool;
