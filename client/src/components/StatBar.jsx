export default function StatBar({ label, value, max, armor = 0, tone = "hp" }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className={`statbar tone-${tone}`}>
      <div className="statbar-meta">
        <span>{label}</span>
        <span>
          {Math.max(0, value)}/{max}
          {armor > 0 ? `  +${armor} ARM` : ""}
        </span>
      </div>
      <div className="statbar-track">
        <div className="statbar-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
