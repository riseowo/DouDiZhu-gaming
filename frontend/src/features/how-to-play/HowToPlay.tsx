import { getCardBackImageUrl } from "../cardImages";
import PlayingCard from "../game/components/PlayingCard";
import type { CardState } from "../game/types";
import "./HowToPlay.css";

// These rules mirror backend/combination.py and backend/game.py.
// Update this page when those change.

const SUITS = ["SPADES", "HEARTS", "CLUBS", "DIAMONDS"];

// "3 3 3 4" -> card sprites. SJ and BJ are the black and red jokers.
function toCards(hand: string): CardState[] {
  return hand.split(" ").map((rank, index) => {
    const value = rank === "SJ" ? "MINOR_JOKER" : rank === "BJ" ? "MAJOR_JOKER" : rank;
    const suit = rank === "SJ" ? "MINOR" : rank === "BJ" ? "MAJOR" : SUITS[index % 4];
    return { value, rank, suit, symbol: "", red: false };
  });
}

function Hand({ cards }: { cards: string }) {
  return (
    <div className="howto-hand">
      {toCards(cards).map((card, index) => (
        <PlayingCard key={index} card={card} />
      ))}
    </div>
  );
}

const COMBINATIONS = [
  { name: "Single", cards: "7", text: "Any one card." },
  { name: "Pair", cards: "9 9", text: "Two of the same rank." },
  { name: "Triple", cards: "Q Q Q", text: "Three of the same rank." },
  { name: "Triple + Single", cards: "8 8 8 4", text: "A triple with one other card." },
  { name: "Triple + Pair", cards: "J J J 5 5", text: "A triple with a pair." },
  { name: "Straight", cards: "3 4 5 6 7", text: "Five or more ranks in a row. No 2s or jokers." },
  { name: "Double Straight", cards: "4 4 5 5 6 6", text: "Three or more pairs in a row. No 2s or jokers." },
  { name: "Airplane", cards: "9 9 9 10 10 10", text: "Two or more triples in a row. No 2s." },
  { name: "Airplane + Singles", cards: "5 5 5 6 6 6 3 K", text: "An airplane with one extra card for each triple." },
  { name: "Airplane + Pairs", cards: "J J J Q Q Q 4 4 7 7", text: "An airplane with one extra pair for each triple." },
  { name: "Bomb", cards: "6 6 6 6", text: "Four of the same rank." },
  { name: "Rocket", cards: "SJ BJ", text: "Both jokers. The strongest play in the game." },
];

export default function HowToPlay({ onBack }: { onBack: () => void }) {
  return (
    <main className="game-page howto">
      <header className="game-header">
        <div className="howto-title">
          <PlayingCard card={toCards("BJ")[0]} />
          <div>
            <p className="eyebrow">斗地主 · THE RULES</p>
            <h1>How to Play</h1>
            <p className="subtitle">Three players. One landlord. First empty hand wins.</p>
          </div>
        </div>
        <button onClick={onBack}>← Back to Game</button>
      </header>

      <section className="game-panel howto-section">
        <p className="eyebrow">THE GOAL</p>
        <h2>Landlord against two farmers</h2>
        <p>
          One player is the <strong>landlord</strong> and plays alone. The other two are{" "}
          <strong>farmers</strong> and play as a team. If the landlord empties their hand first,
          the landlord wins. If either farmer does, both farmers win.
        </p>
      </section>

      <section className="game-panel howto-section">
        <p className="eyebrow">A ROUND</p>
        <h2>Deal, choose, play</h2>
        <ol>
          <li>Each player is dealt 17 cards. The last three are set aside.</li>
          <li>
            The first player may become landlord or pass, then the second. If both pass, the third
            player must take it.
          </li>
          <li>The landlord picks up the three extra cards and plays first.</li>
          <li>
            In turn, each player either beats the last play or passes. Passing does not stop you
            playing later.
          </li>
          <li>
            After two passes in a row, whoever played last starts fresh with any combination. You
            cannot pass when you are starting.
          </li>
        </ol>
        <p className="howto-note">
          <strong>Bidding (not in this game yet):</strong> in the usual rules, players bid 1, 2 or 3
          points to be landlord and the highest bid wins. If everyone passes, the cards are dealt
          again. Here it is only a choice to take the role or pass, with no points or redeal.
        </p>
        <div className="howto-hand" role="img" aria-label="Three face-down landlord cards">
          {[0, 1, 2].map((index) => (
            <img key={index} className="howto-back" src={getCardBackImageUrl()} alt="" />
          ))}
        </div>
      </section>

      <section className="game-panel howto-section">
        <p className="eyebrow">CARD ORDER</p>
        <h2>Lowest to highest</h2>
        <p>Suits do not matter. 2 ranks above the ace, and the red joker is highest of all.</p>
        <Hand cards="3 4 5 6 7 8 9 10 J Q K A 2 SJ BJ" />
      </section>

      <section className="game-panel howto-section">
        <p className="eyebrow">COMBINATIONS</p>
        <h2>What you can play</h2>
        <div className="howto-combos">
          {COMBINATIONS.map((combo) => (
            <article key={combo.name}>
              <h3>{combo.name}</h3>
              <p>{combo.text}</p>
              <Hand cards={combo.cards} />
            </article>
          ))}
        </div>
      </section>

      <section className="game-panel howto-section">
        <p className="eyebrow">WHAT BEATS WHAT</p>
        <h2>Match it, or blow it up</h2>
        <ul>
          <li>
            Normally you must play the same combination, with the same number of cards, at a higher
            rank.
          </li>
          <li>
            The repeated cards decide the rank. In 8 8 8 4, only the 8s count. In straights and
            airplanes, the highest rank in the run counts.
          </li>
          <li>A bomb beats anything except a higher bomb or the rocket.</li>
          <li>The rocket beats everything.</li>
        </ul>
      </section>
    </main>
  );
}
