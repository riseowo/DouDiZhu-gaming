import { playPopAway } from "./popAway";
import type { CardAnimationContext } from "./controller/types";

export async function playScore(context: CardAnimationContext) {
  await playPopAway(context);
  if (!context.isCurrent(context.run)) return;

  const reward = context.spawn(
    {
      zIndex: "4",
      font: "900 34px system-ui",
      color: "#2f8f4e",
      webkitTextStroke: "5px #fff",
      paintOrder: "stroke fill",
      whiteSpace: "nowrap",
    },
    [
      { transform: "translate(-50%,-50%) scale(.3)" },
      { transform: "translate(-50%,-90%) scale(1.35)", offset: 0.2 },
      { transform: "translate(-50%,-100%) scale(1)", offset: 0.35 },
      { transform: "translate(-50%,-140%) scale(1)", opacity: 1, offset: 0.75 },
      { transform: "translate(-50%,-180%) scale(.8)", opacity: 0 },
    ],
    850
  );
  reward.textContent = "+$5";
}
