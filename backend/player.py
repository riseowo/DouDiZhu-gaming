from .cards import Card
from .combination import Combination
from .enums import CombinationType


class Player:
    def __init__(self, name: str):
        self.name = name
        self.hand: list[Card] = []

    def receive_cards(self, cards: list[Card]) -> None:
        self.hand = sorted(cards, key=lambda card: card.value)

    def clear_hand(self) -> None:
        self.hand.clear()

    def can_play(self, cards: list[Card], last_play: list[Card] | None) -> bool:
        if not cards:
            return False

        # Verify ownership
        remaining = self.hand.copy()

        for card in cards:
            if card not in remaining:
                return False
            remaining.remove(card)

        # Validate combination
        if Combination.classify(cards) == CombinationType.INVALID:
            return False

        # Leading a new trick
        if last_play is None:
            return True

        return Combination.beats(cards, last_play)

    def play_cards(self, indices: list[int], last_play: list[Card] | None) -> bool:
        if len(set(indices)) != len(indices):
            return False

        if any(i < 0 or i >= len(self.hand) for i in indices):
            return False

        cards = self.select_cards(indices)

        if not self.can_play(cards, last_play):
            return False

        for card in cards:
            self.hand.remove(card)

        return True

    def select_cards(self, indices: list[int]) -> list[Card]:
        return [self.hand[i] for i in indices]

    def has_won(self) -> bool:
        return len(self.hand) == 0