
import { useEffect, useState } from "react";

const API = "http://localhost:8000";

type CardData = {
    value: string;
    rank: string;
    suit: string;
    symbol: string;
    red: boolean;
};

type PlayerState = {
    name: string;
    hand: CardData[];
};

type GameState = {
    phase: "bidding" | "playing" | "finished";
    players: PlayerState[];
    landlord: number | null;
    landlord_cards: CardData[];
    current_player: number;
    bidding_player: number;
    bidding_passes: number;
    last_play: CardData[] | null;
    last_player: number | null;
    passes: number;
    winner: string | null;
    last_combination: string | null;
};

async function apiRequest(path: string, method = "GET", body?: object) {
    const response = await fetch(`${API}${path}`, {
        method,
        headers: { "Content-Type": "application/json" },
        ...(body ? { body: JSON.stringify(body) } : {}),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.detail || "Something went wrong.");
    }

    return data;
}

const VALUE_ORDER = [
    "THREE", "FOUR", "FIVE", "SIX", "SEVEN",
    "EIGHT", "NINE", "TEN", "JACK", "QUEEN",
    "KING", "ACE", "TWO", "MINOR_JOKER", "MAJOR_JOKER",
];

function sortCards(cards: CardData[]) {
    return [...cards].sort(
        (a, b) => VALUE_ORDER.indexOf(a.value) - VALUE_ORDER.indexOf(b.value)
    );
}

function CardButton({
    card,
    selected,
    disabled,
    onClick,
}: {
    card: CardData;
    selected?: boolean;
    disabled?: boolean;
    onClick?: () => void;
}) {
    return (
        <button
            disabled={disabled}
            onClick={onClick}
            style={{
                ...styles.card,
                color: card.red ? "#c43b38" : "#222",
                ...(selected ? styles.selectedCard : {}),
            }}
            title={`${card.value} of ${card.suit}`}
        >
            <span style={styles.cardRank}>{card.rank}</span>
            <span style={styles.cardSuit}>{card.symbol}</span>
        </button>
    );
}

export default function App() {
    const [game, setGame] = useState<GameState | null>(null);
    const [selectedCards, setSelectedCards] = useState<number[]>([]);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    async function createGame() {
        try {
            setBusy(true);
            setError("");

            const state = await apiRequest("/game/new", "POST");

            setGame(state);
            setSelectedCards([]);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to create game.");
        } finally {
            setBusy(false);
        }
    }

    async function performAction(path: string, body?: object) {
        try {
            setBusy(true);
            setError("");

            const state = await apiRequest(path, "POST", body);

            setGame(state);
            setSelectedCards([]);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Action failed.");
        } finally {
            setBusy(false);
        }
    }

    function toggleCard(index: number) {
        setSelectedCards(previous =>
            previous.includes(index)
                ? previous.filter(i => i !== index)
                : [...previous, index]
        );
    }

    useEffect(() => {
        createGame();
    }, []);

    if (!game) {
        return (
            <main style={styles.container}>
                <h1>Dou Dizhu</h1>
                <p>Chinese grandpa game with a landlord.</p>
                <p>{busy ? "Dealing cards..." : error}</p>
                {!busy && (
                    <button onClick={createGame}>New Game</button>
                )}
            </main>
        );
    }

    const currentPlayer = game.players[game.current_player];
    const bidding = game.phase === "bidding";
    const gameOver = game.phase === "finished";

    const displayedLastPlay = game.last_play
        ? sortCards(game.last_play)
        : [];

    return (
        <main style={styles.container}>
            <header style={styles.header}>
                <div>
                    <h1>Dou Dizhu</h1>
                    <p>Three-player hot-seat mode</p>
                </div>

                <button onClick={createGame} disabled={busy}>
                    New Game
                </button>
            </header>

            {error && <p style={styles.error}>{error}</p>}

            {bidding ? (
                <section style={styles.status}>
                    <h2>{currentPlayer.name}'s decision</h2>

                    <p>
                        Choose whether to become landlord.
                    </p>

                    <p>
                        {game.bidding_passes} of 2 players have passed.
                    </p>

                    <div style={styles.controls}>
                        <button
                            disabled={busy}
                            onClick={() =>
                                performAction("/game/landlord/claim")
                            }
                        >
                            Claim Landlord
                        </button>

                        <button
                            disabled={busy}
                            onClick={() =>
                                performAction("/game/landlord/pass")
                            }
                        >
                            Pass
                        </button>
                    </div>
                </section>
            ) : (
                <section style={styles.status}>
                    <h2>
                        {gameOver
                            ? `${game.winner} wins!`
                            : `${currentPlayer.name}'s turn`}
                    </h2>

                    <p>
                        Landlord: {game.players[game.landlord!]?.name}
                    </p>

                    {game.last_play ? (
                        <>
                            <p>
                                Last play:{" "}
                                {displayedLastPlay
                                    .map(c => c.rank + c.symbol)
                                    .join(", ")}
                            </p>

                            {game.last_combination && (
                                <p>Combination: {game.last_combination}</p>
                            )}
                        </>
                    ) : (
                        <p>No active combination — lead the round.</p>
                    )}

                    {game.last_player !== null && (
                        <p>
                            Last player:{" "}
                            {game.players[game.last_player]?.name}
                        </p>
                    )}
                </section>
            )}

            <section style={styles.players}>
                {game.players.map((player, playerIndex) => {
                    const isCurrent = bidding
                        ? playerIndex === game.bidding_player
                        : playerIndex === game.current_player;

                    return (
                        <div
                            key={playerIndex}
                            style={{
                                ...styles.player,
                                border: isCurrent
                                    ? "2px solid #c99b45"
                                    : "1px solid #555",
                            }}
                        >
                            <h2>
                                {player.name}

                                {playerIndex === game.landlord && (
                                    <span style={styles.landlord}>
                                        {" "}LANDLORD
                                    </span>
                                )}

                                {bidding && isCurrent && (
                                    <span style={styles.landlord}>
                                        {" "}DECIDING
                                    </span>
                                )}
                            </h2>

                            <p>{player.hand.length} cards</p>

                            <div style={styles.hand}>
                                {player.hand.map((card, cardIndex) => {
                                    const selected =
                                        !bidding &&
                                        isCurrent &&
                                        selectedCards.includes(cardIndex);

                                    return (
                                        <CardButton
                                            key={`${card.value}-${card.suit}-${cardIndex}`}
                                            card={card}
                                            selected={selected}
                                            disabled={
                                                !isCurrent ||
                                                bidding ||
                                                busy ||
                                                gameOver
                                            }
                                            onClick={() => toggleCard(cardIndex)}
                                        />
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}
            </section>

            {bidding && (
                <section style={styles.status}>
                    <h3>Landlord cards</h3>
                    <p>These three cards are set aside until someone claims landlord.</p>

                    <div style={styles.hand}>
                        {game.landlord_cards.map((card, index) => (
                            <CardButton
                                key={index}
                                card={card}
                                disabled
                            />
                        ))}
                    </div>
                </section>
            )}

            {!bidding && !gameOver && (
                <section style={styles.controls}>
                    <p>
                        Playing as: <strong>{currentPlayer.name}</strong>
                    </p>

                    <p>Selected cards: {selectedCards.length}</p>

                    <button
                        disabled={busy || selectedCards.length === 0}
                        onClick={() =>
                            performAction("/game/play", {
                                indices: selectedCards,
                            })
                        }
                    >
                        Play
                    </button>

                    <button
                        disabled={busy || game.last_play === null}
                        onClick={() => performAction("/game/pass")}
                    >
                        Pass
                    </button>
                </section>
            )}
        </main>
    );
}

const styles: Record<string, React.CSSProperties> = {
    container: {
        minHeight: "100vh",
        background: "#172e29",
        color: "#f3ead7",
        padding: "32px",
        fontFamily: "Arial, sans-serif",
    },
    header: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "32px",
    },
    panel: {
        background: "#25463c",
        padding: "24px",
        borderRadius: "12px",
    },
    status: {
        background: "#25463c",
        padding: "20px",
        borderRadius: "12px",
        marginBottom: "24px",
    },
    players: {
        display: "grid",
        gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
        gap: "16px",
    },
    player: {
        background: "#203b33",
        padding: "16px",
        borderRadius: "12px",
        minWidth: 0,
    },
    landlord: {
        color: "#e6b95e",
        fontSize: "12px",
    },
    hand: {
        display: "flex",
        flexWrap: "wrap",
        gap: "8px",
    },
    card: {
        background: "#fffdf5",
        border: "1px solid #d6cdbb",
        borderRadius: "9px",
        width: "64px",
        height: "94px",
        flexShrink: 0,
        padding: "6px",
        cursor: "pointer",
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        justifyContent: "space-between",
        boxShadow: "2px 3px 6px rgba(0,0,0,0.2)",
        transition: "transform 0.15s ease",
    },
    cardRank: {
        fontSize: "21px",
        fontWeight: 800,
    },
    cardSuit: {
        fontSize: "32px",
        alignSelf: "center",
        margin: "auto",
    },
    selectedCard: {
        background: "#fff2d0",
        transform: "translateY(-12px)",
        border: "2px solid #c99b45",
        boxShadow: "0 6px 12px rgba(0,0,0,0.3)",
    },
    controls: {
        display: "flex",
        gap: "12px",
        alignItems: "center",
        flexWrap: "wrap",
        marginTop: "24px",
        padding: "20px",
        background: "#25463c",
        borderRadius: "12px",
    },
    error: {
        color: "#ff9999",
        fontWeight: "bold",
    },
};
