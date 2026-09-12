/**
 * Single Admin Configuration Reference
 * Configured via ADMIN_USERNAME and ADMIN_CODE in backend/.env
 */
const getSingleAdminCredentials = () => {
  return {
    username: (process.env.ADMIN_USERNAME || 'admin').trim(),
    code: (process.env.ADMIN_CODE || 'ADMIN2026').trim()
  };
};

module.exports = {
  getSingleAdminCredentials
};
