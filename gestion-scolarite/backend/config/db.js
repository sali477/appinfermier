const oracledb = require('oracledb');

// Return rows as plain JavaScript objects instead of arrays
oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;

let pool = null;

/**
 * Initialize the Oracle connection pool using credentials from .env.
 */
async function initPool() {
  if (pool) {
    return pool;
  }

  const user = process.env.ORACLE_USER;
  const password = process.env.ORACLE_PASSWORD;
  const connectString = process.env.ORACLE_CONNECT_STRING;

  if (!user || !password || !connectString) {
    throw new Error(
      'Variables ORACLE_USER, ORACLE_PASSWORD ou ORACLE_CONNECT_STRING manquantes dans .env'
    );
  }

  pool = await oracledb.createPool({
    user,
    password,
    connectString,
    poolMin: 1,
    poolMax: 10,
    poolIncrement: 1,
  });

  return pool;
}

/**
 * Close the Oracle connection pool gracefully.
 */
async function closePool() {
  if (pool) {
    await pool.close(5);
    pool = null;
  }
}

/**
 * Get a connection from the pool (creating the pool if needed).
 */
async function getConnection() {
  if (!pool) {
    await initPool();
  }
  return pool.getConnection();
}

/**
 * Execute a SQL query safely with bind parameters and automatic connection cleanup.
 */
async function executeQuery(sql, binds = {}, options = {}) {
  let connection;
  try {
    connection = await getConnection();
    return await connection.execute(sql, binds, options);
  } finally {
    if (connection) {
      await connection.close();
    }
  }
}

module.exports = {
  oracledb,
  initPool,
  closePool,
  getConnection,
  executeQuery,
};
