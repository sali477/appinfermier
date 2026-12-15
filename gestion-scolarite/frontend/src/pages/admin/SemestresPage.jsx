import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { apiRequest } from '../../api/client';
import { Layout } from '../../components/Layout';
import { ConfirmModal, Modal } from '../../components/Modal';

const EMPTY_FORM = { codeSemestre: '', libelle: '' };

export function SemestresPage() {
  const [semestres, setSemestres] = useState([]);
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

  const loadSemestres = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/admin/semestres');
      setSemestres(res.semestres);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSemestres();
  }, [loadSemestres]);

  function openCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  }

  function openEdit(s) {
    setEditingId(s.ID_SEMESTRE);
    setForm({
      codeSemestre: s.CODE_SEMESTRE || '',
      libelle: s.LIBELLE || '',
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
        const res = await apiRequest(`/admin/semestres/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(form),
        });
        setSuccess(res.message);
      } else {
        const res = await apiRequest('/admin/semestres', {
          method: 'POST',
          body: JSON.stringify(form),
        });
        setSuccess(res.message);
      }
      setModalOpen(false);
      await loadSemestres();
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
      const res = await apiRequest(`/admin/semestres/${deleteTarget.ID_SEMESTRE}`, {
        method: 'DELETE',
      });
      setSuccess(res.message);
      setDeleteTarget(null);
      await loadSemestres();
    } catch (err) {
      setError(err.message);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Layout title="Gestion des Semestres">
      <div className="page-header">
        <div>
          <h2>Semestres</h2>
          <p>Structurez le découpage semestriel de l&apos;année universitaire.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <Plus size={18} />
          <span>Nouveau semestre</span>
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
            <p>Chargement des semestres...</p>
          </div>
        ) : semestres.length === 0 ? (
          <div className="state-box">Aucun semestre enregistré.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Libellé</th>
                  <th>Modules rattachés</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {semestres.map((s) => (
                  <tr key={s.ID_SEMESTRE}>
                    <td>
                      <strong>{s.CODE_SEMESTRE}</strong>
                    </td>
                    <td>{s.LIBELLE}</td>
                    <td>
                      <span className="badge badge-info">{s.NB_MODULES}</span>
                    </td>
                    <td>
                      <div className="actions-cell">
                        <button
                          type="button"
                          className="icon-btn"
                          title="Modifier"
                          onClick={() => openEdit(s)}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn danger"
                          title="Supprimer"
                          onClick={() => setDeleteTarget(s)}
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
        title={editingId ? 'Modifier un semestre' : 'Ajouter un semestre'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {formError ? <div className="alert alert-error">{formError}</div> : null}
            <div className="form-group">
              <label>Code semestre * (ex: S1, S2)</label>
              <input
                type="text"
                className="form-control"
                value={form.codeSemestre}
                onChange={(e) => setForm({ ...form, codeSemestre: e.target.value })}
                maxLength={5}
                required
              />
            </div>
            <div className="form-group">
              <label>Libellé *</label>
              <input
                type="text"
                className="form-control"
                value={form.libelle}
                onChange={(e) => setForm({ ...form, libelle: e.target.value })}
                maxLength={50}
                required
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
            ? `Supprimer le semestre ${deleteTarget.CODE_SEMESTRE} (${deleteTarget.LIBELLE}) ?`
            : ''
        }
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </Layout>
  );
}
