import PlayingCard from "./PlayingCard";
import type { GameState } from "../types";

type GameStatusPanelProps = {
  game: GameState;
  gameOver: boolean;
};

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
          <span>Last play</span>
          {game.last_play ? (
            <span className="game-card-list">
              {game.last_play.map((card, index) => (
                <PlayingCard key={index} card={card} compact />
              ))}
            </span>
          ) : "No active combination"}
        </p>
        {game.phase !== "bidding" && game.landlord_cards.length > 0 && (
          <p>
            <span>Landlord cards</span>
            <span className="game-card-list">
              {game.landlord_cards.map((card, index) => (
                <PlayingCard key={index} card={card} compact />
              ))}
            </span>
          </p>
        )}
        {game.last_player !== null && (
          <p>
            <span>Last player</span>
            {game.players[game.last_player]?.name}
          </p>
        )}
      </div>
    </section>
  );
}
