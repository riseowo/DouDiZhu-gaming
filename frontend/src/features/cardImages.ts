const cardImages = import.meta.glob<string>("./card-images/*.webp", {
  eager: true,
  import: "default",
  query: "?url",
});

const suitCodes: Record<string, string> = {
  CLUBS: "C",
  SPADES: "S",
  HEARTS: "H",
  DIAMONDS: "D",
};

export function getCardImageUrl(rank: string, suit: string) {
  const normalizedSuit = suit.toUpperCase();
  const fileName =
    rank === "SJ" || normalizedSuit === "MINOR"
      ? "joker_black.webp"
      : rank === "BJ" || normalizedSuit === "MAJOR"
        ? "joker_red.webp"
        : `${rank}${suitCodes[normalizedSuit] ?? normalizedSuit}.webp`;

  return cardImages[`./card-images/${fileName}`];
}

export function getCardBackImageUrl() {
  return cardImages["./card-images/back.webp"];
}
