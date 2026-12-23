import pytest
from backend.cards import Card, CardValue
from backend.combination import Combination, CombinationType
from backend.deck import Deck


# ============================================================
# Helpers
# ============================================================

def make_cards(values: list[int]) -> list[Card]:
    """
    3–10 = numbered cards
    11 = J
    12 = Q
    13 = K
    14 = A
    15 = 2
    16 = Minor Joker
    17 = Major Joker
    """
    deck = Deck().deck

    regular_values = sorted({
        card.value
        for card in deck
        if card.value not in (
            CardValue.MINOR_JOKER,
            CardValue.MAJOR_JOKER
        )
    })

    rank_map = dict(zip(range(3, 16), regular_values))
    rank_map[16] = CardValue.MINOR_JOKER
    rank_map[17] = CardValue.MAJOR_JOKER

    available = deck.copy()
    cards = []

    for value in values:
        card = next(
            c for c in available
            if c.value == rank_map[value]
        )

        cards.append(card)
        available.remove(card)

    return cards


# ============================================================
# Basic Combinations
# ============================================================

@pytest.mark.parametrize("values, expected", [
    ([3], CombinationType.SINGLE),
    ([15], CombinationType.SINGLE),
    ([16], CombinationType.SINGLE),
    ([17], CombinationType.SINGLE),

    ([3, 3], CombinationType.PAIR),
    ([15, 15], CombinationType.PAIR),

    ([3, 3, 3], CombinationType.TRIPLE),

    ([3, 3, 3, 4], CombinationType.TRIPLE_WITH_SINGLE),
    ([3, 3, 3, 17], CombinationType.TRIPLE_WITH_SINGLE),

    ([3, 3, 3, 4, 4], CombinationType.TRIPLE_WITH_PAIR),

    ([3, 3, 3, 3], CombinationType.BOMB),
    ([15, 15, 15, 15], CombinationType.BOMB),

    ([16, 17], CombinationType.ROCKET),
])
def test_basic_combinations(values, expected):
    cards = make_cards(values)

    assert Combination.classify(cards) == expected


# ============================================================
# Straights
# ============================================================

@pytest.mark.parametrize("values, expected", [
    ([3, 4, 5, 6, 7], CombinationType.STRAIGHT),
    ([7, 8, 9, 10, 11, 12], CombinationType.STRAIGHT),
    ([10, 11, 12, 13, 14], CombinationType.STRAIGHT),
    (list(range(3, 15)), CombinationType.STRAIGHT),

    # Unsorted cards
    ([7, 3, 5, 4, 6], CombinationType.STRAIGHT),

    # Invalid straights
    ([3, 4, 5, 6], CombinationType.INVALID),
    ([3, 4, 5, 6, 8], CombinationType.INVALID),
    ([11, 12, 13, 14, 15], CombinationType.INVALID),
    ([12, 13, 14, 15, 16], CombinationType.INVALID),
    ([3, 4, 5, 6, 17], CombinationType.INVALID),
])
def test_straights(values, expected):
    cards = make_cards(values)

    assert Combination.classify(cards) == expected


# ============================================================
# Double Straights
# ============================================================

@pytest.mark.parametrize("values, expected", [
    ([3, 3, 4, 4, 5, 5], CombinationType.DOUBLE_STRAIGHT),

    ([6, 6, 7, 7, 8, 8, 9, 9],
     CombinationType.DOUBLE_STRAIGHT),

    ([12, 12, 13, 13, 14, 14],
     CombinationType.DOUBLE_STRAIGHT),

    # Too short
    ([3, 3, 4, 4], CombinationType.INVALID),

    # Non-consecutive
    ([3, 3, 4, 4, 6, 6], CombinationType.INVALID),

    # Contains 2
    ([13, 13, 14, 14, 15, 15], CombinationType.INVALID),

    # Incorrect frequencies
    ([3, 3, 3, 4, 4, 5], CombinationType.INVALID),
])
def test_double_straights(values, expected):
    cards = make_cards(values)

    assert Combination.classify(cards) == expected


# ============================================================
# Airplanes
# ============================================================

@pytest.mark.parametrize("values, expected", [
    ([3, 3, 3, 4, 4, 4],
     CombinationType.AIRPLANE),

    ([3, 3, 3, 4, 4, 4, 5, 5, 5],
     CombinationType.AIRPLANE),

    ([12, 12, 12, 13, 13, 13, 14, 14, 14],
     CombinationType.AIRPLANE),

    # Non-consecutive triples
    ([3, 3, 3, 5, 5, 5],
     CombinationType.INVALID),

    # Contains 2
    ([14, 14, 14, 15, 15, 15],
     CombinationType.INVALID),
])
def test_airplanes(values, expected):
    cards = make_cards(values)

    assert Combination.classify(cards) == expected


# ============================================================
# Airplanes With Singles
# ============================================================

@pytest.mark.parametrize("values, expected", [
    ([3, 3, 3, 4, 4, 4, 7, 8],
     CombinationType.AIRPLANE_WITH_SINGLES),

    ([3, 3, 3, 4, 4, 4, 5, 5, 5, 8, 9, 10],
     CombinationType.AIRPLANE_WITH_SINGLES),

    ([3, 3, 3, 4, 4, 4, 16, 17],
     CombinationType.AIRPLANE_WITH_SINGLES),

    # Non-consecutive triples
    ([3, 3, 3, 5, 5, 5, 7, 8],
     CombinationType.INVALID),

    # Incorrect number of attachments
    ([3, 3, 3, 4, 4, 4, 7],
     CombinationType.INVALID),
])
def test_airplane_with_singles(values, expected):
    cards = make_cards(values)

    assert Combination.classify(cards) == expected


# ============================================================
# Airplanes With Pairs
# ============================================================

@pytest.mark.parametrize("values, expected", [
    ([3, 3, 3, 4, 4, 4, 7, 7, 8, 8],
     CombinationType.AIRPLANE_WITH_PAIRS),

    ([3, 3, 3, 4, 4, 4, 5, 5, 5, 8, 8, 9, 9, 10, 10],
     CombinationType.AIRPLANE_WITH_PAIRS),

    # Non-consecutive triples
    ([3, 3, 3, 5, 5, 5, 7, 7, 8, 8],
     CombinationType.INVALID),

    # Incorrect attachments
    ([3, 3, 3, 4, 4, 4, 7, 7, 8, 9],
     CombinationType.INVALID),
])
def test_airplane_with_pairs(values, expected):
    cards = make_cards(values)

    assert Combination.classify(cards) == expected


# ============================================================
# Four With Attachments
# ============================================================

@pytest.mark.parametrize("values, expected", [
    ([3, 3, 3, 3, 4, 5],
     CombinationType.INVALID),

    ([3, 3, 3, 3, 4, 4, 5, 5],
     CombinationType.INVALID),

    ([3, 3, 3, 3, 4],
     CombinationType.INVALID),

    ([3, 3, 3, 3, 4, 4, 5, 6],
     CombinationType.INVALID),
])
def test_four_with_attachments(values, expected):
    cards = make_cards(values)

    assert Combination.classify(cards) == expected


# ============================================================
# Invalid Combinations
# ============================================================

@pytest.mark.parametrize("values", [
    [],
    [3, 4],
    [3, 4, 5],
    [3, 3, 4],
    [3, 3, 4, 4],
    [3, 5, 7, 9],
    [3, 3, 4, 4, 5],
    [3, 3, 3, 4, 5],
    [3, 3, 3, 4, 4, 5],
    [3, 4, 5, 6, 7, 9],
])
def test_invalid_combinations(values):
    cards = make_cards(values)

    assert Combination.classify(cards) == CombinationType.INVALID


# ============================================================
# Primary Values
# ============================================================

@pytest.mark.parametrize("values, expected", [
    ([3], 3),
    ([7, 7], 7),
    ([8, 8, 8], 8),

    # Attachments should not determine strength
    ([8, 8, 8, 14], 8),
    ([8, 8, 8, 14, 14], 8),

    # Highest card determines straight strength
    ([3, 4, 5, 6, 7], 7),
    ([3, 3, 4, 4, 5, 5], 5),

    # Highest triple determines airplane strength
    ([3, 3, 3, 4, 4, 4], 4),
    ([3, 3, 3, 4, 4, 4, 13, 14], 4),

    # Four-of-a-kind determines strength
    ([7, 7, 7, 7], 7),

    ([16, 17], 17),
])
def test_primary_value(values, expected):
    cards = make_cards(values)

    assert Combination.get_primary(cards) == make_cards([expected])[0].value


def test_invalid_primary():
    cards = make_cards([3, 5, 7])

    with pytest.raises(ValueError):
        Combination.get_primary(cards)


# ============================================================
# Basic Comparison
# ============================================================

@pytest.mark.parametrize("play, previous, expected", [
    # Singles
    ([4], [3], True),
    ([3], [4], False),
    ([3], [3], False),
    ([17], [15], True),

    # Pairs
    ([4, 4], [3, 3], True),
    ([3, 3], [4, 4], False),
    ([4, 4], [4, 4], False),

    # Triples
    ([4, 4, 4], [3, 3, 3], True),
    ([3, 3, 3], [4, 4, 4], False),

    # Different combination types
    ([4, 4], [3], False),
    ([4, 4, 4], [3, 3], False),
    ([4, 4, 4, 5], [3, 3, 3], False),
])
def test_basic_comparison(play, previous, expected):
    assert Combination.beats(
        make_cards(play),
        make_cards(previous)
    ) == expected


# ============================================================
# Comparison With Attachments
# ============================================================

@pytest.mark.parametrize("play, previous, expected", [
    # Triple with single
    ([4, 4, 4, 3], [3, 3, 3, 14], True),
    ([3, 3, 3, 14], [4, 4, 4, 5], False),
    ([4, 4, 4, 3], [4, 4, 4, 14], False),

    # Triple with pair
    ([4, 4, 4, 3, 3], [3, 3, 3, 14, 14], True),
    ([3, 3, 3, 14, 14], [4, 4, 4, 5, 5], False),

    # Different attachment types
    ([4, 4, 4, 5, 5], [3, 3, 3, 4], False),

])
def test_attachment_comparison(play, previous, expected):
    assert Combination.beats(
        make_cards(play),
        make_cards(previous)
    ) == expected


# ============================================================
# Straight Comparison
# ============================================================

@pytest.mark.parametrize("play, previous, expected", [
    ([4, 5, 6, 7, 8], [3, 4, 5, 6, 7], True),

    ([3, 4, 5, 6, 7], [4, 5, 6, 7, 8], False),

    ([3, 4, 5, 6, 7], [3, 4, 5, 6, 7], False),

    # Different lengths
    ([4, 5, 6, 7, 8, 9], [3, 4, 5, 6, 7], False),

    # Double straights
    ([4, 4, 5, 5, 6, 6], [3, 3, 4, 4, 5, 5], True),

    ([4, 4, 5, 5, 6, 6, 7, 7],
     [3, 3, 4, 4, 5, 5], False),
])
def test_straight_comparison(play, previous, expected):
    assert Combination.beats(
        make_cards(play),
        make_cards(previous)
    ) == expected


# ============================================================
# Airplane Comparison
# ============================================================

@pytest.mark.parametrize("play, previous, expected", [
    # Plain airplane
    ([4, 4, 4, 5, 5, 5],
     [3, 3, 3, 4, 4, 4], True),

    # Different lengths
    ([4, 4, 4, 5, 5, 5, 6, 6, 6],
     [3, 3, 3, 4, 4, 4], False),

    # Single attachments
    ([4, 4, 4, 5, 5, 5, 3, 6],
     [3, 3, 3, 4, 4, 4, 13, 14], True),

    # Pair attachments
    ([4, 4, 4, 5, 5, 5, 3, 3, 6, 6],
     [3, 3, 3, 4, 4, 4, 13, 13, 14, 14], True),

    # Different attachment types
    ([4, 4, 4, 5, 5, 5, 6, 7],
     [3, 3, 3, 4, 4, 4, 8, 8, 9, 9], False),
])
def test_airplane_comparison(play, previous, expected):
    assert Combination.beats(
        make_cards(play),
        make_cards(previous)
    ) == expected


# ============================================================
# Bombs and Rockets
# ============================================================

@pytest.mark.parametrize("play, previous, expected", [
    # Bomb beats ordinary combinations
    ([3, 3, 3, 3], [15], True),
    ([3, 3, 3, 3], [15, 15], True),
    ([3, 3, 3, 3], [10, 11, 12, 13, 14], True),

    # Bomb vs bomb
    ([4, 4, 4, 4], [3, 3, 3, 3], True),
    ([3, 3, 3, 3], [4, 4, 4, 4], False),
    ([3, 3, 3, 3], [3, 3, 3, 3], False),

    # Ordinary combinations cannot beat bombs
    ([15], [3, 3, 3, 3], False),
    ([15, 15, 15], [3, 3, 3, 3], False),

    # Rocket beats everything
    ([16, 17], [15], True),
    ([16, 17], [15, 15, 15, 15], True),

    # Bomb cannot beat rocket
    ([15, 15, 15, 15], [16, 17], False),

    # Rocket cannot beat itself
    ([16, 17], [16, 17], False),
])
def test_bombs_and_rockets(play, previous, expected):
    assert Combination.beats(
        make_cards(play),
        make_cards(previous)
    ) == expected


# ============================================================
# Invalid Comparison
# ============================================================

@pytest.mark.parametrize("play, previous", [
    ([], [3]),
    ([3], []),
    ([3, 5], [3]),
    ([3], [3, 5]),
    ([3, 5], [4, 6]),
])
def test_invalid_comparison(play, previous):
    assert not Combination.beats(
        make_cards(play),
        make_cards(previous)
    )


# ============================================================
# Order Independence
# ============================================================

def test_classification_ignores_order():
    cards = make_cards([3, 3, 3, 4, 4, 4, 7, 8])

    expected = Combination.classify(cards)

    cards.reverse()

    assert Combination.classify(cards) == expected


def test_comparison_ignores_order():
    play = make_cards([3, 4, 5, 6, 7])
    previous = make_cards([4, 5, 6, 7, 8])

    play.reverse()
    previous.reverse()

    assert not Combination.beats(play, previous)


# ============================================================
# Non-Mutation
# ============================================================

def test_classify_does_not_modify_cards():
    cards = make_cards([3, 3, 3, 4, 4])
    original = cards.copy()

    Combination.classify(cards)

    assert cards == original


def test_beats_does_not_modify_cards():
    play = make_cards([4, 4, 4])
    previous = make_cards([3, 3, 3])

    original_play = play.copy()
    original_previous = previous.copy()

    Combination.beats(play, previous)

    assert play == original_play
    assert previous == original_previous