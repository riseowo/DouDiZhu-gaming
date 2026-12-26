type GameHeaderProps = {
  busy: boolean;
  hasGame: boolean;
  onNewGame: () => void;
  onOpenCardLab: () => void;
  onOpenHowToPlay: () => void;
};

export default function GameHeader({
  busy,
  hasGame,
  onNewGame,
  onOpenCardLab,
  onOpenHowToPlay,
}: GameHeaderProps) {
  return (
    <header className="game-header">
      <div>
        <p className="eyebrow">THREE-PLAYER CARD GAME</p>
        <h1>Dou Dizhu</h1>
        <p className="subtitle">
          {hasGame ? "Three-player hot-seat mode" : "Chinese grandpa game with a landlord."}
        </p>
      </div>
      <div className="header-actions">
        <button className="secondary-button" onClick={onOpenHowToPlay}>
          How to Play
        </button>
        <button className="secondary-button" onClick={onOpenCardLab}>
          Card Lab
        </button>
        <button onClick={onNewGame} disabled={busy}>
          {busy ? "Creating..." : "New Game"}
        </button>
      </div>
    </header>
  );
}
