export type CardState = {
  value: string;
  rank: string;
  suit: string;
  symbol: string;
  red: boolean;
};

export type PlayerState = {
  name: string;
  hand: CardState[];
};

export type GameState = {
  phase: "bidding" | "playing" | "finished";
  players: PlayerState[];
  landlord_cards: CardState[];
  landlord: number | null;
  bidding_player: number;
  current_player: number;
  last_play: CardState[] | null;
  last_combination: string | null;
  last_player: number | null;
  winner: string | null;
};

export function formatCard(card: CardState) {
  return `${card.rank}${card.symbol}`;
}
