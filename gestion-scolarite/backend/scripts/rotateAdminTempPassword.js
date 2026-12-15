const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const { initPool, closePool, getConnection } = require('../config/db');

const BCRYPT_ROUNDS = 12;
const CRED_FILE = path.resolve(__dirname, '../.initial-credentials.json');
const TEMP_FILE = path.resolve(__dirname, '../.initial-credentials.json.tmp');

function generateStrongPassword(length = 16) {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const digits = '23456789';
  const symbols = '@#$%!&*?';
  const all = upper + lower + digits + symbols;

  const chars = [
    upper[crypto.randomInt(upper.length)],
    lower[crypto.randomInt(lower.length)],
    digits[crypto.randomInt(digits.length)],
    symbols[crypto.randomInt(symbols.length)],
  ];

  for (let i = chars.length; i < length; i += 1) {
    chars.push(all[crypto.randomInt(all.length)]);
  }

  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = crypto.randomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  return chars.join('');
}

async function rotateAdminTempPassword() {
  let connection;
  try {
    await initPool();
    connection = await getConnection();

    const adminRes = await connection.execute(
      `SELECT u.ID_USER, u.USERNAME, u.ROLE
       FROM UTILISATEURS u
       WHERE u.ROLE = 'ADMIN' AND UPPER(u.USERNAME) = 'ADMIN'`
    );

    if (adminRes.rows.length !== 1) {
      throw new Error('Compte ADMIN introuvable dans UTILISATEURS.');
    }

    const admin = adminRes.rows[0];
    const newTempPassword = generateStrongPassword(16);
    const newHash = await bcrypt.hash(newTempPassword, BCRYPT_ROUNDS);

    const updateRes = await connection.execute(
      `UPDATE AUTH_CREDENTIALS
       SET PASSWORD_HASH = :passwordHash,
           MUST_CHANGE_PWD = 'O',
           UPDATED_AT = SYSDATE
       WHERE ID_USER = :idUser`,
      {
        passwordHash: newHash,
        idUser: admin.ID_USER,
      },
      { autoCommit: false }
    );

    if (updateRes.rowsAffected !== 1) {
      throw new Error('Aucune ligne mise a jour dans AUTH_CREDENTIALS pour ADMIN.');
    }

    if (!fs.existsSync(CRED_FILE)) {
      throw new Error('Le fichier .initial-credentials.json est introuvable.');
    }

    const parsed = JSON.parse(fs.readFileSync(CRED_FILE, 'utf8'));
    if (!Array.isArray(parsed.users)) {
      throw new Error('Format invalide dans .initial-credentials.json.');
    }

    let updatedFileEntry = false;
    parsed.generatedAt = new Date().toISOString();
    parsed.users = parsed.users.map((entry) => {
      if (entry.idUser === admin.ID_USER) {
        updatedFileEntry = true;
        return {
          ...entry,
          temporaryPassword: newTempPassword,
          mustChangePassword: true,
        };
      }
      return entry;
    });

    if (!updatedFileEntry) {
      parsed.users.unshift({
        idUser: admin.ID_USER,
        username: admin.USERNAME,
        cne: null,
        role: admin.ROLE,
        loginIdentifier: admin.USERNAME,
        temporaryPassword: newTempPassword,
        mustChangePassword: true,
      });
    }

    fs.writeFileSync(TEMP_FILE, JSON.stringify(parsed, null, 2), { encoding: 'utf8' });
    const verifyParsed = JSON.parse(fs.readFileSync(TEMP_FILE, 'utf8'));
    const verifyAdmin = verifyParsed.users.find((u) => u.idUser === admin.ID_USER);
    if (!verifyAdmin || verifyAdmin.temporaryPassword !== newTempPassword) {
      throw new Error('Verification du fichier .initial-credentials.json echouee.');
    }

    fs.renameSync(TEMP_FILE, CRED_FILE);
    await connection.commit();

    console.log(
      'Nouveau mot de passe temporaire ADMIN genere, hashe dans AUTH_CREDENTIALS et sauvegarde dans .initial-credentials.json.'
    );
  } catch (err) {
    if (fs.existsSync(TEMP_FILE)) {
      try {
        fs.unlinkSync(TEMP_FILE);
      } catch (_) {
        // Ignore
      }
    }
    if (connection) {
      try {
        await connection.rollback();
      } catch (_) {
        // Ignore
      }
    }
    console.error('Erreur lors de la rotation du mot de passe ADMIN :', err.message);
    process.exitCode = 1;
  } finally {
    if (connection) {
      await connection.close();
    }
    await closePool();
  }
}

rotateAdminTempPassword();
