import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { apiRequest } from '../../api/client';
import { Layout } from '../../components/Layout';
import { ConfirmModal, Modal } from '../../components/Modal';

const EMPTY_FORM = { codeFiliere: '', nomFiliere: '', description: '' };

export function FilieresPage() {
  const [filieres, setFilieres] = useState([]);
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

  const loadFilieres = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/admin/filieres');
      setFilieres(res.filieres);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFilieres();
  }, [loadFilieres]);

  function openCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  }

  function openEdit(fil) {
    setEditingId(fil.ID_FILIERE);
    setForm({
      codeFiliere: fil.CODE_FILIERE || '',
      nomFiliere: fil.NOM_FILIERE || '',
      description: fil.DESCRIPTION || '',
    });
    setFormError('');
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      if (editingId) {
        const res = await apiRequest(`/admin/filieres/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(form),
        });
        setSuccess(res.message);
      } else {
        const res = await apiRequest('/admin/filieres', {
          method: 'POST',
          body: JSON.stringify(form),
        });
        setSuccess(res.message);
      }
      setModalOpen(false);
      await loadFilieres();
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
      const res = await apiRequest(`/admin/filieres/${deleteTarget.ID_FILIERE}`, {
        method: 'DELETE',
      });
      setSuccess(res.message);
      setDeleteTarget(null);
      await loadFilieres();
    } catch (err) {
      setError(err.message);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Layout title="Gestion des Filières">
      <div className="page-header">
        <div>
          <h2>Filières académiques</h2>
          <p>Gérez les programmes d&apos;études et leurs capacités.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <Plus size={18} />
          <span>Nouvelle filière</span>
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
        {loading ? (
          <div className="state-box">
            <div className="spinner" />
            <p>Chargement des filières...</p>
          </div>
        ) : filieres.length === 0 ? (
          <div className="state-box">Aucune filière enregistrée.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Intitulé</th>
                  <th>Description</th>
                  <th>Modules</th>
                  <th>Étudiants actifs</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filieres.map((f) => (
                  <tr key={f.ID_FILIERE}>
                    <td>
                      <strong>{f.CODE_FILIERE}</strong>
                    </td>
                    <td>{f.NOM_FILIERE}</td>
                    <td style={{ color: 'var(--text-muted)' }}>
                      {f.DESCRIPTION || '—'}
                    </td>
                    <td>
                      <span className="badge badge-info">{f.NB_MODULES}</span>
                    </td>
                    <td>
                      <span className="badge badge-success">{f.NB_ETUDIANTS_ACTIFS}</span>
                    </td>
                    <td>
                      <div className="actions-cell">
                        <button
                          type="button"
                          className="icon-btn"
                          title="Modifier"
                          onClick={() => openEdit(f)}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn danger"
                          title="Supprimer"
                          onClick={() => setDeleteTarget(f)}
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
        title={editingId ? 'Modifier une filière' : 'Ajouter une filière'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {formError ? <div className="alert alert-error">{formError}</div> : null}
            <div className="form-group">
              <label>Code filière * (max 10 caractères)</label>
              <input
                type="text"
                className="form-control"
                value={form.codeFiliere}
                onChange={(e) => setForm({ ...form, codeFiliere: e.target.value })}
                maxLength={10}
                required
              />
            </div>
            <div className="form-group">
              <label>Nom de la filière *</label>
              <input
                type="text"
                className="form-control"
                value={form.nomFiliere}
                onChange={(e) => setForm({ ...form, nomFiliere: e.target.value })}
                maxLength={100}
                required
              />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                rows={3}
                className="form-control"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                maxLength={300}
              />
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
            ? `Supprimer la filière ${deleteTarget.CODE_FILIERE} — ${deleteTarget.NOM_FILIERE} ?`
            : ''
        }
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </Layout>
  );
}
