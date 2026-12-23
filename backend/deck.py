import random
from .cards import Card
from .enums import CardValue, Suit


class Deck:
    def __init__(self) -> None:
        self.deck: list[Card] = []

        for value in CardValue:
            for suit in Suit:
                if value in (CardValue.MINOR_JOKER, CardValue.MAJOR_JOKER):
                    continue
                if suit in (Suit.MINOR, Suit.MAJOR):
                    continue

                self.deck.append(Card(value=value, suit=suit))
        
        minorJoker = Card(value=CardValue.MINOR_JOKER, suit=Suit(Suit.MINOR))
        majorJoker = Card(value=CardValue.MAJOR_JOKER, suit=Suit(Suit.MAJOR))

        self.deck.append(minorJoker)
        self.deck.append(majorJoker)

    def deal(self) -> list[list[Card]]:
        random.shuffle(self.deck)
        hands: list[list[Card]] = [[], [], [], []]

        for i in range(51):
            hands[i % 3].append(self.deck[i])

        hands[3] = self.deck[51:]

        return hands