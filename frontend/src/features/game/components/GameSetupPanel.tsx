type GameSetupPanelProps = {
  playerName: string;
  busy: boolean;
  onClaim: () => void;
  onPass: () => void;
};

export default function GameSetupPanel({
  playerName,
  busy,
  onClaim,
  onPass,
}: GameSetupPanelProps) {
  return (
    <section className="game-panel landlord-panel">
      <div>
        <p className="eyebrow">BIDDING</p>
        <h2>{playerName}, choose whether to become landlord</h2>
      </div>
      <button disabled={busy} onClick={onClaim}>
        Become Landlord
      </button>
      <button className="secondary-button" disabled={busy} onClick={onPass}>
        Pass
      </button>
    </section>
  );
}
