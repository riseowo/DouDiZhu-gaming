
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
    players: PlayerState[];
    landlord: number | null;
    landlord_cards: CardData[];
    current_player: number;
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

export default function App() {
    const [game, setGame] = useState<GameState | null>(null);
    const [selectedCards, setSelectedCards] = useState<number[]>([]);
    const [landlordChoice, setLandlordChoice] = useState(0);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    async function refreshGame() {
        const state = await apiRequest("/game/state");
        setGame(state);
        setSelectedCards([]);
    }

    async function createGame() {
        try {
            setBusy(true);
            setError("");

            const state = await apiRequest("/game/new", "POST");
            setGame(state);
            setSelectedCards([]);
            setLandlordChoice(0);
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
        refreshGame().catch(() => {
            // No game exists yet. The user can create one.
        });
    }, []);

    if (!game) {
        return (
            <main style={styles.container}>
                <h1>Dou Dizhu</h1>
                <p>Chinese grandpa game with a landlord.</p>

                <button onClick={createGame} disabled={busy}>
                    {busy ? "Creating..." : "New Game"}
                </button>

                {error && <p style={styles.error}>{error}</p>}
            </main>
        );
    }

    const currentPlayer = game.players[game.current_player];
    const needsLandlord = game.landlord === null;
    const gameOver = game.winner !== null;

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

            {needsLandlord ? (
                <section style={styles.panel}>
                    <h2>Choose the Landlord</h2>

                    <select
                        value={landlordChoice}
                        onChange={e => setLandlordChoice(Number(e.target.value))}
                    >
                        {game.players.map((player, index) => (
                            <option key={index} value={index}>
                                {player.name}
                            </option>
                        ))}
                    </select>

                    <button
                        disabled={busy}
                        onClick={() =>
                            performAction("/game/landlord", {
                                index: landlordChoice,
                            })
                        }
                    >
                        Confirm Landlord
                    </button>
                </section>
            ) : (
                <>
                    <section style={styles.status}>
                        <h2>
                            {gameOver
                                ? `${game.winner} wins!`
                                : `${currentPlayer.name}'s turn`}
                        </h2>

                        <p>
                            Landlord: {game.players[game.landlord!]?.name}
                        </p>

                        <p>
                            {game.last_play
                                ? `Last play: ${game.last_play.map(c => c.rank + c.symbol).join(", ")}`
                                : "No active combination — lead the round."}
                        </p>

                        {game.last_combination && (
                            <p>Combination: {game.last_combination}</p>
                        )}

                        {game.last_player !== null && (
                            <p>
                                Last player: {game.players[game.last_player]?.name}
                            </p>
                        )}
                    </section>

                    <section style={styles.players}>
                        {game.players.map((player, playerIndex) => {
                            const isCurrent = playerIndex === game.current_player;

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
                                    </h2>

                                    <p>{player.hand.length} cards</p>

                                    <div style={styles.hand}>
                                        {player.hand.map((card, cardIndex) => {
                                            const selected =
                                                isCurrent &&
                                                selectedCards.includes(cardIndex);

                                            return (
                                                <button
                                                    key={`${card.value}-${card.suit}-${cardIndex}`}
                                                    disabled={
                                                        !isCurrent ||
                                                        busy ||
                                                        gameOver
                                                    }
                                                    onClick={() => toggleCard(cardIndex)}
                                                    style={{
                                                        ...styles.card,
                                                        color: card.red ? "#c43b38" : "#222",
                                                        ...(selected ? styles.selectedCard : {}),
                                                    }}
                                                    title={`${card.value} of ${card.suit}`}
                                                >
                                                    <span style={styles.cardRank}>
                                                        {card.rank}
                                                    </span>
                                                    <span style={styles.cardSuit}>
                                                        {card.symbol}
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}
                    </section>

                    {!gameOver && (
                        <section style={styles.controls}>
                            <p>
                                Playing as: <strong>{currentPlayer.name}</strong>
                            </p>

                            <p>
                                Selected cards: {selectedCards.length}
                            </p>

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
                </>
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
        display: "flex",
        gap: "16px",
        alignItems: "center",
        flexWrap: "wrap",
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
