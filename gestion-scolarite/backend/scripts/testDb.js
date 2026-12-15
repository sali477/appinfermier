const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const { initPool, closePool, executeQuery } = require('../config/db');

async function testConnection() {
  try {
    console.log('Initialisation du pool Oracle...');
    await initPool();

    const infoResult = await executeQuery(
      `SELECT
         USER AS CURRENT_USER,
         SYS_CONTEXT('USERENV', 'CON_NAME') AS PDB_NAME,
         TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS') AS SERVER_TIME
       FROM DUAL`
    );

    console.log('Connexion Oracle reussie :', infoResult.rows[0]);

    const tablesResult = await executeQuery(
      `SELECT TABLE_NAME
       FROM USER_TABLES
       ORDER BY TABLE_NAME`
    );

    console.log(
      'Tables detectees :',
      tablesResult.rows.map((r) => r.TABLE_NAME).join(', ')
    );
  } catch (err) {
    console.error('Erreur de connexion Oracle :', err.message);
    process.exitCode = 1;
  } finally {
    await closePool();
  }
}

testConnection();
