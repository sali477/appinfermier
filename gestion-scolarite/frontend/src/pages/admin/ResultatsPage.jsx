import { useCallback, useEffect, useState } from 'react';
import { Calculator, Eye, EyeOff, Search } from 'lucide-react';
import { apiRequest } from '../../api/client';
import { Layout } from '../../components/Layout';
import { DecisionBadge, PublieBadge } from '../../components/StatusBadge';

export function ResultatsPage() {
  const [resultats, setResultats] = useState([]);
  const [filieres, setFilieres] = useState([]);

  const [search, setSearch] = useState('');
  const [filterFiliere, setFilterFiliere] = useState('');
  const [filterDecision, setFilterDecision] = useState('');
  const [filterPublie, setFilterPublie] = useState('');

  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [togglingId, setTogglingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    apiRequest('/admin/filieres')
      .then((res) => setFilieres(res.filieres))
      .catch((err) => setError(err.message));
  }, []);

  const loadResultats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (filterFiliere) params.set('idFiliere', filterFiliere);
      if (filterDecision) params.set('decision', filterDecision);
      if (filterPublie) params.set('publie', filterPublie);
      const qs = params.toString() ? `?${params.toString()}` : '';
      const res = await apiRequest(`/admin/resultats${qs}`);
      setResultats(res.resultats);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, filterFiliere, filterDecision, filterPublie]);

  useEffect(() => {
    const timer = setTimeout(loadResultats, 200);
    return () => clearTimeout(timer);
  }, [loadResultats]);

  async function handleGenerer() {
    setGenerating(true);
    setError('');
    setSuccess('');
    try {
      const res = await apiRequest('/admin/resultats/generer', {
        method: 'POST',
        body: JSON.stringify({}),
      });
      setSuccess(res.message);
      await loadResultats();
    } catch (err) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  }

  async function handleTogglePublish(resRow) {
    const nextPublie = resRow.PUBLIE === 'O' ? 'N' : 'O';
    setTogglingId(resRow.ID_RESULTAT);
    setError('');
    try {
      const res = await apiRequest(`/admin/resultats/${resRow.ID_RESULTAT}/publish`, {
        method: 'PATCH',
        body: JSON.stringify({ publie: nextPublie }),
      });
      setSuccess(res.message);
      setResultats((prev) =>
        prev.map((item) =>
          item.ID_RESULTAT === resRow.ID_RESULTAT
            ? { ...item, PUBLIE: res.resultat.PUBLIE }
            : item
        )
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setTogglingId(null);
    }
  }

  return (
    <Layout title="Résultats & Classements">
      <div className="page-header">
        <div>
          <h2>Résultats académiques</h2>
          <p>
            Calculez les moyennes, consultez le classement par filière et publiez
            les résultats individuellement aux étudiants.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-teal"
          onClick={handleGenerer}
          disabled={generating}
        >
          <Calculator size={18} />
          <span>{generating ? 'Calcul en cours...' : 'Générer / Recalculer'}</span>
        </button>
      </div>

      {error ? <div className="alert alert-error">{error}</div> : null}
      {success ? (
        <div className="alert alert-success">
          <span>{success}</span>
          <button type="button" className="icon-btn" onClick={() => setSuccess('')}>
            ×
          </button>
        </div>
      ) : null}

      <div className="card">
        <div className="card-body" style={{ paddingBottom: 0 }}>
          <div className="toolbar">
            <div className="search-box">
              <Search size={16} />
              <input
                type="text"
                placeholder="Rechercher par CNE, nom ou prénom..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="form-control"
              style={{ width: 'auto', minWidth: '170px' }}
              value={filterFiliere}
              onChange={(e) => setFilterFiliere(e.target.value)}
            >
              <option value="">Toutes filières</option>
              {filieres.map((f) => (
                <option key={f.ID_FILIERE} value={f.ID_FILIERE}>
                  {f.CODE_FILIERE} — {f.NOM_FILIERE}
                </option>
              ))}
            </select>

            <select
              className="form-control"
              style={{ width: 'auto', minWidth: '150px' }}
              value={filterDecision}
              onChange={(e) => setFilterDecision(e.target.value)}
            >
              <option value="">Toutes décisions</option>
              <option value="ADMIS">Admis</option>
              <option value="RATTRAPAGE">Rattrapage</option>
              <option value="AJOURNE">Ajourné</option>
            </select>

            <select
              className="form-control"
              style={{ width: 'auto', minWidth: '150px' }}
              value={filterPublie}
              onChange={(e) => setFilterPublie(e.target.value)}
            >
              <option value="">Toutes publications</option>
              <option value="O">Publiés</option>
              <option value="N">Masqués</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="state-box">
            <div className="spinner" />
            <p>Chargement des résultats...</p>
          </div>
        ) : resultats.length === 0 ? (
          <div className="state-box">Aucun résultat trouvé.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Rang</th>
                  <th>CNE</th>
                  <th>Étudiant</th>
                  <th>Filière</th>
                  <th>Année</th>
                  <th>Moyenne</th>
                  <th>Modules validés</th>
                  <th>Décision</th>
                  <th>Statut</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {resultats.map((r) => (
                  <tr key={r.ID_RESULTAT}>
                    <td>
                      <strong>{r.RANG ? `#${r.RANG}` : '—'}</strong>
                    </td>
                    <td>{r.CNE}</td>
                    <td>
                      {r.NOM} {r.PRENOM}
                    </td>
                    <td>
                      <span className="badge badge-info">{r.CODE_FILIERE}</span>
                    </td>
                    <td>{r.ANNEE_UNIV}</td>
                    <td>
                      <strong>{r.MOYENNE !== null ? `${r.MOYENNE} / 20` : '—'}</strong>
                    </td>
                    <td>{r.NB_MODULES_VALIDES}</td>
                    <td>
                      <DecisionBadge decision={r.DECISION} />
                    </td>
                    <td>
                      <PublieBadge publie={r.PUBLIE} />
                    </td>
                    <td>
                      <button
                        type="button"
                        className={`btn btn-sm ${
                          r.PUBLIE === 'O' ? 'btn-outline' : 'btn-primary'
                        }`}
                        disabled={togglingId === r.ID_RESULTAT}
                        onClick={() => handleTogglePublish(r)}
                      >
                        {r.PUBLIE === 'O' ? (
                          <>
                            <EyeOff size={14} />
                            <span>Masquer</span>
                          </>
                        ) : (
                          <>
                            <Eye size={14} />
                            <span>Publier</span>
                          </>
                        )}
                      </button>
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
