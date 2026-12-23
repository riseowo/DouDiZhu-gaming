type TurnControlsProps = {
  playerName: string;
  selectedCount: number;
  busy: boolean;
  canPass: boolean;
  onPlay: () => void;
  onPass: () => void;
};

export default function TurnControls({
  playerName,
  selectedCount,
  busy,
  canPass,
  onPlay,
  onPass,
}: TurnControlsProps) {
  return (
    <section className="game-panel turn-controls">
      <p>
        Playing as: <strong>{playerName}</strong>
      </p>
      <p>Selected cards: {selectedCount}</p>
      <div className="header-actions">
        <button disabled={busy || selectedCount === 0} onClick={onPlay}>
          Play
        </button>
        <button className="secondary-button" disabled={busy || !canPass} onClick={onPass}>
          Pass
        </button>
      </div>
    </section>
  );
}
