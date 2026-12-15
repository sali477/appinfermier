import { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  ClipboardCheck,
  GraduationCap,
  Layers,
  TrendingUp,
} from 'lucide-react';
import { apiRequest } from '../../api/client';
import { Layout } from '../../components/Layout';
import { StatCard } from '../../components/StatCard';

function DecisionDonut({ admis, rattrapage, ajourne }) {
  const total = admis + rattrapage + ajourne;
  if (total === 0) {
    return (
      <div className="state-box" style={{ padding: '1.5rem' }}>
        Aucun résultat calculé pour afficher la répartition.
      </div>
    );
  }

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const pctAdmis = admis / total;
  const pctRatt = rattrapage / total;
  const pctAjour = ajourne / total;

  const lenAdmis = pctAdmis * circumference;
  const lenRatt = pctRatt * circumference;
  const lenAjour = pctAjour * circumference;

  return (
    <div className="donut-wrap">
      <svg width="150" height="150" viewBox="0 0 150 150" aria-label="Répartition des décisions">
        <circle
          cx="75"
          cy="75"
          r={radius}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth="18"
        />
        {admis > 0 ? (
          <circle
            cx="75"
            cy="75"
            r={radius}
            fill="none"
            stroke="#16a34a"
            strokeWidth="18"
            strokeDasharray={`${lenAdmis} ${circumference}`}
            strokeDashoffset={0}
            transform="rotate(-90 75 75)"
          />
        ) : null}
        {rattrapage > 0 ? (
          <circle
            cx="75"
            cy="75"
            r={radius}
            fill="none"
            stroke="#d97706"
            strokeWidth="18"
            strokeDasharray={`${lenRatt} ${circumference}`}
            strokeDashoffset={-lenAdmis}
            transform="rotate(-90 75 75)"
          />
        ) : null}
        {ajourne > 0 ? (
          <circle
            cx="75"
            cy="75"
            r={radius}
            fill="none"
            stroke="#dc2626"
            strokeWidth="18"
            strokeDasharray={`${lenAjour} ${circumference}`}
            strokeDashoffset={-(lenAdmis + lenRatt)}
            transform="rotate(-90 75 75)"
          />
        ) : null}
        <text
          x="75"
          y="72"
          textAnchor="middle"
          fontSize="20"
          fontWeight="700"
          fill="#0f172a"
        >
          {total}
        </text>
        <text x="75" y="90" textAnchor="middle" fontSize="11" fill="#64748b">
          Résultats
        </text>
      </svg>

      <div className="donut-legend">
        <div className="legend-item">
          <span className="legend-label">
            <span className="legend-dot" style={{ background: '#16a34a' }} />
            Admis
          </span>
          <strong>
            {admis} ({Math.round(pctAdmis * 100)}%)
          </strong>
        </div>
        <div className="legend-item">
          <span className="legend-label">
            <span className="legend-dot" style={{ background: '#d97706' }} />
            Rattrapage
          </span>
          <strong>
            {rattrapage} ({Math.round(pctRatt * 100)}%)
          </strong>
        </div>
        <div className="legend-item">
          <span className="legend-label">
            <span className="legend-dot" style={{ background: '#dc2626' }} />
            Ajourné
          </span>
          <strong>
            {ajourne} ({Math.round(pctAjour * 100)}%)
          </strong>
        </div>
      </div>
    </div>
  );
}

export function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const res = await apiRequest('/admin/dashboard');
        if (active) setData(res);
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

  const stats = data?.stats;
  const globalSuccessRate =
    stats && stats.TOTAL_RESULTATS > 0
      ? ((stats.TOTAL_ADMIS / stats.TOTAL_RESULTATS) * 100).toFixed(1)
      : '0.0';

  return (
    <Layout title="Tableau de bord Administrateur">
      {error ? <div className="alert alert-error">{error}</div> : null}

      {loading ? (
        <div className="card">
          <div className="state-box">
            <div className="spinner" />
            <p>Chargement des statistiques académiques...</p>
          </div>
        </div>
      ) : stats ? (
        <>
          <div className="stats-grid">
            <StatCard
              label="Total Étudiants"
              value={stats.TOTAL_ETUDIANTS}
              sub={`${stats.INSCRIPTIONS_ACTIVES} inscriptions actives`}
              icon={GraduationCap}
              tone="blue"
            />
            <StatCard
              label="Filières"
              value={stats.TOTAL_FILIERES}
              sub={`${stats.TOTAL_SEMESTRES} semestres configurés`}
              icon={Layers}
              tone="teal"
            />
            <StatCard
              label="Modules"
              value={stats.TOTAL_MODULES}
              sub={`${stats.TOTAL_NOTES} notes enregistrées`}
              icon={BookOpen}
              tone="amber"
            />
            <StatCard
              label="Inscriptions"
              value={stats.TOTAL_INSCRIPTIONS}
              sub={`${stats.INSCRIPTIONS_ACTIVES} actives`}
              icon={ClipboardCheck}
              tone="blue"
            />
            <StatCard
              label="Taux de réussite global"
              value={`${globalSuccessRate}%`}
              sub={`${stats.TOTAL_ADMIS} admis sur ${stats.TOTAL_RESULTATS}`}
              icon={TrendingUp}
              tone="green"
            />
            <StatCard
              label="Résultats publiés"
              value={`${stats.RESULTATS_PUBLIES} / ${stats.TOTAL_RESULTATS}`}
              sub={`${stats.RESULTATS_NON_PUBLIES} en attente de publication`}
              icon={Award}
              tone="teal"
            />
          </div>

          <div className="charts-grid">
            <div className="card">
              <div className="card-header">
                <h3>Taux de réussite par filière</h3>
              </div>
              <div className="card-body">
                {data.tauxReussite.length === 0 ? (
                  <div className="state-box" style={{ padding: '1.25rem' }}>
                    Aucune donnée de filière disponible.
                  </div>
                ) : (
                  <div className="bar-chart-list">
                    {data.tauxReussite.map((row) => (
                      <div key={row.ID_FILIERE}>
                        <div className="bar-row-head">
                          <span>
                            <strong>{row.CODE_FILIERE}</strong> — {row.NOM_FILIERE}
                          </span>
                          <span>
                            <strong>{row.TAUX_REUSSITE}%</strong> ({row.TOTAL_ADMIS}/
                            {row.TOTAL_ETUDIANTS} admis)
                          </span>
                        </div>
                        <div className="bar-track">
                          <div
                            className="bar-fill"
                            style={{ width: `${Math.min(100, row.TAUX_REUSSITE)}%` }}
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
                <h3>Répartition des décisions</h3>
              </div>
              <div className="card-body">
                <DecisionDonut
                  admis={stats.TOTAL_ADMIS}
                  rattrapage={stats.TOTAL_RATTRAPAGE}
                  ajourne={stats.TOTAL_AJOURNES}
                />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3>Historique récent des modifications de notes</h3>
            </div>
            {data.recentHistorique.length === 0 ? (
              <div className="state-box">Aucune modification récente enregistrée.</div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Opération</th>
                      <th>Étudiant</th>
                      <th>Module</th>
                      <th>Ancienne note</th>
                      <th>Nouvelle note</th>
                      <th>Utilisateur DB</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentHistorique.map((h) => (
                      <tr key={h.ID_HISTORIQUE}>
                        <td>{h.DATE_MODIF}</td>
                        <td>
                          <span className="badge badge-info">{h.OPERATION}</span>
                        </td>
                        <td>
                          {h.ETUDIANT_NOM ? `${h.ETUDIANT_NOM} (${h.CNE})` : `Note #${h.ID_NOTE}`}
                        </td>
                        <td>{h.CODE_MODULE ? `${h.CODE_MODULE} — ${h.NOM_MODULE}` : '—'}</td>
                        <td>{h.ANCIENNE_VALEUR ?? '—'}</td>
                        <td>
                          <strong>{h.NOUVELLE_VALEUR ?? '—'}</strong>
                        </td>
                        <td>{h.UTILISATEUR}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      ) : null}
    </Layout>
  );
}
