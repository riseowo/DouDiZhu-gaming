from enum import IntEnum
from random import shuffle
from collections import Counter
from dataclasses import dataclass

class Suit(IntEnum):
    CLUBS = 1
    SPADES = 2
    HEARTS = 3
    DIAMONDS = 4
    MINOR = 5 # for Jokers
    MAJOR = 6 # for Jokers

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

class Card:
    def __init__(self, value: CardValue, suit: Suit) -> None:
        self.value = value
        self.suit = suit

    def __gt__(self, other):
        if (self.value > other.value):
            return True
        return False