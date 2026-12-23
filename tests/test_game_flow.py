import pytest
from fastapi import HTTPException

from backend import main as game_api


def test_landlord_claim_route_is_registered():
    assert "/game/landlord/claim" in game_api.app.openapi()["paths"]


def test_new_game_deals_hands_and_reserves_landlord_cards():
    state = game_api.new_game()

    assert state["phase"] == "bidding"
    assert state["landlord"] is None
    assert [len(player["hand"]) for player in state["players"]] == [17, 17, 17]
    assert len(state["landlord_cards"]) == 3


@pytest.mark.parametrize("passes_before_claim, expected_landlord", [(0, 0), (1, 1)])
def test_claiming_landlord_starts_play_and_refresh_preserves_phase(
    passes_before_claim, expected_landlord
):
    initial_state = game_api.new_game()
    for _ in range(passes_before_claim):
        game_api.pass_landlord()

    claimed_state = game_api.claim_landlord()

    assert claimed_state["phase"] == "playing"
    assert claimed_state["landlord"] == expected_landlord
    assert claimed_state["current_player"] == expected_landlord
    assert len(claimed_state["players"][expected_landlord]["hand"]) == 20
    assert len(claimed_state["landlord_cards"]) == 3

    refreshed_state = game_api.get_game_state()
    assert refreshed_state["phase"] == "playing"
    assert refreshed_state["current_player"] == expected_landlord


def test_two_passes_force_the_last_player_to_become_landlord():
    game_api.new_game()

    first_pass = game_api.pass_landlord()
    assert first_pass["phase"] == "bidding"
    assert first_pass["bidding_player"] == 1
    assert first_pass["landlord"] is None

    final_state = game_api.pass_landlord()
    assert final_state["phase"] == "playing"
    assert final_state["landlord"] == 2
    assert final_state["current_player"] == 2
    assert len(final_state["players"][2]["hand"]) == 20


def test_landlord_cards_do_not_remain_available_after_the_first_play():
    game_api.new_game()
    claimed_state = game_api.claim_landlord()
    assert len(claimed_state["landlord_cards"]) == 3

    played_state = game_api.play_cards(game_api.PlayRequest(indices=[0]))

    assert played_state["phase"] == "playing"
    assert played_state["landlord_cards"] == []
    assert game_api.get_game_state()["landlord_cards"] == []


def test_landlord_cannot_be_claimed_twice():
    game_api.new_game()
    game_api.claim_landlord()

    with pytest.raises(HTTPException) as error:
        game_api.claim_landlord()

    assert error.value.status_code == 400
    assert game_api.get_game_state()["phase"] == "playing"
