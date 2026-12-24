export type CardAnimationName = "Pop in" | "Pop away" | "Pop + $" | "Drop" | "Boom";

export type CardAnimationContext = {
  card: HTMLElement;
  stage: HTMLElement;
  run: number;
  speed: number;
  isCurrent: (run: number) => boolean;
  animate: (
    element: Element,
    frames: Keyframe[],
    duration: number,
    easing?: string
  ) => Animation;
  done: (animation: Animation) => Promise<void>;
  wait: (duration: number) => Promise<void>;
  blip: (frequency: number, length?: number) => void;
  spawn: (
    style: Partial<CSSStyleDeclaration>,
    frames: Keyframe[],
    duration: number
  ) => HTMLElement;
};

export type CardAnimator = {
  play: (animation: CardAnimationName) => Promise<void>;
  reset: () => void;
  setSpeed: (speed: number) => void;
};
