export default function NeonTitle({ kicker = "CLASSIFIED DROP", title = "NEON RAIN" }) {
  return (
    <header className="neon-title">
      <p className="kicker">{kicker}</p>
      <h1 data-text={title}>{title}</h1>
    </header>
  );
}
