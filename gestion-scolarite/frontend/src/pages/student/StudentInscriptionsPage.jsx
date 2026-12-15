import { useEffect, useState } from 'react';
import { apiRequest } from '../../api/client';
import { Layout } from '../../components/Layout';
import { StatutBadge } from '../../components/StatusBadge';

export function StudentInscriptionsPage() {
  const [inscriptions, setInscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/etudiant/inscriptions')
      .then((res) => setInscriptions(res.inscriptions))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Layout title="Mes Inscriptions">
      <div className="page-header">
        <div>
          <h2>Historique de mes inscriptions</h2>
          <p>Vos inscriptions administratives par année universitaire et filière.</p>
        </div>
      </div>

      {error ? <div className="alert alert-error">{error}</div> : null}

      <div className="card">
        {loading ? (
          <div className="state-box">
            <div className="spinner" />
            <p>Chargement de vos inscriptions...</p>
          </div>
        ) : inscriptions.length === 0 ? (
          <div className="state-box">Aucune inscription enregistrée.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Année universitaire</th>
                  <th>Code filière</th>
                  <th>Filière</th>
                  <th>Description</th>
                  <th>Date d&apos;inscription</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                {inscriptions.map((i) => (
                  <tr key={i.ID_INSCRIPTION}>
                    <td>
                      <strong>{i.ANNEE_UNIV}</strong>
                    </td>
                    <td>
                      <span className="badge badge-info">{i.CODE_FILIERE}</span>
                    </td>
                    <td>{i.NOM_FILIERE}</td>
                    <td style={{ color: 'var(--text-muted)' }}>
                      {i.DESCRIPTION || '—'}
                    </td>
                    <td>{i.DATE_INSCRIPTION}</td>
                    <td>
                      <StatutBadge statut={i.STATUT} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
}
