from typing import Counter
from cards import Card, CardValue

from enum import Enum, auto

class CombinationType(Enum):
    INVALID = auto()
    SINGLE = auto()
    PAIR = auto()
    TRIPLE = auto()
    TRIPLE_WITH_SINGLE = auto()
    TRIPLE_WITH_PAIR = auto()
    STRAIGHT = auto()
    DOUBLE_STRAIGHT = auto()
    AIRPLANE = auto()
    AIRPLANE_WITH_SINGLES = auto()
    AIRPLANE_WITH_PAIRS = auto()
    BOMB = auto()
    ROCKET = auto()

class Combination:
    @staticmethod
    def classify(cards: list[Card]) -> CombinationType:
        n = len(cards)
        counts = Counter(c.value for c in cards)
        freq = sorted(counts.values())
        values = sorted(counts.keys())

        if n == 1:
            return CombinationType.SINGLE

        if n == 2:
            if freq == [2]:
                return CombinationType.PAIR

            if set(values) == {CardValue.MINOR_JOKER, CardValue.MAJOR_JOKER}:
                return CombinationType.ROCKET

        if n == 3:
            if freq == [3]:
                return CombinationType.TRIPLE

        if n == 4:
            if freq == [4]:
                return CombinationType.BOMB
            if freq == [1, 3]:
                return CombinationType.TRIPLE_WITH_SINGLE

        if n == 5:
            if freq == [2, 3]:
                return CombinationType.TRIPLE_WITH_PAIR

        # Straight
        if n >= 5 and freq == [1] * n:
            if Combination.__isConsecutive(values):
                return CombinationType.STRAIGHT

        # Double straight
        if n >= 6 and n % 2 == 0 and freq == [2] * (n // 2):
            if Combination.__isConsecutive(values):
                return CombinationType.DOUBLE_STRAIGHT

        # Airplane
        if n >= 6 and n % 3 == 0 and freq == [3] * (n // 3):
            if Combination.__isConsecutive(values):
                return CombinationType.AIRPLANE

        # Airplane with attachments
        if n >= 8:
            return Combination.__classifyAirplaneWithWings(counts)

        return CombinationType.INVALID

    @staticmethod
    def __isConsecutive(values: list[CardValue]) -> bool:
        values = sorted(values)
        return (
            values[-1] < CardValue.TWO
            and values[-1] - values[0] == len(values) - 1
        )
    
    @staticmethod
    def __classifyAirplaneWithWings(
        counts: Counter
    ) -> CombinationType:
        n = sum(counts.values())

        triples = sorted(
            value for value, count in counts.items()
            if count == 3
        )

        if len(triples) < 2:
            return CombinationType.INVALID

        if not Combination.__isConsecutive(triples):
            return CombinationType.INVALID

        remaining = [
            count for count in counts.values()
            if count != 3
        ]

        k = len(triples)

        if n == 4 * k and sum(remaining) == k:
            return CombinationType.AIRPLANE_WITH_SINGLES

        if n == 5 * k and remaining == [2] * k:
            return CombinationType.AIRPLANE_WITH_PAIRS

        return CombinationType.INVALID

    @staticmethod
    def get_primary(cards: list[Card]) -> CardValue:
        counts = Counter(c.value for c in cards)
        combo_type = Combination.classify(cards)

        if combo_type == CombinationType.INVALID:
            raise ValueError("Invalid combination")

        if combo_type == CombinationType.ROCKET:
            return CardValue.MAJOR_JOKER

        if combo_type in (
            CombinationType.STRAIGHT,
            CombinationType.DOUBLE_STRAIGHT,
            CombinationType.AIRPLANE,
        ):
            return max(counts)

        if combo_type in (
            CombinationType.TRIPLE,
            CombinationType.TRIPLE_WITH_SINGLE,
            CombinationType.TRIPLE_WITH_PAIR,
            CombinationType.AIRPLANE_WITH_SINGLES,
            CombinationType.AIRPLANE_WITH_PAIRS,
        ):
            return max(value for value, count in counts.items() if count == 3)

        if combo_type in (
            CombinationType.BOMB,
        ):
            return max(value for value, count in counts.items() if count == 4)

        return max(counts)

    @staticmethod
    def beats(cards: list[Card], other: list[Card]) -> bool:
        a = Combination.classify(cards)
        b = Combination.classify(other)

        if CombinationType.INVALID in (a, b):
            return False

        if a == CombinationType.ROCKET:
            return b != CombinationType.ROCKET

        if b == CombinationType.ROCKET:
            return False

        if a == CombinationType.BOMB and b != CombinationType.BOMB:
            return True

        if b == CombinationType.BOMB and a != CombinationType.BOMB:
            return False

        if a != b or len(cards) != len(other):
            return False

        return Combination.get_primary(cards) > Combination.get_primary(other)  