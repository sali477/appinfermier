import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, LogOut, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function ChangePasswordPage() {
  const { user, changePassword, logout } = useAuth();
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isForced = Boolean(user?.mustChangePassword);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (newPassword !== confirmPassword) {
      setError('La confirmation du nouveau mot de passe ne correspond pas.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await changePassword(currentPassword, newPassword);
      setSuccess('Mot de passe mis à jour avec succès. Redirection...');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => {
        navigate(data.user.role === 'ADMIN' ? '/admin' : '/etudiant', {
          replace: true,
        });
      }, 800);
    } catch (err) {
      setError(err.message || 'Impossible de modifier le mot de passe.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem',
        background: 'var(--bg-app)',
      }}
    >
      <div className="auth-card" style={{ maxWidth: '480px' }}>
        <div className="auth-card-header">
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              color: isForced ? 'var(--warning)' : 'var(--primary)',
              fontWeight: 600,
              fontSize: '0.85rem',
              marginBottom: '0.5rem',
            }}
          >
            {isForced ? <ShieldAlert size={18} /> : <KeyRound size={18} />}
            <span>
              {isForced
                ? 'Première connexion — Action requise'
                : 'Sécurité du compte'}
            </span>
          </div>
          <h2>Changer votre mot de passe</h2>
          <p>
            Compte connecté :{' '}
            <strong>{user?.role === 'ADMIN' ? user?.username : user?.email}</strong>
          </p>
        </div>

        {isForced ? (
          <div className="alert alert-info">
            Vous devez remplacer votre mot de passe temporaire avant d&apos;accéder
            au portail.
          </div>
        ) : null}

        {error ? <div className="alert alert-error">{error}</div> : null}
        {success ? <div className="alert alert-success">{success}</div> : null}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="currentPassword">Mot de passe actuel</label>
            <input
              id="currentPassword"
              type="password"
              className="form-control"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="newPassword">Nouveau mot de passe</label>
            <input
              id="newPassword"
              type="password"
              className="form-control"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
            <small style={{ color: 'var(--text-light)', fontSize: '0.78rem' }}>
              Au moins 8 caractères avec majuscule, minuscule, chiffre et caractère spécial.
            </small>
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirmer le nouveau mot de passe</label>
            <input
              id="confirmPassword"
              type="password"
              className="form-control"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'flex', gap: '0.65rem', marginTop: '0.75rem' }}>
            {!isForced ? (
              <button
                type="button"
                className="btn btn-outline"
                onClick={() =>
                  navigate(user?.role === 'ADMIN' ? '/admin' : '/etudiant')
                }
              >
                Retour
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-outline"
                onClick={handleLogout}
              >
                <LogOut size={16} />
                <span>Déconnexion</span>
              </button>
            )}
            <button
              type="submit"
              className="btn btn-primary"
              style={{ flex: 1 }}
              disabled={submitting}
            >
              {submitting ? 'Enregistrement...' : 'Valider le nouveau mot de passe'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
