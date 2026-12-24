import type { CardState } from "../types";
import { getCardImageUrl } from "../../cardImages";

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
  const className = `playing-card ${selected ? "is-selected" : ""} ${compact ? "is-compact" : ""}`;
  const label = `${rank} ${card.suit.toLowerCase()}`;
  const image = (
    <img
      className="playing-card-image"
      src={getCardImageUrl(rank, card.suit)}
      alt=""
    />
  );

  if (!onClick) {
    return (
      <div className={className} role="img" aria-label={label}>
        {image}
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
      {image}
    </button>
  );
}
