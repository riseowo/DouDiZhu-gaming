import PlayingCard from "./PlayingCard";
import type { GameState } from "../types";

type PlayersGridProps = {
  game: GameState;
  selectedCards: number[];
  busy: boolean;
  gameOver: boolean;
  canSelectCards: boolean;
  onToggleCard: (index: number) => void;
};

export default function PlayersGrid({
  game,
  selectedCards,
  busy,
  gameOver,
  canSelectCards,
  onToggleCard,
}: PlayersGridProps) {
  const activePlayer =
    game.phase === "bidding" ? game.bidding_player : game.current_player;

  return (
    <section className="players-grid">
      {game.players.map((player, playerIndex) => {
        const isCurrent = playerIndex === activePlayer;

        return (
          <article
            key={playerIndex}
            className={`player-panel ${isCurrent ? "is-current" : ""}`}
          >
            <div className="player-heading">
              <h2>{player.name}</h2>
              {playerIndex === game.landlord && (
                <span className="landlord-tag">LANDLORD</span>
              )}
            </div>
            <p className="card-count">{player.hand.length} cards</p>
            <div className="player-hand">
              {player.hand.map((card, cardIndex) => {
                const selected = isCurrent && selectedCards.includes(cardIndex);

                return (
                  <PlayingCard
                    key={cardIndex}
                    card={card}
                    selected={selected}
                    disabled={!canSelectCards || !isCurrent || busy || gameOver}
                    onClick={() => onToggleCard(cardIndex)}
                  />
                );
              })}
            </div>
          </article>
        );
      })}
    </section>
  );
}
