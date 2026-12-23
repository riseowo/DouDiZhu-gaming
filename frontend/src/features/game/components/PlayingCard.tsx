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
  disabled = false,
  onClick,
}: PlayingCardProps) {
  const rank =
    card.value === "MINOR_JOKER" ? "SJ" :
    card.value === "MAJOR_JOKER" ? "BJ" :
    card.rank;
  const color = card.red ? "red" : "black";
  const className = `playing-card ${color} ${selected ? "is-selected" : ""} ${compact ? "is-compact" : ""}`;
  const label = `${rank} ${card.suit.toLowerCase()}`;
  const face = (
    <>
      <span className="playing-card-corner">
        <span>{rank}</span>
        <span>{card.symbol}</span>
      </span>
      <span className="playing-card-center">{card.symbol}</span>
      <span className="playing-card-corner playing-card-corner-bottom">
        <span>{rank}</span>
        <span>{card.symbol}</span>
      </span>
    </>
  );

  if (!onClick) {
    return (
      <div className={className} role="img" aria-label={label}>
        {face}
      </div>
    );
  }

  return (
    <button
      type="button"
      className={className}
      disabled={disabled}
      onClick={onClick}
      aria-label={label}
    >
      {face}
    </button>
  );
}
