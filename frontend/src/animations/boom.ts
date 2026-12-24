import boomImage from "./images/boom.webp";
import type { CardAnimationContext } from "./controller/types";

const LIFT_MS = 400;
const FALL_MS = 130;
const SHAKE_MS = 520;
const CARD_FLAT: Keyframe = {
  transform: "perspective(600px) translateY(0) scale(1) rotateX(0) rotate(0)",
  boxShadow: "0 3px 0 #0002",
};
const HIGH_SHADOW = "0 90px 36px #0003";

function createOverlay<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  style: Partial<CSSStyleDeclaration>,
  parent: HTMLElement = document.documentElement
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  Object.assign(element.style, {
    position: "fixed",
    pointerEvents: "none",
    ...style,
  });
  parent.append(element);
  return element;
}

async function animateOverlay(
  context: CardAnimationContext,
  element: HTMLElement,
  frames: Keyframe[],
  duration: number
) {
  try {
    await context.done(context.animate(element, frames, duration));
  } finally {
    element.remove();
  }
}

function pose(scale: number, y: number, tilt: number): Keyframe {
  return {
    transform: `perspective(600px) translateY(${y}px) scale(${scale}) rotateX(${tilt}deg) rotate(-8deg)`,
    boxShadow: HIGH_SHADOW,
  };
}

export async function playBoom(context: CardAnimationContext) {
  const { card } = context;
  const finalLift = pose(2.6, -70, 30);

  card.style.zIndex = "3";
  context.blip(220, 0.5);

  await context.done(
    context.animate(
      card,
      [
        { ...CARD_FLAT, offset: 0 },
        { ...pose(2.3, -40, 25), offset: 0.35 },
        { ...pose(2.35, -44, 25), offset: 0.8 },
        { ...finalLift, offset: 1 },
      ],
      LIFT_MS,
      "ease-in-out"
    )
  );
  if (!context.isCurrent(context.run)) return;

  await context.done(
    context.animate(
      card,
      [finalLift, CARD_FLAT],
      FALL_MS,
      "cubic-bezier(.6,0,1,.6)"
    )
  );
  if (!context.isCurrent(context.run)) return;

  context.blip(55, 0.6);
  context.blip(90, 0.3);
  card.style.zIndex = "1";

  const cardRect = card.getBoundingClientRect();
  const stageRect = context.stage.getBoundingClientRect();
  const size = Math.min(window.innerWidth, window.innerHeight) * 1.1;
  const image = createOverlay(
    "img",
    {
      position: "absolute",
      left: `${cardRect.left - stageRect.left + cardRect.width / 2 - size / 2}px`,
      top: `${cardRect.top - stageRect.top + cardRect.height / 2 - size / 2}px`,
      width: `${size}px`,
      height: `${size}px`,
      zIndex: "0",
    },
    context.stage
  );
  image.src = boomImage;
  image.alt = "";
  const boomAnimation = animateOverlay(
    context,
    image,
    [
      { transform: "scale(.2) rotate(-12deg)", opacity: 1 },
      { transform: "scale(1.12) rotate(2deg)", opacity: 1, offset: 0.12 },
      { transform: "scale(1) rotate(0)", opacity: 1, offset: 0.22 },
      { transform: "scale(1.06) rotate(1deg)", opacity: 1, offset: 0.6 },
      { transform: "scale(1.25) rotate(4deg)", opacity: 0 },
    ],
    950
  );

  const flash = createOverlay("div", {
    inset: "0",
    background: "#fff6dc",
    zIndex: "1001",
  });
  void animateOverlay(context, flash, [{ opacity: 0.85 }, { opacity: 0 }], 220);

  void context.animate(
    card,
    [
      CARD_FLAT,
      { transform: "scale(1.2,.82)", offset: 0.15 },
      { transform: "scale(1.2,.82)", offset: 0.45 },
      { transform: "scale(.95,1.06)", offset: 0.7 },
      CARD_FLAT,
    ],
    320
  );

  const shake = context.animate(
    document.body,
    [0, 1, -0.9, 0.75, -0.6, 0.45, -0.3, 0.15, 0].map((value) => ({
      transform: `translate(${value * 14}px, ${value * 26}px) rotate(${value * 0.6}deg)`,
    })),
    SHAKE_MS,
    "linear"
  );
  await context.done(shake);
  shake.cancel();
  await boomAnimation;
}
