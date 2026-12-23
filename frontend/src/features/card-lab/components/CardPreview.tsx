import { useEffect, useRef, useState } from "react";
import {
  createCardAnimator,
  type CardAnimator,
  type CardAnimationName,
} from "../../../animations/card";
import CardControls from "./CardControls";
import { SUITS } from "../cardOptions";

export default function CardPreview() {
  const [rank, setRank] = useState("A");
  const [suit, setSuit] = useState("Hearts");
  const [showBack, setShowBack] = useState(false);
  const [speed, setSpeed] = useState(1);
  const stage = useRef<HTMLDivElement | null>(null);
  const card = useRef<HTMLButtonElement | null>(null);
  const animator = useRef<CardAnimator | null>(null);

  useEffect(() => {
    if (!stage.current || !card.current) return;

    const instance = createCardAnimator(card.current, stage.current);
    animator.current = instance;
    return () => {
      instance.reset();
      animator.current = null;
    };
  }, []);

  const selectedSuit = SUITS.find((item) => item.name === suit)!;
  const isJoker = rank === "SJ" || rank === "BJ";
  const symbol = isJoker ? "★" : selectedSuit.symbol;
  const color = isJoker
    ? rank === "SJ" ? "black" : "red"
    : selectedSuit.color;

  function applyAnimation(effect: CardAnimationName) {
    if (!animator.current) return;
    animator.current.setSpeed(speed);
    void animator.current.play(effect);
  }

  function updateRank(value: string) {
    animator.current?.reset();
    setRank(value);
    setShowBack(false);
  }

  function updateSuit(value: string) {
    animator.current?.reset();
    setSuit(value);
    setShowBack(false);
  }

  function resetCard() {
    animator.current?.reset();
    setRank("A");
    setSuit("Hearts");
    setShowBack(false);
  }

  return (
    <section className="cardlab-inspector">
      <div className="cardlab-preview-column">
        <p className="cardlab-eyebrow">SINGLE CARD PREVIEW</p>
        <div className="cardlab-stage" ref={stage}>
          <button
            type="button"
            ref={card}
            className={`inspector-card ${showBack ? "is-flipped" : ""}`}
            onClick={() => setShowBack((value) => !value)}
            aria-label="Flip card preview"
          >
            <span className="inspector-card-inner">
              <span className="inspector-card-face inspector-card-front">
                <span className={`inspector-corner ${color}`}>
                  <span>{rank}</span>
                  <span>{symbol}</span>
                </span>
                <span className={`inspector-card-center ${color}`}>
                  {isJoker ? (
                    <span className="inspector-joker">
                      <span>✦</span>
                      <span>{rank === "SJ" ? "SMALL" : "BIG"}</span>
                      <span>JOKER</span>
                    </span>
                  ) : symbol}
                </span>
                <span className={`inspector-corner inspector-corner-bottom ${color}`}>
                  <span>{rank}</span>
                  <span>{symbol}</span>
                </span>
              </span>
              <span className="inspector-card-face inspector-card-back">
                <span className="inspector-back-pattern">✿</span>
              </span>
            </span>
          </button>
        </div>
        <p className="cardlab-hint">Click the card to flip it.</p>
      </div>

      <CardControls
        rank={rank}
        suit={suit}
        speed={speed}
        onRankChange={updateRank}
        onSuitChange={updateSuit}
        onAnimate={applyAnimation}
        onSpeedChange={setSpeed}
        onResetCard={resetCard}
      />
    </section>
  );
}
