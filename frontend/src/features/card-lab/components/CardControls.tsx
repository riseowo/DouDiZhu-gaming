import type { CardAnimationName } from "../../../animations";
import { RANKS, SUITS } from "../cardOptions";

const ANIMATIONS: CardAnimationName[] = [
  "Pop in",
  "Pop away",
  "Pop + $",
  "Drop",
  "Boom",
];

type CardControlsProps = {
  rank: string;
  suit: string;
  speed: number;
  onRankChange: (rank: string) => void;
  onSuitChange: (suit: string) => void;
  onAnimate: (effect: CardAnimationName) => void;
  onSpeedChange: (speed: number) => void;
  onResetCard: () => void;
};

export default function CardControls({
  rank,
  suit,
  speed,
  onRankChange,
  onSuitChange,
  onAnimate,
  onSpeedChange,
  onResetCard,
}: CardControlsProps) {
  return (
    <aside className="cardlab-selectors">
      <section>
        <p className="cardlab-label">RANK</p>
        <div className="rank-grid">
          {RANKS.map((value) => (
            <button
              type="button"
              key={value}
              className={rank === value ? "active" : ""}
              onClick={() => onRankChange(value)}
            >
              {value}
            </button>
          ))}
        </div>
      </section>

      <section>
        <p className="cardlab-label">SUIT</p>
        <div className="suit-grid">
          {SUITS.map((value) => (
            <button
              type="button"
              key={value.name}
              className={`${value.color} ${suit === value.name ? "active" : ""}`}
              onClick={() => onSuitChange(value.name)}
            >
              <span>{value.symbol}</span>
              {value.name}
            </button>
          ))}
        </div>
        <p className="cardlab-hint">Suit is ignored for jokers.</p>
      </section>

      <section className="cardlab-animation-controls">
        <p className="cardlab-label">CARD ANIMATIONS</p>
        <div className="cardlab-animation-actions">
          {ANIMATIONS.map((effect) => (
            <button
              type="button"
              key={effect}
              onClick={() => onAnimate(effect)}
            >
              {effect}
            </button>
          ))}
        </div>
        <label className="cardlab-animation-speed">
          Speed: {speed.toFixed(1)}×
          <input
            type="range"
            min="0.2"
            max="1.5"
            step="0.1"
            value={speed}
            onChange={(event) => onSpeedChange(Number(event.target.value))}
          />
        </label>
      </section>

      <button type="button" className="cardlab-reset" onClick={onResetCard}>
        Reset Card
      </button>
    </aside>
  );
}
