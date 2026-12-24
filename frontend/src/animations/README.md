# Creating card animations

Animation effects live directly in this folder. The controller and shared
animation types live in `controller/`; image assets used by effects live in
`images/`.

## Add an animation

1. Create a module such as `flip.ts` and export an async function that accepts
   `CardAnimationContext`:

   ```ts
   import type { CardAnimationContext } from "./controller/types";

   export async function playFlip(context: CardAnimationContext) {
     const animation = context.animate(
       context.card,
       [{ transform: "rotateY(0deg)" }, { transform: "rotateY(180deg)" }],
       300
     );
     await context.done(animation);
     if (!context.isCurrent(context.run)) return;
   }
   ```

2. Register a user-facing name in the `CardAnimationName` union in
   `controller/types.ts`, then map that name to the function in
   `controller/controller.ts`.
3. Add the name to the `ANIMATIONS` list in
   `features/card-lab/components/CardControls.tsx` to expose it in the card
   lab.
4. If the effect uses an image, put it in `images/` and import it from the
   animation module. Vite will include the asset in the build.

## Animation context

- Use `context.animate()` for Web Animations API animations so `reset()` can
  cancel them.
- Use `context.done()` to await an animation and `context.wait()` for timed
  pauses. After an awaited pause or animation, check `context.isCurrent(context.run)`
  before starting the next step. This prevents a reset or another animation
  from allowing stale steps to continue.
- Use `context.spawn()` for temporary effects positioned over the card; the
  controller removes these on completion or reset.
- Use `context.blip()` for optional sound. Audio may be unavailable, so keep
  the visual animation usable without it.
- If an overlay must be positioned outside the stage, remove it when its
  animation completes and when it is cancelled.

Run `npm run build` and `npm run lint` from `frontend/` after adding an effect.
