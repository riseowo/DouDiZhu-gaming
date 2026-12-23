from enum import Enum, IntEnum, auto


class Suit(IntEnum):
    CLUBS = 1
    SPADES = 2
    HEARTS = 3
    DIAMONDS = 4
    MINOR = 5
    MAJOR = 6


class CardValue(IntEnum):
    THREE = 0
    FOUR = 1
    FIVE = 2
    SIX = 3
    SEVEN = 4
    EIGHT = 5
    NINE = 6
    TEN = 7
    JACK = 8
    QUEEN = 9
    KING = 10
    ACE = 11
    TWO = 12
    MINOR_JOKER = 13
    MAJOR_JOKER = 14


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
