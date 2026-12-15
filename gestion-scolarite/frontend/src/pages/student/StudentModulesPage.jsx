import { useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../../api/client';
import { Layout } from '../../components/Layout';

export function StudentModulesPage() {
  const [modules, setModules] = useState([]);
  const [semestreFilter, setSemestreFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/etudiant/modules')
      .then((res) => setModules(res.modules))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const semestres = useMemo(() => {
    const map = new Map();
    modules.forEach((m) => {
      if (!map.has(m.CODE_SEMESTRE)) {
        map.set(m.CODE_SEMESTRE, m.LIBELLE_SEMESTRE);
      }
    });
    return Array.from(map.entries());
  }, [modules]);

  const filtered = useMemo(() => {
    if (!semestreFilter) return modules;
    return modules.filter((m) => m.CODE_SEMESTRE === semestreFilter);
  }, [modules, semestreFilter]);

  return (
    <Layout title="Mes Modules">
      <div className="page-header">
        <div>
          <h2>Modules inscrits</h2>
          <p>Liste des modules rattachés à votre parcours académique.</p>
        </div>
      </div>

      {error ? <div className="alert alert-error">{error}</div> : null}

      <div className="card">
        <div className="card-body" style={{ paddingBottom: 0 }}>
          <div className="toolbar">
            <select
              className="form-control"
              style={{ width: 'auto', minWidth: '180px' }}
              value={semestreFilter}
              onChange={(e) => setSemestreFilter(e.target.value)}
            >
              <option value="">Tous les semestres</option>
              {semestres.map(([code, libelle]) => (
                <option key={code} value={code}>
                  {code} — {libelle}
                </option>
              ))}
            </select>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>
              {filtered.length} module(s)
            </span>
          </div>
        </div>

        {loading ? (
          <div className="state-box">
            <div className="spinner" />
            <p>Chargement de vos modules...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="state-box">Aucun module trouvé.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Année</th>
                  <th>Filière</th>
                  <th>Semestre</th>
                  <th>Code module</th>
                  <th>Intitulé du module</th>
                  <th>Coefficient</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((m) => (
                  <tr key={`${m.ID_INSCRIPTION}-${m.ID_MODULE}`}>
                    <td>{m.ANNEE_UNIV}</td>
                    <td>
                      <span className="badge badge-info">{m.CODE_FILIERE}</span>
                    </td>
                    <td>{m.CODE_SEMESTRE}</td>
                    <td>
                      <strong>{m.CODE_MODULE}</strong>
                    </td>
                    <td>{m.NOM_MODULE}</td>
                    <td>{m.COEFFICIENT}</td>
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
