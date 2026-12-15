import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { apiRequest } from '../../api/client';
import { Layout } from '../../components/Layout';
import { ConfirmModal, Modal } from '../../components/Modal';

const EMPTY_FORM = {
  codeModule: '',
  nomModule: '',
  coefficient: '1',
  idFiliere: '',
  idSemestre: '',
};

export function ModulesPage() {
  const [modules, setModules] = useState([]);
  const [filieres, setFilieres] = useState([]);
  const [semestres, setSemestres] = useState([]);

  const [search, setSearch] = useState('');
  const [filterFiliere, setFilterFiliere] = useState('');
  const [filterSemestre, setFilterSemestre] = useState('');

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
    Promise.all([apiRequest('/admin/filieres'), apiRequest('/admin/semestres')])
      .then(([filRes, semRes]) => {
        setFilieres(filRes.filieres);
        setSemestres(semRes.semestres);
      })
      .catch((err) => setError(err.message));
  }, []);

  const loadModules = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (filterFiliere) params.set('idFiliere', filterFiliere);
      if (filterSemestre) params.set('idSemestre', filterSemestre);
      const qs = params.toString() ? `?${params.toString()}` : '';
      const res = await apiRequest(`/admin/modules${qs}`);
      setModules(res.modules);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, filterFiliere, filterSemestre]);

  useEffect(() => {
    const timer = setTimeout(loadModules, 200);
    return () => clearTimeout(timer);
  }, [loadModules]);

  function openCreate() {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      idFiliere: filieres[0]?.ID_FILIERE ? String(filieres[0].ID_FILIERE) : '',
      idSemestre: semestres[0]?.ID_SEMESTRE ? String(semestres[0].ID_SEMESTRE) : '',
    });
    setFormError('');
    setModalOpen(true);
  }

  function openEdit(mod) {
    setEditingId(mod.ID_MODULE);
    setForm({
      codeModule: mod.CODE_MODULE || '',
      nomModule: mod.NOM_MODULE || '',
      coefficient: String(mod.COEFFICIENT ?? 1),
      idFiliere: String(mod.ID_FILIERE),
      idSemestre: String(mod.ID_SEMESTRE),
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
        ...form,
        coefficient: Number(form.coefficient),
        idFiliere: Number(form.idFiliere),
        idSemestre: Number(form.idSemestre),
      };
      if (editingId) {
        const res = await apiRequest(`/admin/modules/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        setSuccess(res.message);
      } else {
        const res = await apiRequest('/admin/modules', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setSuccess(res.message);
      }
      setModalOpen(false);
      await loadModules();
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
      const res = await apiRequest(`/admin/modules/${deleteTarget.ID_MODULE}`, {
        method: 'DELETE',
      });
      setSuccess(res.message);
      setDeleteTarget(null);
      await loadModules();
    } catch (err) {
      setError(err.message);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Layout title="Gestion des Modules">
      <div className="page-header">
        <div>
          <h2>Modules d&apos;enseignement</h2>
          <p>Associez chaque module à une filière, un semestre et un coefficient.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <Plus size={18} />
          <span>Nouveau module</span>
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
                placeholder="Rechercher par code ou nom..."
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
              style={{ width: 'auto', minWidth: '150px' }}
              value={filterSemestre}
              onChange={(e) => setFilterSemestre(e.target.value)}
            >
              <option value="">Tous les semestres</option>
              {semestres.map((s) => (
                <option key={s.ID_SEMESTRE} value={s.ID_SEMESTRE}>
                  {s.CODE_SEMESTRE} — {s.LIBELLE}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="state-box">
            <div className="spinner" />
            <p>Chargement des modules...</p>
          </div>
        ) : modules.length === 0 ? (
          <div className="state-box">Aucun module trouvé.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Module</th>
                  <th>Filière</th>
                  <th>Semestre</th>
                  <th>Coefficient</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {modules.map((m) => (
                  <tr key={m.ID_MODULE}>
                    <td>
                      <strong>{m.CODE_MODULE}</strong>
                    </td>
                    <td>{m.NOM_MODULE}</td>
                    <td>
                      <span className="badge badge-info">{m.CODE_FILIERE}</span>
                    </td>
                    <td>{m.CODE_SEMESTRE}</td>
                    <td>{m.COEFFICIENT}</td>
                    <td>
                      <div className="actions-cell">
                        <button
                          type="button"
                          className="icon-btn"
                          title="Modifier"
                          onClick={() => openEdit(m)}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn danger"
                          title="Supprimer"
                          onClick={() => setDeleteTarget(m)}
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
        title={editingId ? 'Modifier un module' : 'Ajouter un module'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {formError ? <div className="alert alert-error">{formError}</div> : null}
            <div className="form-grid-2">
              <div className="form-group">
                <label>Code module *</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.codeModule}
                  onChange={(e) => setForm({ ...form, codeModule: e.target.value })}
                  maxLength={10}
                  required
                />
              </div>
              <div className="form-group">
                <label>Coefficient *</label>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  max="99.9"
                  className="form-control"
                  value={form.coefficient}
                  onChange={(e) => setForm({ ...form, coefficient: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="form-group">
              <label>Nom du module *</label>
              <input
                type="text"
                className="form-control"
                value={form.nomModule}
                onChange={(e) => setForm({ ...form, nomModule: e.target.value })}
                maxLength={100}
                required
              />
            </div>
            <div className="form-grid-2">
              <div className="form-group">
                <label>Filière *</label>
                <select
                  className="form-control"
                  value={form.idFiliere}
                  onChange={(e) => setForm({ ...form, idFiliere: e.target.value })}
                  required
                >
                  <option value="">Sélectionner...</option>
                  {filieres.map((f) => (
                    <option key={f.ID_FILIERE} value={f.ID_FILIERE}>
                      {f.CODE_FILIERE} — {f.NOM_FILIERE}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Semestre *</label>
                <select
                  className="form-control"
                  value={form.idSemestre}
                  onChange={(e) => setForm({ ...form, idSemestre: e.target.value })}
                  required
                >
                  <option value="">Sélectionner...</option>
                  {semestres.map((s) => (
                    <option key={s.ID_SEMESTRE} value={s.ID_SEMESTRE}>
                      {s.CODE_SEMESTRE} — {s.LIBELLE}
                    </option>
                  ))}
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
            ? `Supprimer le module ${deleteTarget.CODE_MODULE} — ${deleteTarget.NOM_MODULE} ?`
            : ''
        }
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </Layout>
  );
}
