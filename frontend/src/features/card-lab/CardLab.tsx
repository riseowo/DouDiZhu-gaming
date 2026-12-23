import CardPreview from "./components/CardPreview";
import "./CardLab.css";

type CardLabProps = {
  onBack: () => void;
};

export default function CardLab({ onBack }: CardLabProps) {
  return (
    <main className="cardlab-page">
      <header className="cardlab-header">
        <div>
          <p className="cardlab-eyebrow">DOU DIZHU · WORKSHOP</p>
          <h1>Card Laboratory</h1>
          <p className="cardlab-subtitle">Inspect card designs and test visual effects.</p>
        </div>
        <button type="button" className="cardlab-back" onClick={onBack}>
          ← Back to Game
        </button>
      </header>

      <CardPreview />
    </main>
  );
}
