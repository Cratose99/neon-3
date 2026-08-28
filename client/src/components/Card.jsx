import { CARD_TYPES } from "../data/cards.js";

export default function Card({ card, onClick, compact = false, selected = false }) {
  const meta = CARD_TYPES[card.effect] || CARD_TYPES.attack;
  const stat = card.damage
    ? `${card.damage}`
    : card.armor
      ? `${card.armor}`
      : card.heal
        ? `${card.heal}`
        : card.damageMultiplier
          ? `+${card.damageMultiplier}`
          : "•";

  return (
    <button
      type="button"
      className={`game-card hue-${meta.hue} ${compact ? "is-compact" : ""} ${selected ? "is-selected" : ""} ${card.legendary ? "is-legendary" : ""}`}
      onClick={onClick}
      disabled={!onClick}
    >
      <span className="game-card-kind">{card.legendary ? "LEGENDARY" : meta.label}</span>
      <h3 className="game-card-name">{card.name}</h3>
      <div className="game-card-stat">{stat}</div>
      <p className="game-card-text">{card.text}</p>
    </button>
  );
}
