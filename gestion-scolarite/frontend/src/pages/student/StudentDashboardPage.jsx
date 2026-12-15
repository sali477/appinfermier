import { useEffect, useState } from 'react';
import { Award, BookOpen, CheckCircle2, FileSpreadsheet } from 'lucide-react';
import { apiRequest } from '../../api/client';
import { Layout } from '../../components/Layout';
import { StatCard } from '../../components/StatCard';
import { DecisionBadge } from '../../components/StatusBadge';

export function StudentDashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const [dashRes, notesRes] = await Promise.all([
          apiRequest('/etudiant/dashboard'),
          apiRequest('/etudiant/notes'),
        ]);
        if (active) {
          setDashboard(dashRes);
          setNotes(notesRes.notes || []);
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const validatedCount = notes.filter((n) => Number(n.VALEUR_NOTE) >= 10).length;
  const avgGrades =
    notes.length > 0
      ? (
          notes.reduce((sum, n) => sum + Number(n.VALEUR_NOTE), 0) / notes.length
        ).toFixed(2)
      : '—';

  const activeInsc = dashboard?.inscriptions?.[0] || null;

  return (
    <Layout title="Mon Tableau de bord">
      {error ? <div className="alert alert-error">{error}</div> : null}

      {loading ? (
        <div className="card">
          <div className="state-box">
            <div className="spinner" />
            <p>Chargement de votre espace étudiant...</p>
          </div>
        </div>
      ) : dashboard ? (
        <>
          <div className="page-header">
            <div>
              <h2>
                Bonjour, {dashboard.etudiant.PRENOM} {dashboard.etudiant.NOM}
              </h2>
              <p>
                {activeInsc
                  ? `Filière : ${activeInsc.CODE_FILIERE} — ${activeInsc.NOM_FILIERE} (${activeInsc.ANNEE_UNIV})`
                  : 'Aucune inscription enregistrée'}
              </p>
            </div>
          </div>

          <div className="stats-grid">
            <StatCard
              label="Modules inscrits"
              value={dashboard.stats.NB_MODULES}
              sub="Sur vos inscriptions actives"
              icon={BookOpen}
              tone="blue"
            />
            <StatCard
              label="Notes saisies"
              value={dashboard.stats.NB_NOTES}
              sub={`${validatedCount} note(s) >= 10/20`}
              icon={FileSpreadsheet}
              tone="teal"
            />
            <StatCard
              label="Moyenne des notes"
              value={avgGrades === '—' ? '—' : `${avgGrades} / 20`}
              sub="Calculée sur les notes saisies"
              icon={CheckCircle2}
              tone="green"
            />
            <StatCard
              label="Résultats publiés"
              value={dashboard.stats.NB_RESULTATS_PUBLIES}
              sub="Visible(s) uniquement après publication"
              icon={Award}
              tone="amber"
            />
          </div>

          <div className="charts-grid">
            <div className="card">
              <div className="card-header">
                <h3>Progression par module (Notes / 20)</h3>
              </div>
              <div className="card-body">
                {notes.length === 0 ? (
                  <div className="state-box" style={{ padding: '1.25rem' }}>
                    Aucune note enregistrée pour le moment.
                  </div>
                ) : (
                  <div className="bar-chart-list">
                    {notes.slice(0, 8).map((n) => (
                      <div key={n.ID_NOTE}>
                        <div className="bar-row-head">
                          <span>
                            <strong>{n.CODE_MODULE}</strong> ({n.CODE_SEMESTRE})
                          </span>
                          <span>
                            <strong>{n.VALEUR_NOTE} / 20</strong>
                          </span>
                        </div>
                        <div className="bar-track">
                          <div
                            className="bar-fill"
                            style={{
                              width: `${Math.min(100, (Number(n.VALEUR_NOTE) / 20) * 100)}%`,
                              background:
                                Number(n.VALEUR_NOTE) >= 10
                                  ? 'linear-gradient(90deg, #60a5fa, #38bdf8)'
                                  : 'linear-gradient(90deg, #dc2626, #f59e0b)',
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h3>Résultats officiels publiés</h3>
              </div>
              <div className="card-body">
                {dashboard.resultatsPublies.length === 0 ? (
                  <div className="state-box" style={{ padding: '1.5rem' }}>
                    Aucun résultat publié pour le moment.
                  </div>
                ) : (
                  <div style={{ display: 'grid', gap: '1rem' }}>
                    {dashboard.resultatsPublies.map((r) => (
                      <div
                        key={r.ID_RESULTAT}
                        style={{
                          padding: '1rem',
                          border: '1px solid var(--border)',
                          borderRadius: 'var(--radius-sm)',
                          background: '#f8fbff',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: '0.5rem',
                          }}
                        >
                          <strong>
                            {r.CODE_FILIERE} — {r.ANNEE_UNIV}
                          </strong>
                          <DecisionBadge decision={r.DECISION} />
                        </div>
                        <div className="info-grid">
                          <div>
                            <div className="info-item-label">Moyenne générale</div>
                            <div className="info-item-value">{r.MOYENNE} / 20</div>
                          </div>
                          <div>
                            <div className="info-item-label">Modules validés</div>
                            <div className="info-item-value">{r.NB_MODULES_VALIDES}</div>
                          </div>
                          <div>
                            <div className="info-item-label">Classement</div>
                            <div className="info-item-value">
                              {r.RANG ? `#${r.RANG}` : '—'}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      ) : null}
    </Layout>
  );
}
