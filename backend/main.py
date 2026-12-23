from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from cards import Suit
from game import Game
from player import Player


app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# -------------------------------------------------------------------
# Game setup
# -------------------------------------------------------------------

game: Game | None = None


# -------------------------------------------------------------------
# Card serialization
# -------------------------------------------------------------------

CARD_LABELS = {
    "THREE": "3",
    "FOUR": "4",
    "FIVE": "5",
    "SIX": "6",
    "SEVEN": "7",
    "EIGHT": "8",
    "NINE": "9",
    "TEN": "10",
    "JACK": "J",
    "QUEEN": "Q",
    "KING": "K",
    "ACE": "A",
    "TWO": "2",
    "MINOR_JOKER": "JOKER",
    "MAJOR_JOKER": "JOKER",
}

SUIT_SYMBOLS = {
    "CLUBS": "♣",
    "SPADES": "♠",
    "HEARTS": "♥",
    "DIAMONDS": "♦",
    "MINOR": "★",
    "MAJOR": "★",
}


def serialize_card(card):
    return {
        "value": card.value.name,
        "rank": CARD_LABELS[card.value.name],
        "suit": card.suit.name,
        "symbol": SUIT_SYMBOLS[card.suit.name],
        "red": card.suit in (Suit.HEARTS, Suit.DIAMONDS, Suit.MAJOR),
    }


# -------------------------------------------------------------------
# Request models
# -------------------------------------------------------------------

class LandlordRequest(BaseModel):
    index: int


class PlayRequest(BaseModel):
    indices: list[int]


# -------------------------------------------------------------------
# Helpers
# -------------------------------------------------------------------

def get_game() -> Game:
    if game is None:
        raise HTTPException(
            status_code=400,
            detail="No game has been started. Create a new game first.",
        )
    return game


def serialize_game(current_game: Game):
    return {
        "players": [
            {
                "name": player.name,
                "hand": [serialize_card(card) for card in player.hand],
            }
            for player in current_game.players
        ],
        "landlord": current_game.landlord,
        "landlord_cards": [
            serialize_card(card) for card in current_game.landlord_cards
        ],
        "current_player": current_game.current_player,
        "last_play": (
            [serialize_card(card) for card in current_game.last_play]
            if current_game.last_play is not None
            else None
        ),
        "last_player": current_game.last_player,
        "passes": current_game.passes,
        "winner": (
            current_game.winner.name
            if current_game.winner is not None
            else None
        ),
        "last_combination": (
            current_game.get_last_combination().name
            if current_game.get_last_combination() is not None
            else None
        ),
    }


# -------------------------------------------------------------------
# Endpoints
# -------------------------------------------------------------------

@app.get("/")
def root():
    return {"message": "Dou Dizhu API is running"}


@app.post("/game/new")
def new_game():
    global game

    players = [
        Player("You"),
        Player("Player 2"),
        Player("Player 3"),
    ]

    game = Game(players)
    game.deal()

    return serialize_game(game)


@app.get("/game/state")
def get_game_state():
    current_game = get_game()
    return serialize_game(current_game)


@app.post("/game/landlord")
def choose_landlord(request: LandlordRequest):
    current_game = get_game()

    if current_game.landlord is not None:
        raise HTTPException(
            status_code=400,
            detail="The landlord has already been chosen.",
        )

    if request.index not in range(3):
        raise HTTPException(
            status_code=400,
            detail="Landlord index must be 0, 1, or 2.",
        )

    current_game.set_landlord(request.index)

    return serialize_game(current_game)


@app.post("/game/play")
def play_cards(request: PlayRequest):
    current_game = get_game()

    if current_game.landlord is None:
        raise HTTPException(
            status_code=400,
            detail="Choose a landlord before playing.",
        )

    if current_game.is_over():
        raise HTTPException(
            status_code=400,
            detail="The game is already over.",
        )

    success = current_game.play(request.indices)

    if not success:
        raise HTTPException(
            status_code=400,
            detail="Invalid play.",
        )

    return serialize_game(current_game)


@app.post("/game/pass")
def pass_turn():
    current_game = get_game()

    if current_game.landlord is None:
        raise HTTPException(
            status_code=400,
            detail="Choose a landlord before passing.",
        )

    if current_game.is_over():
        raise HTTPException(
            status_code=400,
            detail="The game is already over.",
        )

    success = current_game.pass_turn()

    if not success:
        raise HTTPException(
            status_code=400,
            detail="You cannot pass right now.",
        )

    return serialize_game(current_game)