import { playSmoke } from "./smoke";
import type { CardAnimationContext } from "./controller/types";

const HANG_MS = 420;
const FALL_MS = 190;
const SHAKE = 14;

export async function playDrop(context: CardAnimationContext) {
  context.card.style.zIndex = "3";

  const air = (scale: number, tilt: number): Keyframe => ({
    transform: `perspective(600px) scale(${scale}) rotateX(${tilt}deg) rotate(-7deg)`,
    boxShadow: "0 70px 24px #0002",
  });
  const flat: Keyframe = {
    transform: "perspective(600px) scale(1) rotateX(0deg) rotate(0deg)",
    boxShadow: "0 3px 0 #0002",
  };

  context.blip(420);
  await context.done(
    context.animate(
      context.card,
      [air(0, 25), { ...air(2.4, 25), offset: 0.7 }, air(2.2, 25)],
      240
    )
  );

  await context.wait(HANG_MS);
  if (!context.isCurrent(context.run)) return;

  await context.done(
    context.animate(
      context.card,
      [air(2.2, 25), flat],
      FALL_MS,
      "cubic-bezier(.55,0,1,.6)"
    )
  );
  if (!context.isCurrent(context.run)) return;

  context.card.style.zIndex = "1";
  void context.animate(
    context.card,
    [flat, { transform: "scale(1.1,.92)" }, { transform: "scale(.97,1.03)" }, flat],
    180
  );
  playSmoke(context);
  context.blip(70, 0.25);
  void context.animate(
    context.stage,
    [0, 1, -0.8, 0.6, -0.4, 0.2, 0].map((value) => ({
      transform: `translate(${value * SHAKE * 0.5}px, ${value * SHAKE}px)`,
    })),
    300,
    "linear"
  );
}
