import { useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../../api/client';
import { Layout } from '../../components/Layout';
import { SessionBadge } from '../../components/StatusBadge';

export function StudentNotesPage() {
  const [notes, setNotes] = useState([]);
  const [semestreFilter, setSemestreFilter] = useState('');
  const [sessionFilter, setSessionFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/etudiant/notes')
      .then((res) => setNotes(res.notes))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const semestres = useMemo(() => {
    const set = new Set(notes.map((n) => n.CODE_SEMESTRE));
    return Array.from(set);
  }, [notes]);

  const filtered = useMemo(() => {
    return notes.filter((n) => {
      if (semestreFilter && n.CODE_SEMESTRE !== semestreFilter) return false;
      if (sessionFilter && n.SESSION_EVAL !== sessionFilter) return false;
      return true;
    });
  }, [notes, semestreFilter, sessionFilter]);

  return (
    <Layout title="Mes Notes">
      <div className="page-header">
        <div>
          <h2>Relevé de mes notes</h2>
          <p>Consultez vos notes par semestre, module et session d&apos;évaluation.</p>
        </div>
      </div>

      {error ? <div className="alert alert-error">{error}</div> : null}

      <div className="card">
        <div className="card-body" style={{ paddingBottom: 0 }}>
          <div className="toolbar">
            <select
              className="form-control"
              style={{ width: 'auto', minWidth: '160px' }}
              value={semestreFilter}
              onChange={(e) => setSemestreFilter(e.target.value)}
            >
              <option value="">Tous les semestres</option>
              {semestres.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>

            <select
              className="form-control"
              style={{ width: 'auto', minWidth: '160px' }}
              value={sessionFilter}
              onChange={(e) => setSessionFilter(e.target.value)}
            >
              <option value="">Toutes sessions</option>
              <option value="NORMALE">Normale</option>
              <option value="RATTRAPAGE">Rattrapage</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="state-box">
            <div className="spinner" />
            <p>Chargement de vos notes...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="state-box">Aucune note disponible.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Semestre</th>
                  <th>Module</th>
                  <th>Coefficient</th>
                  <th>Session</th>
                  <th>Note / 20</th>
                  <th>Appréciation</th>
                  <th>Date saisie</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((n) => {
                  const validated = Number(n.VALEUR_NOTE) >= 10;
                  return (
                    <tr key={n.ID_NOTE}>
                      <td>{n.CODE_SEMESTRE}</td>
                      <td>
                        <strong>{n.CODE_MODULE}</strong> — {n.NOM_MODULE}
                      </td>
                      <td>{n.COEFFICIENT}</td>
                      <td>
                        <SessionBadge session={n.SESSION_EVAL} />
                      </td>
                      <td>
                        <strong>{n.VALEUR_NOTE} / 20</strong>
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            validated ? 'badge-success' : 'badge-danger'
                          }`}
                        >
                          {validated ? 'Validé' : 'Non validé'}
                        </span>
                      </td>
                      <td>{n.DATE_SAISIE}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
}
