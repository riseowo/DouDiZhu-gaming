# 🃏 Dou Dizhu (斗地主)

> Chinese grandpa game. Three players. One landlord. Generational beef.

A from-scratch implementation of Dou Dizhu in Python.

---

## 🃏 Combinations

| Combination | Example |
|---|---|
| Single | `3` |
| Pair | `3 3` |
| Triple | `3 3 3` |
| Triple + Single | `3 3 3 4` |
| Triple + Pair | `3 3 3 4 4` |
| Straight | `3 4 5 6 7` |
| Double Straight | `3 3 4 4 5 5` |
| Airplane | `3 3 3 4 4 4` |
| Airplane + Singles | `3 3 3 4 4 4 5 6` |
| Airplane + Pairs | `3 3 3 4 4 4 5 5 6 6` |
| 💣 Bomb | `3 3 3 3` |
| 🚀 Rocket | `🃏 🃏` |

---

## 💥 Hierarchy of Destruction

```text
           🚀 ROCKET
               │
           💣 BOMB
               │
       Regular Combinations
               │
         Your Strategy
               │
        Your Emotional
          Well-being
```

---

## 🛠️ Tech Stack

- **Python** — Game engine
- **React + TypeScript** — Frontend
- **FastAPI** — API
- **Pytest** — Unit testing

## 📁 Project Structure

```text
backend/
  enums.py                 Shared card and combination enums
  cards.py                 Card model
  deck.py                  Deck creation and dealing
  combination.py           Combination classification and comparison
  player.py                Player hand and play rules
  game.py                  Game state and turn rules
  main.py                  FastAPI endpoints and serialization
frontend/src/
  app/                     Application-level screen selection
  features/
    game/                  Game API, state hook, and UI components
    card-lab/              Card preview and editor controls
  animations/card/         Reusable card animation effects
  main.tsx                 Frontend entry point
tests/                     Backend tests
```

---

## 🚧 Roadmap

- [x] Card and deck representation
- [x] Deck shuffling and dealing
- [x] Combination classification
- [x] Combination comparison
- [x] Player hand management
- [x] Turn management
- [x] Win conditions
- [ ] Unit testing
- [ ] Interactive frontend
- [ ] Satisfying card animations
- [ ] Developer hand editor
- [ ] Landlord bidding
- [ ] Rule-based AI opponents
- [ ] Reinforcement learning agents
- [ ] Multiplayer
- [ ] Defeat my grandfather

---

## 🧪 Testing

```bash
pytest -v
```

Because losing to your grandfather is acceptable. Losing to an indexing bug is not.

---

## 📜 Unwritten Rules

1. Do not bomb your teammate.
2. Never underestimate a single three.
3. If you have both jokers, make it count.
4. Blaming the deck is a valid debugging strategy.
5. The landlord must suffer.

---

*Built with Python, spite, and ancestral expectations.*