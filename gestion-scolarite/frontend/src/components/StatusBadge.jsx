export function DecisionBadge({ decision }) {
  if (decision === 'ADMIS') {
    return <span className="badge badge-success">Admis</span>;
  }
  if (decision === 'RATTRAPAGE') {
    return <span className="badge badge-warning">Rattrapage</span>;
  }
  if (decision === 'AJOURNE') {
    return <span className="badge badge-danger">Ajourné</span>;
  }
  return <span className="badge badge-neutral">{decision || '—'}</span>;
}

export function PublieBadge({ publie }) {
  return publie === 'O' ? (
    <span className="badge badge-success">Publié</span>
  ) : (
    <span className="badge badge-neutral">Masqué</span>
  );
}

export function StatutBadge({ statut }) {
  return statut === 'ACTIVE' ? (
    <span className="badge badge-success">Active</span>
  ) : (
    <span className="badge badge-danger">Annulée</span>
  );
}

export function SessionBadge({ session }) {
  return session === 'NORMALE' ? (
    <span className="badge badge-info">Normale</span>
  ) : (
    <span className="badge badge-warning">Rattrapage</span>
  );
}
