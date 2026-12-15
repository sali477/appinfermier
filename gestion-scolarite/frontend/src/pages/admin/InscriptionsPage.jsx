import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { apiRequest } from '../../api/client';
import { Layout } from '../../components/Layout';
import { ConfirmModal, Modal } from '../../components/Modal';
import { StatutBadge } from '../../components/StatusBadge';

const EMPTY_FORM = {
  idEtudiant: '',
  idFiliere: '',
  anneeUniv: '2026/2027',
  statut: 'ACTIVE',
};

export function InscriptionsPage() {
  const [inscriptions, setInscriptions] = useState([]);
  const [etudiants, setEtudiants] = useState([]);
  const [filieres, setFilieres] = useState([]);

  const [search, setSearch] = useState('');
  const [filterFiliere, setFilterFiliere] = useState('');
  const [filterStatut, setFilterStatut] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    Promise.all([apiRequest('/admin/etudiants'), apiRequest('/admin/filieres')])
      .then(([etuRes, filRes]) => {
        setEtudiants(etuRes.etudiants);
        setFilieres(filRes.filieres);
      })
      .catch((err) => setError(err.message));
  }, []);

  const loadInscriptions = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (filterFiliere) params.set('idFiliere', filterFiliere);
      if (filterStatut) params.set('statut', filterStatut);
      const qs = params.toString() ? `?${params.toString()}` : '';
      const res = await apiRequest(`/admin/inscriptions${qs}`);
      setInscriptions(res.inscriptions);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, filterFiliere, filterStatut]);

  useEffect(() => {
    const timer = setTimeout(loadInscriptions, 200);
    return () => clearTimeout(timer);
  }, [loadInscriptions]);

  function openCreate() {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      idEtudiant: etudiants[0]?.ID_ETUDIANT ? String(etudiants[0].ID_ETUDIANT) : '',
      idFiliere: filieres[0]?.ID_FILIERE ? String(filieres[0].ID_FILIERE) : '',
    });
    setFormError('');
    setModalOpen(true);
  }

  function openEdit(insc) {
    setEditingId(insc.ID_INSCRIPTION);
    setForm({
      idEtudiant: String(insc.ID_ETUDIANT),
      idFiliere: String(insc.ID_FILIERE),
      anneeUniv: insc.ANNEE_UNIV,
      statut: insc.STATUT,
    });
    setFormError('');
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      const payload = {
        idEtudiant: Number(form.idEtudiant),
        idFiliere: Number(form.idFiliere),
        anneeUniv: form.anneeUniv.trim(),
        statut: form.statut,
      };
      if (editingId) {
        const res = await apiRequest(`/admin/inscriptions/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        setSuccess(res.message);
      } else {
        const res = await apiRequest('/admin/inscriptions', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setSuccess(res.message);
      }
      setModalOpen(false);
      await loadInscriptions();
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
      const res = await apiRequest(`/admin/inscriptions/${deleteTarget.ID_INSCRIPTION}`, {
        method: 'DELETE',
      });
      setSuccess(res.message);
      setDeleteTarget(null);
      await loadInscriptions();
    } catch (err) {
      setError(err.message);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Layout title="Gestion des Inscriptions">
      <div className="page-header">
        <div>
          <h2>Inscriptions universitaires</h2>
          <p>Gérez les inscriptions des étudiants par filière et année universitaire.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <Plus size={18} />
          <span>Nouvelle inscription</span>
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
                placeholder="Rechercher par CNE ou nom d'étudiant..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="form-control"
              style={{ width: 'auto', minWidth: '180px' }}
              value={filterFiliere}
              onChange={(e) => setFilterFiliere(e.target.value)}
            >
              <option value="">Toutes les filières</option>
              {filieres.map((f) => (
                <option key={f.ID_FILIERE} value={f.ID_FILIERE}>
                  {f.CODE_FILIERE} — {f.NOM_FILIERE}
                </option>
              ))}
            </select>

            <select
              className="form-control"
              style={{ width: 'auto', minWidth: '140px' }}
              value={filterStatut}
              onChange={(e) => setFilterStatut(e.target.value)}
            >
              <option value="">Tous statuts</option>
              <option value="ACTIVE">Active</option>
              <option value="ANNULEE">Annulée</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="state-box">
            <div className="spinner" />
            <p>Chargement des inscriptions...</p>
          </div>
        ) : inscriptions.length === 0 ? (
          <div className="state-box">Aucune inscription trouvée.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>CNE</th>
                  <th>Étudiant</th>
                  <th>Filière</th>
                  <th>Année univ.</th>
                  <th>Date</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {inscriptions.map((insc) => (
                  <tr key={insc.ID_INSCRIPTION}>
                    <td>#{insc.ID_INSCRIPTION}</td>
                    <td>
                      <strong>{insc.CNE}</strong>
                    </td>
                    <td>
                      {insc.NOM} {insc.PRENOM}
                    </td>
                    <td>
                      <span className="badge badge-info">{insc.CODE_FILIERE}</span>{' '}
                      {insc.NOM_FILIERE}
                    </td>
                    <td>{insc.ANNEE_UNIV}</td>
                    <td>{insc.DATE_INSCRIPTION}</td>
                    <td>
                      <StatutBadge statut={insc.STATUT} />
                    </td>
                    <td>
                      <div className="actions-cell">
                        <button
                          type="button"
                          className="icon-btn"
                          title="Modifier"
                          onClick={() => openEdit(insc)}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn danger"
                          title="Supprimer"
                          onClick={() => setDeleteTarget(insc)}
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

      <Modal
        open={modalOpen}
        title={editingId ? 'Modifier une inscription' : 'Nouvelle inscription'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {formError ? <div className="alert alert-error">{formError}</div> : null}
            <div className="form-group">
              <label>Étudiant *</label>
              <select
                className="form-control"
                value={form.idEtudiant}
                onChange={(e) => setForm({ ...form, idEtudiant: e.target.value })}
                disabled={Boolean(editingId)}
                required
              >
                <option value="">Sélectionner un étudiant...</option>
                {etudiants.map((e) => (
                  <option key={e.ID_ETUDIANT} value={e.ID_ETUDIANT}>
                    {e.CNE} — {e.NOM} {e.PRENOM}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Filière *</label>
              <select
                className="form-control"
                value={form.idFiliere}
                onChange={(e) => setForm({ ...form, idFiliere: e.target.value })}
                required
              >
                <option value="">Sélectionner une filière...</option>
                {filieres.map((f) => (
                  <option key={f.ID_FILIERE} value={f.ID_FILIERE}>
                    {f.CODE_FILIERE} — {f.NOM_FILIERE}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-grid-2">
              <div className="form-group">
                <label>Année universitaire * (YYYY/YYYY)</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="2026/2027"
                  value={form.anneeUniv}
                  onChange={(e) => setForm({ ...form, anneeUniv: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Statut *</label>
                <select
                  className="form-control"
                  value={form.statut}
                  onChange={(e) => setForm({ ...form, statut: e.target.value })}
                  required
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="ANNULEE">ANNULEE</option>
                </select>
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setModalOpen(false)}
            >
              Annuler
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        message={
          deleteTarget
            ? `Supprimer l'inscription #${deleteTarget.ID_INSCRIPTION} de ${deleteTarget.NOM} ${deleteTarget.PRENOM} ?`
            : ''
        }
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </Layout>
  );
}
