import { useEffect, useState } from 'react';
import { Award } from 'lucide-react';
import { apiRequest } from '../../api/client';
import { Layout } from '../../components/Layout';
import { DecisionBadge } from '../../components/StatusBadge';

export function StudentResultatsPage() {
  const [resultats, setResultats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/etudiant/resultats')
      .then((res) => setResultats(res.resultats))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Layout title="Mes Résultats">
      <div className="page-header">
        <div>
          <h2>Résultats publiés</h2>
          <p>
            Seuls les résultats officiellement publiés par l&apos;administration
            sont affichés ici.
          </p>
        </div>
      </div>

      {error ? <div className="alert alert-error">{error}</div> : null}

      <div className="card">
        {loading ? (
          <div className="state-box">
            <div className="spinner" />
            <p>Chargement de vos résultats...</p>
          </div>
        ) : resultats.length === 0 ? (
          <div className="state-box">
            <Award size={36} style={{ color: 'var(--text-light)', marginBottom: '0.6rem' }} />
            <p>
              <strong>Aucun résultat publié pour le moment.</strong>
            </p>
            <p style={{ fontSize: '0.86rem', marginTop: '0.35rem' }}>
              Votre résultat apparaîtra dès sa publication par la scolarité.
            </p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Année universitaire</th>
                  <th>Filière</th>
                  <th>Moyenne générale</th>
                  <th>Modules validés</th>
                  <th>Rang</th>
                  <th>Décision</th>
                  <th>Date de calcul</th>
                </tr>
              </thead>
              <tbody>
                {resultats.map((r) => (
                  <tr key={r.ID_RESULTAT}>
                    <td>
                      <strong>{r.ANNEE_UNIV}</strong>
                    </td>
                    <td>
                      <span className="badge badge-info">{r.CODE_FILIERE}</span>{' '}
                      {r.NOM_FILIERE}
                    </td>
                    <td>
                      <strong>{r.MOYENNE} / 20</strong>
                    </td>
                    <td>{r.NB_MODULES_VALIDES}</td>
                    <td>
                      <strong>{r.RANG ? `#${r.RANG}` : '—'}</strong>
                    </td>
                    <td>
                      <DecisionBadge decision={r.DECISION} />
                    </td>
                    <td>{r.DATE_CALCUL}</td>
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
