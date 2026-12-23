import type { GameState } from "../types";

const API = "http://localhost:8000";

async function apiRequest<T>(path: string, method = "GET", body?: object): Promise<T> {
  const response = await fetch(`${API}${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  const data = (await response.json()) as { detail?: unknown } & T;
  if (!response.ok) {
    throw new Error(
      typeof data.detail === "string" ? data.detail : "Something went wrong."
    );
  }

  return data;
}

export function getGameState() {
  return apiRequest<GameState>("/game/state");
}

export function createGame() {
  return apiRequest<GameState>("/game/new", "POST");
}

export function performGameAction(path: string, body?: object) {
  return apiRequest<GameState>(path, "POST", body);
}
