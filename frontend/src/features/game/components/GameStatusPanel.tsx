import PlayingCard from "./PlayingCard";
import type { GameState } from "../types";

type GameStatusPanelProps = {
  game: GameState;
  gameOver: boolean;
};

function formatCombinationType(value: string) {
  return value
    .toLowerCase()
    .split("_")
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");
}

export default function GameStatusPanel({ game, gameOver }: GameStatusPanelProps) {
  const currentPlayer = game.players[game.current_player];

  return (
    <section className="game-panel game-status">
      <div>
        <p className="eyebrow">{gameOver ? "GAME OVER" : "CURRENT TURN"}</p>
        <h2>{gameOver ? `${game.winner} wins!` : `${currentPlayer.name}'s turn`}</h2>
      </div>
      <div className="status-details">
        <p>
          <span>Landlord</span>
          {game.landlord === null ? "" : game.players[game.landlord]?.name}
        </p>
        <p>
          <span>
            Last play
            {game.last_combination
              ? ` · ${formatCombinationType(game.last_combination)}`
              : ""}
          </span>
          {game.last_play ? (
            <span className="game-card-list">
              {game.last_play.map((card, index) => (
                <PlayingCard key={index} card={card} compact />
              ))}
            </span>
          ) : "No active combination"}
        </p>
        {game.last_player !== null && (
          <p>
            <span>Last player</span>
            {game.players[game.last_player]?.name}
          </p>
        )}
      </div>
      {game.phase !== "bidding" && game.landlord_cards.length > 0 && (
        <div className="landlord-cards-reveal">
          <span>Landlord cards</span>
          <div className="game-card-list">
            {game.landlord_cards.map((card, index) => (
              <PlayingCard key={index} card={card} compact />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
