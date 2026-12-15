export function StatCard({ label, value, sub, icon: Icon, tone = 'blue' }) {
  return (
    <div className="stat-card">
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
        {sub ? <div className="stat-sub">{sub}</div> : null}
      </div>
      {Icon ? (
        <div className={`stat-icon ${tone}`}>
          <Icon size={20} />
        </div>
      ) : null}
    </div>
  );
}
