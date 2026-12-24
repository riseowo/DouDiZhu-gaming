import type { CardAnimationContext } from "./controller/types";

export function playSmoke(context: CardAnimationContext) {
  for (let index = 0; index < 9; index++) {
    const angle = (index / 9) * Math.PI * 2;
    const size = 34 + Math.random() * 30;
    const x = Math.cos(angle) * 62;
    const y = Math.sin(angle) * 76;

    context.spawn(
      {
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: "50%",
        background: "#f4f1ea",
        zIndex: "0",
      },
      [
        {
          transform: `translate(calc(-50% + ${x * 0.4}px), calc(-50% + ${y * 0.4}px)) scale(.5)`,
          opacity: 1,
        },
        {
          transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) scale(1.2)`,
          opacity: 0.9,
          offset: 0.4,
        },
        {
          transform: `translate(calc(-50% + ${x * 1.3}px), calc(-50% + ${y * 1.3}px)) scale(.2)`,
          opacity: 0,
        },
      ],
      520
    );
  }
}
