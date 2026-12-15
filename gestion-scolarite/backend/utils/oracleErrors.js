/**
 * Map Oracle database errors to safe, user-friendly French HTTP responses
 * without exposing raw SQL or internal database details.
 */
function handleOracleError(res, err, fallbackMessage = 'Erreur lors de l operation.') {
  const errorNum = err && typeof err.errorNum === 'number' ? err.errorNum : null;

  if (errorNum === 1) {
    return res.status(409).json({
      ok: false,
      message: 'Un enregistrement avec ces valeurs uniques existe deja.',
    });
  }

  if (errorNum === 2291) {
    return res.status(400).json({
      ok: false,
      message: 'Reference invalide : l element parent associe est introuvable.',
    });
  }

  if (errorNum === 2292) {
    return res.status(409).json({
      ok: false,
      message:
        'Suppression impossible : cet element est utilise par d autres enregistrements.',
    });
  }

  if (errorNum === 2290) {
    return res.status(400).json({
      ok: false,
      message: 'Les donnees ne respectent pas les regles de validation.',
    });
  }

  if (errorNum && errorNum >= 20000 && errorNum <= 20999) {
    const cleanMsg = String(err.message || '')
      .split('\n')[0]
      .replace(/^ORA-\d+:\s*/, '')
      .trim();
    return res.status(400).json({
      ok: false,
      message: cleanMsg || 'Regle metier Oracle non respectee.',
    });
  }

  return res.status(500).json({
    ok: false,
    message: fallbackMessage,
  });
}

module.exports = { handleOracleError };
