import type { CardAnimationContext } from "./controller/types";

const SWELL = 1.18;

export async function playPopAway(context: CardAnimationContext) {
  await context.done(
    context.animate(
      context.card,
      [{ transform: "scale(1)" }, { transform: `scale(${SWELL})` }],
      80
    )
  );

  if (!context.isCurrent(context.run)) return;
  context.blip(520, 0.06);

  await context.done(
    context.animate(
      context.card,
      [
        { transform: `scale(${SWELL})`, opacity: 1 },
        { transform: "scale(0)", opacity: 1 },
      ],
      80,
      "ease-in"
    )
  );
}
