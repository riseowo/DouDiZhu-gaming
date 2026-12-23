import { useState } from "react";
import CardLab from "../features/card-lab/CardLab";
import GamePage from "../features/game/GamePage";

export default function App() {
  const [mode, setMode] = useState<"game" | "card-lab">("game");

  if (mode === "card-lab") {
    return <CardLab onBack={() => setMode("game")} />;
  }

  return <GamePage onOpenCardLab={() => setMode("card-lab")} />;
}
