import { useState } from "react";
import HowToPlay from "../how-to-play/HowToPlay";
import GameHeader from "./components/GameHeader";
import GameSetupPanel from "./components/GameSetupPanel";
import GameStatusPanel from "./components/GameStatusPanel";
import PlayersGrid from "./components/PlayersGrid";
import TurnControls from "./components/TurnControls";
import { useGame } from "./hooks/useGame";
import "./GamePage.css";

type GamePageProps = {
  onOpenCardLab: () => void;
};

export default function GamePage({ onOpenCardLab }: GamePageProps) {
  const {
    game,
    selectedCards,
    error,
    busy,
    createNewGame,
    performAction,
    toggleCard,
  } = useGame();
  const [showHowToPlay, setShowHowToPlay] = useState(false);

  const currentPlayer = game?.players[game.current_player];
  const gameOver = game?.phase === "finished";

  // Rendered from here so the game in progress stays in state.
  if (showHowToPlay) {
    return <HowToPlay onBack={() => setShowHowToPlay(false)} />;
  }

  return (
    <main className="game-page">
      <GameHeader
        busy={busy}
        hasGame={game !== null}
        onNewGame={createNewGame}
        onOpenCardLab={onOpenCardLab}
        onOpenHowToPlay={() => setShowHowToPlay(true)}
      />
      {error && <p className="error-message">{error}</p>}

      {game?.phase === "bidding" && (
        <>
          <PlayersGrid
            game={game}
            selectedCards={selectedCards}
            busy={busy}
            gameOver={false}
            canSelectCards={false}
            onToggleCard={toggleCard}
          />
          <GameSetupPanel
            playerName={game.players[game.bidding_player].name}
            busy={busy}
            onClaim={() => void performAction("/game/landlord/claim")}
            onPass={() => void performAction("/game/landlord/pass")}
          />
        </>
      )}

      {game && game.phase !== "bidding" && (
        <>
          <GameStatusPanel game={game} gameOver={gameOver} />
          <PlayersGrid
            game={game}
            selectedCards={selectedCards}
            busy={busy}
            gameOver={gameOver}
            canSelectCards={game.phase === "playing"}
            onToggleCard={toggleCard}
          />
          {!gameOver && currentPlayer && (
            <TurnControls
              playerName={currentPlayer.name}
              selectedCount={selectedCards.length}
              busy={busy}
              canPass={game.last_play !== null}
              onPlay={() =>
                void performAction("/game/play", { indices: selectedCards })
              }
              onPass={() => void performAction("/game/pass")}
            />
          )}
        </>
      )}
    </main>
  );
}
