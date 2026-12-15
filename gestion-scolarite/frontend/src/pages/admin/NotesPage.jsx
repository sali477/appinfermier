import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { apiRequest } from '../../api/client';
import { Layout } from '../../components/Layout';
import { ConfirmModal, Modal } from '../../components/Modal';
import { SessionBadge } from '../../components/StatusBadge';

export function NotesPage() {
  const [tab, setTab] = useState('notes');

  const [notes, setNotes] = useState([]);
  const [historique, setHistorique] = useState([]);
  const [inscriptions, setInscriptions] = useState([]);
  const [modules, setModules] = useState([]);
  const [filieres, setFilieres] = useState([]);
  const [semestres, setSemestres] = useState([]);

  const [search, setSearch] = useState('');
  const [filterFiliere, setFilterFiliere] = useState('');
  const [filterSemestre, setFilterSemestre] = useState('');
  const [filterSession, setFilterSession] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [addOpen, setAddOpen] = useState(false);
  const [addForm, setAddForm] = useState({
    idInscription: '',
    idModule: '',
    sessionEval: 'NORMALE',
    valeurNote: '',
  });
  const [editTarget, setEditTarget] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    Promise.all([
      apiRequest('/admin/inscriptions'),
      apiRequest('/admin/modules'),
      apiRequest('/admin/filieres'),
      apiRequest('/admin/semestres'),
    ])
      .then(([inscRes, modRes, filRes, semRes]) => {
        setInscriptions(inscRes.inscriptions);
        setModules(modRes.modules);
        setFilieres(filRes.filieres);
        setSemestres(semRes.semestres);
      })
      .catch((err) => setError(err.message));
  }, []);

  const loadNotes = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (filterFiliere) params.set('idFiliere', filterFiliere);
      if (filterSemestre) params.set('idSemestre', filterSemestre);
      if (filterSession) params.set('sessionEval', filterSession);
      const qs = params.toString() ? `?${params.toString()}` : '';
      const [notesRes, histRes] = await Promise.all([
        apiRequest(`/admin/notes${qs}`),
        apiRequest('/admin/notes/historique'),
      ]);
      setNotes(notesRes.notes);
      setHistorique(histRes.historique);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, filterFiliere, filterSemestre, filterSession]);

  useEffect(() => {
    const timer = setTimeout(loadNotes, 200);
    return () => clearTimeout(timer);
  }, [loadNotes]);

  const selectedInscription = useMemo(
    () => inscriptions.find((i) => String(i.ID_INSCRIPTION) === String(addForm.idInscription)),
    [inscriptions, addForm.idInscription]
  );

  const availableModules = useMemo(() => {
    if (!selectedInscription) return [];
    return modules.filter((m) => m.ID_FILIERE === selectedInscription.ID_FILIERE);
  }, [modules, selectedInscription]);

  function openAddModal() {
    const firstInsc = inscriptions[0];
    const firstMod = firstInsc
      ? modules.find((m) => m.ID_FILIERE === firstInsc.ID_FILIERE)
      : null;
    setAddForm({
      idInscription: firstInsc ? String(firstInsc.ID_INSCRIPTION) : '',
      idModule: firstMod ? String(firstMod.ID_MODULE) : '',
      sessionEval: 'NORMALE',
      valeurNote: '',
    });
    setFormError('');
    setAddOpen(true);
  }

  function handleInscriptionChange(newInscId) {
    const insc = inscriptions.find((i) => String(i.ID_INSCRIPTION) === String(newInscId));
    const firstMod = insc ? modules.find((m) => m.ID_FILIERE === insc.ID_FILIERE) : null;
    setAddForm((prev) => ({
      ...prev,
      idInscription: newInscId,
      idModule: firstMod ? String(firstMod.ID_MODULE) : '',
    }));
  }

  async function handleSaveNote(e) {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      const res = await apiRequest('/admin/notes', {
        method: 'POST',
        body: JSON.stringify({
          idInscription: Number(addForm.idInscription),
          idModule: Number(addForm.idModule),
          sessionEval: addForm.sessionEval,
          valeurNote: Number(addForm.valeurNote),
        }),
      });
      setSuccess(res.message);
      setAddOpen(false);
      await loadNotes();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function openEditModal(note) {
    setEditTarget(note);
    setEditValue(String(note.VALEUR_NOTE));
    setFormError('');
  }

  async function handleUpdateNote(e) {
    e.preventDefault();
    if (!editTarget) return;
    setFormError('');
    setSaving(true);
    try {
      const res = await apiRequest(`/admin/notes/${editTarget.ID_NOTE}`, {
        method: 'PUT',
        body: JSON.stringify({ valeurNote: Number(editValue) }),
      });
      setSuccess(res.message);
      setEditTarget(null);
      await loadNotes();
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
      const res = await apiRequest(`/admin/notes/${deleteTarget.ID_NOTE}`, {
        method: 'DELETE',
      });
      setSuccess(res.message);
      setDeleteTarget(null);
      await loadNotes();
    } catch (err) {
      setError(err.message);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Layout title="Gestion des Notes">
      <div className="page-header">
        <div>
          <h2>Notes & Historique</h2>
          <p>
            Saisissez et mettez à jour les notes (0 à 20). Toute modification est
            tracée automatiquement dans l&apos;historique Oracle.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openAddModal}>
          <Plus size={18} />
          <span>Saisir une note</span>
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

      <div className="tabs">
        <button
          type="button"
          className={`tab-btn ${tab === 'notes' ? 'active' : ''}`}
          onClick={() => setTab('notes')}
        >
          Notes enregistrées ({notes.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'historique' ? 'active' : ''}`}
          onClick={() => setTab('historique')}
        >
          Historique des modifications ({historique.length})
        </button>
      </div>

      {tab === 'notes' ? (
        <div className="card">
          <div className="card-body" style={{ paddingBottom: 0 }}>
            <div className="toolbar">
              <div className="search-box">
                <Search size={16} />
                <input
                  type="text"
                  placeholder="Rechercher étudiant (CNE, nom) ou module..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <select
                className="form-control"
                style={{ width: 'auto', minWidth: '165px' }}
                value={filterFiliere}
                onChange={(e) => setFilterFiliere(e.target.value)}
              >
                <option value="">Toutes filières</option>
                {filieres.map((f) => (
                  <option key={f.ID_FILIERE} value={f.ID_FILIERE}>
                    {f.CODE_FILIERE}
                  </option>
                ))}
              </select>

              <select
                className="form-control"
                style={{ width: 'auto', minWidth: '140px' }}
                value={filterSemestre}
                onChange={(e) => setFilterSemestre(e.target.value)}
              >
                <option value="">Tous semestres</option>
                {semestres.map((s) => (
                  <option key={s.ID_SEMESTRE} value={s.ID_SEMESTRE}>
                    {s.CODE_SEMESTRE}
                  </option>
                ))}
              </select>

              <select
                className="form-control"
                style={{ width: 'auto', minWidth: '145px' }}
                value={filterSession}
                onChange={(e) => setFilterSession(e.target.value)}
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
              <p>Chargement des notes...</p>
            </div>
          ) : notes.length === 0 ? (
            <div className="state-box">Aucune note trouvée.</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Étudiant</th>
                    <th>Filière</th>
                    <th>Sem.</th>
                    <th>Module</th>
                    <th>Session</th>
                    <th>Note / 20</th>
                    <th>Date saisie</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {notes.map((n) => (
                    <tr key={n.ID_NOTE}>
                      <td>
                        <strong>{n.CNE}</strong> — {n.NOM} {n.PRENOM}
                      </td>
                      <td>
                        <span className="badge badge-info">{n.CODE_FILIERE}</span>
                      </td>
                      <td>{n.CODE_SEMESTRE}</td>
                      <td>
                        {n.CODE_MODULE} — {n.NOM_MODULE}
                      </td>
                      <td>
                        <SessionBadge session={n.SESSION_EVAL} />
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            n.VALEUR_NOTE >= 10 ? 'badge-success' : 'badge-danger'
                          }`}
                        >
                          {n.VALEUR_NOTE} / 20
                        </span>
                      </td>
                      <td>{n.DATE_SAISIE}</td>
                      <td>
                        <div className="actions-cell">
                          <button
                            type="button"
                            className="icon-btn"
                            title="Modifier la note"
                            onClick={() => openEditModal(n)}
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            type="button"
                            className="icon-btn danger"
                            title="Supprimer la note"
                            onClick={() => setDeleteTarget(n)}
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
      ) : (
        <div className="card">
          {historique.length === 0 ? (
            <div className="state-box">Aucun historique enregistré.</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Date modification</th>
                    <th>Opération</th>
                    <th>Étudiant</th>
                    <th>Module</th>
                    <th>Ancienne note</th>
                    <th>Nouvelle note</th>
                    <th>Utilisateur DB</th>
                  </tr>
                </thead>
                <tbody>
                  {historique.map((h) => (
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
      )}

      {/* Add/Upsert Grade Modal */}
      <Modal
        open={addOpen}
        title="Saisir une note"
        onClose={() => setAddOpen(false)}
      >
        <form onSubmit={handleSaveNote}>
          <div className="modal-body">
            {formError ? <div className="alert alert-error">{formError}</div> : null}
            <div className="form-group">
              <label>Inscription (Étudiant) *</label>
              <select
                className="form-control"
                value={addForm.idInscription}
                onChange={(e) => handleInscriptionChange(e.target.value)}
                required
              >
                <option value="">Sélectionner...</option>
                {inscriptions.map((i) => (
                  <option key={i.ID_INSCRIPTION} value={i.ID_INSCRIPTION}>
                    {i.CNE} — {i.NOM} {i.PRENOM} ({i.CODE_FILIERE} {i.ANNEE_UNIV})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Module *</label>
              <select
                className="form-control"
                value={addForm.idModule}
                onChange={(e) => setAddForm({ ...addForm, idModule: e.target.value })}
                required
              >
                <option value="">Sélectionner un module...</option>
                {availableModules.map((m) => (
                  <option key={m.ID_MODULE} value={m.ID_MODULE}>
                    [{m.CODE_SEMESTRE}] {m.CODE_MODULE} — {m.NOM_MODULE} (coef. {m.COEFFICIENT})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-grid-2">
              <div className="form-group">
                <label>Session *</label>
                <select
                  className="form-control"
                  value={addForm.sessionEval}
                  onChange={(e) => setAddForm({ ...addForm, sessionEval: e.target.value })}
                  required
                >
                  <option value="NORMALE">NORMALE</option>
                  <option value="RATTRAPAGE">RATTRAPAGE</option>
                </select>
              </div>
              <div className="form-group">
                <label>Note / 20 *</label>
                <input
                  type="number"
                  step="0.25"
                  min="0"
                  max="20"
                  className="form-control"
                  value={addForm.valeurNote}
                  onChange={(e) => setAddForm({ ...addForm, valeurNote: e.target.value })}
                  required
                />
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setAddOpen(false)}
            >
              Annuler
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Grade Modal */}
      <Modal
        open={Boolean(editTarget)}
        title="Modifier la note"
        onClose={() => setEditTarget(null)}
      >
        <form onSubmit={handleUpdateNote}>
          <div className="modal-body">
            {formError ? <div className="alert alert-error">{formError}</div> : null}
            {editTarget ? (
              <p style={{ marginBottom: '1rem', color: 'var(--text-muted)' }}>
                <strong>
                  {editTarget.NOM} {editTarget.PRENOM}
                </strong>{' '}
                — {editTarget.CODE_MODULE} ({editTarget.SESSION_EVAL})
              </p>
            ) : null}
            <div className="form-group">
              <label>Nouvelle note / 20 *</label>
              <input
                type="number"
                step="0.25"
                min="0"
                max="20"
                className="form-control"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setEditTarget(null)}
            >
              Annuler
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Mise à jour...' : 'Mettre à jour'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        message={
          deleteTarget
            ? `Supprimer la note de ${deleteTarget.NOM} ${deleteTarget.PRENOM} sur ${deleteTarget.CODE_MODULE} ?`
            : ''
        }
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </Layout>
  );
}
