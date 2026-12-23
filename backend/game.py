
from .cards import Card
from .combination import Combination
from .deck import Deck
from .enums import CombinationType
from .player import Player


class Game:
    def __init__(self, players: list[Player]):
        if len(players) != 3:
            raise ValueError("Exactly 3 players are required")

        self.players = players
        self.deck = Deck()

        self.landlord: int | None = None
        self.landlord_cards: list[Card] = []

        self.current_player: int = 0
        self.bidding_player: int = 0
        self.bidding_passes: int = 0

        self.last_play: list[Card] | None = None
        self.last_player: int | None = None
        self.passes: int = 0

        self.winner: Player | None = None

    def deal(self) -> None:
        hands = self.deck.deal()

        for i, player in enumerate(self.players):
            player.receive_cards(hands[i])

        self.landlord_cards = hands[3]

        self.landlord = None
        self.current_player = 0
        self.bidding_player = 0
        self.bidding_passes = 0

        self.last_play = None
        self.last_player = None
        self.passes = 0
        self.winner = None

    def claim_landlord(self, index: int) -> bool:
        if self.landlord is not None:
            return False

        if index != self.bidding_player:
            return False

        self._assign_landlord(index)
        return True

    def pass_landlord(self) -> bool:
        if self.landlord is not None:
            return False

        self.bidding_passes += 1

        if self.bidding_passes == 2:
            # The third player is forced to become landlord.
            forced_player = (self.bidding_player + 1) % 3
            self._assign_landlord(forced_player)
        else:
            self.bidding_player = (self.bidding_player + 1) % 3

        return True

    def _assign_landlord(self, index: int) -> None:
        self.landlord = index

        self.players[index].hand.extend(self.landlord_cards)
        self.players[index].hand.sort(key=lambda card: card.value)

        self.current_player = index

        self.last_play = None
        self.last_player = None
        self.passes = 0

    def next_player(self) -> None:
        self.current_player = (self.current_player + 1) % 3

    def play(self, indices: list[int]) -> bool:
        if self.landlord is None or self.is_over():
            return False

        player = self.players[self.current_player]

        if len(set(indices)) != len(indices):
            return False

        if any(i < 0 or i >= len(player.hand) for i in indices):
            return False

        cards = player.select_cards(indices)

        if not player.play_cards(indices, self.last_play):
            return False

        self.landlord_cards.clear()
        self.last_play = cards
        self.last_player = self.current_player
        self.passes = 0

        if player.has_won():
            self.winner = player
            return True

        self.next_player()
        return True

    def pass_turn(self) -> bool:
        if self.landlord is None or self.is_over():
            return False

        if self.last_play is None or self.last_player is None:
            return False

        self.passes += 1

        if self.passes == 2:
            self.last_play = None
            self.passes = 0
            self.current_player = self.last_player
        else:
            self.next_player()

        return True

    def is_over(self) -> bool:
        return self.winner is not None

    def get_current_player(self) -> Player:
        return self.players[self.current_player]

    def get_last_combination(self) -> CombinationType | None:
        if self.last_play is None:
            return None

        return Combination.classify(self.last_play)