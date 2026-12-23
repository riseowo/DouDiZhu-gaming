from .enums import CardValue, Suit

class Card:
    def __init__(self, value: CardValue, suit: Suit) -> None:
        self.value = value
        self.suit = suit

    def __gt__(self, other):
        if (self.value > other.value):
            return True
        return False