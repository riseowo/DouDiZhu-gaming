import type { CardState } from "../types";

type PlayingCardProps = {
  card: CardState;
  selected?: boolean;
  compact?: boolean;
  disabled?: boolean;
  onClick?: () => void;
};

export default function PlayingCard({
  card,
  selected = false,
  compact = false,
  disabled = true,
  onClick,
}: PlayingCardProps) {
  const rank =
    card.value === "MINOR_JOKER" ? "SJ" :
    card.value === "MAJOR_JOKER" ? "BJ" :
    card.rank;
  const color = card.red ? "red" : "black";

  return (
    <button
      type="button"
      className={`playing-card ${color} ${selected ? "is-selected" : ""} ${compact ? "is-compact" : ""}`}
      disabled={disabled}
      onClick={onClick}
      aria-label={`${rank} ${card.suit.toLowerCase()}`}
    >
      <span className="playing-card-corner">
        <span>{rank}</span>
        <span>{card.symbol}</span>
      </span>
      <span className="playing-card-center">{card.symbol}</span>
      <span className="playing-card-corner playing-card-corner-bottom">
        <span>{rank}</span>
        <span>{card.symbol}</span>
      </span>
    </button>
  );
}
