function parsePositiveInt(value) {
  const num = Number(value);
  if (!Number.isInteger(num) || num <= 0) {
    return null;
  }
  return num;
}

function cleanStr(value, maxLen) {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (maxLen && trimmed.length > maxLen) {
    return trimmed.slice(0, maxLen);
  }
  return trimmed;
}

function isValidEmail(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function isValidIsoDate(dateStr) {
  if (typeof dateStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr.trim())) {
    return false;
  }
  const d = new Date(`${dateStr.trim()}T00:00:00Z`);
  return !Number.isNaN(d.getTime());
}

function isValidAnneeUniv(annee) {
  return typeof annee === 'string' && /^\d{4}\/\d{4}$/.test(annee.trim());
}

module.exports = {
  parsePositiveInt,
  cleanStr,
  isValidEmail,
  isValidIsoDate,
  isValidAnneeUniv,
};
