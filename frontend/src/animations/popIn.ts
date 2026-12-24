import type { CardAnimationContext } from "./controller/types";

export async function playPopIn(context: CardAnimationContext) {
  context.blip(380);
  await context.done(
    context.animate(
      context.card,
      [
        { transform: "scale(0)" },
        { transform: "scale(1.2)", offset: 0.6 },
        { transform: "scale(.94)", offset: 0.82 },
        { transform: "scale(1)" },
      ],
      350
    )
  );
}
