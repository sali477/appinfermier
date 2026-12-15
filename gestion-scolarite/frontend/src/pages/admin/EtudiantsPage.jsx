import { useCallback, useEffect, useState } from 'react';
import { Eye, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { apiRequest } from '../../api/client';
import { Layout } from '../../components/Layout';
import { ConfirmModal, Modal } from '../../components/Modal';
import { DecisionBadge, PublieBadge, SessionBadge, StatutBadge } from '../../components/StatusBadge';

const EMPTY_FORM = {
  cne: '',
  nom: '',
  prenom: '',
  dateNaissance: '',
  email: '',
  telephone: '',
};

export function EtudiantsPage() {
  const [etudiants, setEtudiants] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [detailData, setDetailData] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadEtudiants = useCallback(async (query = '') => {
    setLoading(true);
    setError('');
    try {
      const qs = query.trim() ? `?search=${encodeURIComponent(query.trim())}` : '';
      const res = await apiRequest(`/admin/etudiants${qs}`);
      setEtudiants(res.etudiants);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadEtudiants(search);
    }, 250);
    return () => clearTimeout(timer);
  }, [search, loadEtudiants]);

  function openCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setFormModalOpen(true);
  }

  function openEdit(etu) {
    setEditingId(etu.ID_ETUDIANT);
    setForm({
      cne: etu.CNE || '',
      nom: etu.NOM || '',
      prenom: etu.PRENOM || '',
      dateNaissance: etu.DATE_NAISSANCE || '',
      email: etu.EMAIL || '',
      telephone: etu.TELEPHONE || '',
    });
    setFormError('');
    setFormModalOpen(true);
  }

  async function openDetail(id) {
    setDetailOpen(true);
    setDetailLoading(true);
    setDetailData(null);
    try {
      const res = await apiRequest(`/admin/etudiants/${id}`);
      setDetailData(res);
    } catch (err) {
      setError(err.message);
      setDetailOpen(false);
    } finally {
      setDetailLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      if (editingId) {
        const res = await apiRequest(`/admin/etudiants/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(form),
        });
        setSuccess(res.message);
      } else {
        const res = await apiRequest('/admin/etudiants', {
          method: 'POST',
          body: JSON.stringify(form),
        });
        setSuccess(res.message);
      }
      setFormModalOpen(false);
      await loadEtudiants(search);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setError('');
    try {
      const res = await apiRequest(`/admin/etudiants/${deleteTarget.ID_ETUDIANT}`, {
        method: 'DELETE',
      });
      setSuccess(res.message);
      setDeleteTarget(null);
      await loadEtudiants(search);
    } catch (err) {
      setError(err.message);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Layout title="Gestion des Étudiants">
      <div className="page-header">
        <div>
          <h2>Étudiants</h2>
          <p>Consultez, ajoutez, modifiez et suivez les dossiers étudiants.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <Plus size={18} />
          <span>Nouvel étudiant</span>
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
                placeholder="Rechercher par CNE, nom, prénom ou email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>
              {etudiants.length} étudiant(s)
            </span>
          </div>
        </div>

        {loading ? (
          <div className="state-box">
            <div className="spinner" />
            <p>Chargement des étudiants...</p>
          </div>
        ) : etudiants.length === 0 ? (
          <div className="state-box">Aucun étudiant trouvé.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>CNE</th>
                  <th>Nom & Prénom</th>
                  <th>Email</th>
                  <th>Naissance</th>
                  <th>Téléphone</th>
                  <th>Inscriptions</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {etudiants.map((etu) => (
                  <tr key={etu.ID_ETUDIANT}>
                    <td>
                      <strong>{etu.CNE}</strong>
                    </td>
                    <td>
                      {etu.NOM} {etu.PRENOM}
                    </td>
                    <td>{etu.EMAIL}</td>
                    <td>{etu.DATE_NAISSANCE}</td>
                    <td>{etu.TELEPHONE || '—'}</td>
                    <td>
                      <span className="badge badge-info">{etu.NB_INSCRIPTIONS}</span>
                    </td>
                    <td>
                      <div className="actions-cell">
                        <button
                          type="button"
                          className="icon-btn"
                          title="Voir la fiche complète"
                          onClick={() => openDetail(etu.ID_ETUDIANT)}
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          title="Modifier"
                          onClick={() => openEdit(etu)}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn danger"
                          title="Supprimer"
                          onClick={() => setDeleteTarget(etu)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      <Modal
        open={formModalOpen}
        title={editingId ? 'Modifier un étudiant' : 'Ajouter un étudiant'}
        onClose={() => setFormModalOpen(false)}
      >
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {formError ? <div className="alert alert-error">{formError}</div> : null}
            <div className="form-grid-2">
              <div className="form-group">
                <label>CNE *</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.cne}
                  onChange={(e) => setForm({ ...form, cne: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Date de naissance *</label>
                <input
                  type="date"
                  className="form-control"
                  value={form.dateNaissance}
                  onChange={(e) => setForm({ ...form, dateNaissance: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="form-grid-2">
              <div className="form-group">
                <label>Nom *</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.nom}
                  onChange={(e) => setForm({ ...form, nom: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Prénom *</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.prenom}
                  onChange={(e) => setForm({ ...form, prenom: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="form-grid-2">
              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  className="form-control"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Téléphone</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.telephone}
                  onChange={(e) => setForm({ ...form, telephone: e.target.value })}
                />
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setFormModalOpen(false)}
            >
              Annuler
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Student Full Profile Modal */}
      <Modal
        open={detailOpen}
        title="Fiche détaillée de l'étudiant"
        onClose={() => setDetailOpen(false)}
        size="lg"
      >
        <div className="modal-body">
          {detailLoading ? (
            <div className="state-box">
              <div className="spinner" />
              <p>Chargement du dossier...</p>
            </div>
          ) : detailData ? (
            <>
              <div className="info-grid" style={{ marginBottom: '1.25rem' }}>
                <div className="info-item">
                  <div className="info-item-label">CNE</div>
                  <div className="info-item-value">{detailData.etudiant.CNE}</div>
                </div>
                <div className="info-item">
                  <div className="info-item-label">Nom complet</div>
                  <div className="info-item-value">
                    {detailData.etudiant.NOM} {detailData.etudiant.PRENOM}
                  </div>
                </div>
                <div className="info-item">
                  <div className="info-item-label">Email</div>
                  <div className="info-item-value">{detailData.etudiant.EMAIL}</div>
                </div>
                <div className="info-item">
                  <div className="info-item-label">Date de naissance</div>
                  <div className="info-item-value">{detailData.etudiant.DATE_NAISSANCE}</div>
                </div>
              </div>

              <h4 style={{ marginBottom: '0.6rem' }}>Inscriptions & Résultats</h4>
              {detailData.inscriptions.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
                  Aucune inscription.
                </p>
              ) : (
                <div className="table-wrap" style={{ marginBottom: '1.25rem' }}>
                  <table>
                    <thead>
                      <tr>
                        <th>Année</th>
                        <th>Filière</th>
                        <th>Statut</th>
                        <th>Moyenne</th>
                        <th>Décision</th>
                        <th>Publication</th>
                      </tr>
                    </thead>
                    <tbody>
                      {detailData.inscriptions.map((i) => (
                        <tr key={i.ID_INSCRIPTION}>
                          <td>{i.ANNEE_UNIV}</td>
                          <td>
                            {i.CODE_FILIERE} — {i.NOM_FILIERE}
                          </td>
                          <td>
                            <StatutBadge statut={i.STATUT} />
                          </td>
                          <td>{i.MOYENNE !== null ? `${i.MOYENNE} / 20` : '—'}</td>
                          <td>
                            {i.DECISION ? <DecisionBadge decision={i.DECISION} /> : '—'}
                          </td>
                          <td>{i.PUBLIE ? <PublieBadge publie={i.PUBLIE} /> : '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <h4 style={{ marginBottom: '0.6rem' }}>
                Notes ({detailData.notes.length})
              </h4>
              {detailData.notes.length === 0 ? (
                <p style={{ color: 'var(--text-muted)' }}>Aucune note saisie.</p>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Sem.</th>
                        <th>Module</th>
                        <th>Coef.</th>
                        <th>Session</th>
                        <th>Note</th>
                      </tr>
                    </thead>
                    <tbody>
                      {detailData.notes.map((n) => (
                        <tr key={n.ID_NOTE}>
                          <td>{n.CODE_SEMESTRE}</td>
                          <td>
                            {n.CODE_MODULE} — {n.NOM_MODULE}
                          </td>
                          <td>{n.COEFFICIENT}</td>
                          <td>
                            <SessionBadge session={n.SESSION_EVAL} />
                          </td>
                          <td>
                            <strong>{n.VALEUR_NOTE} / 20</strong>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          ) : null}
        </div>
      </Modal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        message={
          deleteTarget
            ? `Voulez-vous vraiment supprimer l'étudiant ${deleteTarget.NOM} ${deleteTarget.PRENOM} (${deleteTarget.CNE}) ?`
            : ''
        }
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </Layout>
  );
}
