import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { GraduationCap, Lock, ShieldCheck, UserCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    if (user.mustChangePassword) {
      return <Navigate to="/changer-mot-de-passe" replace />;
    }
    return <Navigate to={user.role === 'ADMIN' ? '/admin' : '/etudiant'} replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!identifier.trim() || !password) {
      setError('Veuillez saisir votre identifiant et votre mot de passe.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await login(identifier.trim(), password);
      if (data.mustChangePassword) {
        navigate('/changer-mot-de-passe', { replace: true });
      } else {
        navigate(data.user.role === 'ADMIN' ? '/admin' : '/etudiant', {
          replace: true,
        });
      }
    } catch (err) {
      setError(err.message || 'Identifiant ou mot de passe incorrect.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <section className="auth-hero">
        <div className="auth-hero-badge">
          <GraduationCap size={18} />
          <span>Plateforme Universitaire</span>
        </div>
        <h1>Gestion de Scolarité</h1>
        <p>
          Portail académique unifié pour le suivi des inscriptions, des modules,
          des notes et de la publication des résultats sur Oracle Database 21c.
        </p>

        <div className="auth-highlights">
          <div className="auth-highlight-item">
            <ShieldCheck size={20} color="#0284c7" />
            <span>Espace Administrateur : pilotage complet et publication individuelle</span>
          </div>
          <div className="auth-highlight-item">
            <UserCheck size={20} color="#0d9488" />
            <span>Espace Étudiant : consultation sécurisée des notes et résultats publiés</span>
          </div>
          <div className="auth-highlight-item">
            <Lock size={20} color="#d97706" />
            <span>Authentification sécurisée avec changement obligatoire à la 1ʳᵉ connexion</span>
          </div>
        </div>
      </section>

      <section className="auth-form-container">
        <div className="auth-card">
          <div className="auth-card-header">
            <h2>Connexion au portail</h2>
            <p>Accédez à votre espace Administrateur ou Étudiant.</p>
          </div>

          <div className="auth-hint-box">
            <strong>Administrateur :</strong> utilisez l&apos;identifiant <code>ADMIN</code>.
            <br />
            <strong>Étudiant :</strong> utilisez votre adresse email universitaire.
          </div>

          {error ? <div className="alert alert-error">{error}</div> : null}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="identifier">Identifiant ou Email</label>
              <input
                id="identifier"
                type="text"
                className="form-control"
                placeholder="ADMIN ou prenom.nom@etu.fpl.ma"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                autoComplete="username"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Mot de passe</label>
              <input
                id="password"
                type="password"
                className="form-control"
                placeholder="Entrez votre mot de passe"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '0.72rem', marginTop: '0.35rem' }}
              disabled={submitting}
            >
              {submitting ? 'Connexion en cours...' : 'Se connecter'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
