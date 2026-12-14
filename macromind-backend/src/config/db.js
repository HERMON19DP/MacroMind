const { Pool } = require("pg");
const env = require("./env");

const pool = new Pool({
  connectionString: env.DATABASE_URL,

  // Keep each serverless instance's connection usage small.
  max: 2,

  // Release idle connections after 10 seconds.
  idleTimeoutMillis: 10_000,

  // Avoid requests waiting indefinitely for a connection.
  connectionTimeoutMillis: 5_000,
});

pool.on("connect", () => {
  console.log("✅ PostgreSQL Connected");
});

pool.on("error", (err) => {
  console.error("❌ PostgreSQL Pool Error:", err);
});

module.exports = pool;
