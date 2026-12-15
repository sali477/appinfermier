import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import { apiRequest } from '../../api/client';
import { Layout } from '../../components/Layout';

export function StudentProfilPage() {
  const [etudiant, setEtudiant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/etudiant/profil')
      .then((res) => setEtudiant(res.etudiant))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Layout title="Mon Profil">
      <div className="page-header">
        <div>
          <h2>Informations personnelles</h2>
          <p>Consultez vos coordonnées enregistrées auprès de la scolarité.</p>
        </div>
        <Link to="/changer-mot-de-passe" className="btn btn-outline">
          <KeyRound size={16} />
          <span>Modifier mon mot de passe</span>
        </Link>
      </div>

      {error ? <div className="alert alert-error">{error}</div> : null}

      <div className="card">
        <div className="card-body">
          {loading ? (
            <div className="state-box">
              <div className="spinner" />
              <p>Chargement de votre profil...</p>
            </div>
          ) : etudiant ? (
            <div className="info-grid">
              <div className="info-item">
                <div className="info-item-label">CNE</div>
                <div className="info-item-value">{etudiant.CNE}</div>
              </div>
              <div className="info-item">
                <div className="info-item-label">Nom</div>
                <div className="info-item-value">{etudiant.NOM}</div>
              </div>
              <div className="info-item">
                <div className="info-item-label">Prénom</div>
                <div className="info-item-value">{etudiant.PRENOM}</div>
              </div>
              <div className="info-item">
                <div className="info-item-label">Date de naissance</div>
                <div className="info-item-value">{etudiant.DATE_NAISSANCE}</div>
              </div>
              <div className="info-item">
                <div className="info-item-label">Email universitaire</div>
                <div className="info-item-value">{etudiant.EMAIL}</div>
              </div>
              <div className="info-item">
                <div className="info-item-label">Téléphone</div>
                <div className="info-item-value">{etudiant.TELEPHONE || 'Non renseigné'}</div>
              </div>
              <div className="info-item">
                <div className="info-item-label">Dossier créé le</div>
                <div className="info-item-value">{etudiant.DATE_CREATION}</div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </Layout>
  );
}
