# 🪄 The Dou Dizhu Frontend

> The cards are virtual. The family grudges are rendered in high definition.

A React + TypeScript frontend for the game, powered by Vite and an unreasonable
number of CSS transforms.

## 🚀 Run the Thing

```bash
npm install
npm run dev
```

Need to make sure it still builds before declaring victory?

```bash
npm run build
npm run lint
```

## 🗂️ Where the Cardboard Lives

- `src/app/` — Decides which screen is on stage. It has a clipboard.
- `src/features/game/` — Game UI, API calls, and state. The rules live on the
  backend; this folder mostly tries to keep everyone informed.
- `src/features/card-lab/` — A card workshop for inspecting, editing, and
  dramatically flipping one card at a time.
- `src/animations/card/` — Reusable card effects, including pop-in, pop-away,
  score, and drop. Use responsibly; the cards have already been through enough.
- `src/main.tsx` — Starts React and imports the global styles. The curtain goes
  up here.

## 🧪 Quality Control

The production build checks TypeScript and bundles the app. ESLint checks that
the code has not started playing its own game.

---

*Built with React, TypeScript, Vite, and a tiny deck of dramatic possibilities.*
