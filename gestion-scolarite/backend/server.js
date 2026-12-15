const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const { initPool, closePool, executeQuery } = require('./config/db');
const authRoutes = require('./routes/auth.routes');
const adminRoutes = require('./routes/admin.routes');
const etudiantRoutes = require('./routes/etudiant.routes');

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());

// Read-only health check endpoint to verify API + Oracle DB connectivity
app.get('/api/health', async (req, res) => {
  try {
    const result = await executeQuery(
      `SELECT
         'OK' AS STATUS,
         USER AS DB_USER,
         SYS_CONTEXT('USERENV', 'CON_NAME') AS PDB_NAME
       FROM DUAL`
    );
    res.json({
      ok: true,
      api: 'Gestion de Scolarite API',
      database: result.rows[0],
    });
  } catch (err) {
    res.status(500).json({
      ok: false,
      message: 'Impossible de se connecter a la base Oracle.',
    });
  }
});

// Application routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/etudiant', etudiantRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    ok: false,
    message: 'Route introuvable.',
  });
});

// Global error handler (never expose passwords or internal stack traces)
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      ok: false,
      message: 'Corps JSON invalide.',
    });
  }
  return res.status(500).json({
    ok: false,
    message: 'Erreur interne du serveur.',
  });
});

async function startServer() {
  try {
    await initPool();
    console.log('Pool de connexions Oracle pret.');

    const server = app.listen(PORT, () => {
      console.log(`Serveur backend demarre sur http://localhost:${PORT}`);
    });

    const shutdown = async () => {
      console.log('Arret du serveur...');
      server.close(async () => {
        await closePool();
        process.exit(0);
      });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (err) {
    console.error('Echec du demarrage du serveur :', err.message);
    process.exit(1);
  }
}

startServer();
