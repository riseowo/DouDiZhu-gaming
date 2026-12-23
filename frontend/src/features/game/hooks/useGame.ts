import { useState } from "react";
import { createGame as requestNewGame, getGameState, performGameAction } from "../api/gameApi";
import type { GameState } from "../types";

export function useGame() {
  const [game, setGame] = useState<GameState | null>(null);
  const [selectedCards, setSelectedCards] = useState<number[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function refreshGame() {
    const state = await getGameState();
    setGame(state);
    setSelectedCards([]);
  }

  async function createNewGame() {
    try {
      setBusy(true);
      setError("");
      await requestNewGame();
      await refreshGame();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create game.");
    } finally {
      setBusy(false);
    }
  }

  async function performAction(path: string, body?: object) {
    try {
      setBusy(true);
      setError("");
      await performGameAction(path, body);
      await refreshGame();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action failed.");
    } finally {
      setBusy(false);
    }
  }

  function toggleCard(index: number) {
    setSelectedCards((previous) =>
      previous.includes(index)
        ? previous.filter((selectedIndex) => selectedIndex !== index)
        : [...previous, index]
    );
  }

  return {
    game,
    selectedCards,
    error,
    busy,
    createNewGame,
    performAction,
    toggleCard,
  };
}
