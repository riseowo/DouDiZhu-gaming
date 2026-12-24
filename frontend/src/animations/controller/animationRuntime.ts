type AnimationRuntime = {
  readonly run: number;
  readonly speed: number;
  isCurrent: (run: number) => boolean;
  animate: (
    element: Element,
    frames: Keyframe[],
    duration: number,
    easing?: string
  ) => Animation;
  done: (animation: Animation) => Promise<void>;
  wait: (duration: number) => Promise<void>;
  reset: () => void;
  setSpeed: (value: number) => void;
};

export function createAnimationRuntime(
  card: HTMLElement,
  stage: HTMLElement
): AnimationRuntime {
  let speed = 1;
  let run = 0;
  const animations = new Set<Animation>();

  function animate(element: Element, frames: Keyframe[], duration: number, easing = "ease-out") {
    const animation = element.animate(frames, {
      duration,
      easing,
      fill: "forwards",
    });
    animation.playbackRate = speed;
    animations.add(animation);
    return animation;
  }

  const done = (animation: Animation) =>
    animation.finished.then(
      () => undefined,
      () => undefined
    );

  function reset() {
    run += 1;
    animations.forEach((animation) => animation.cancel());
    animations.clear();

    card.style.removeProperty("transform");
    card.style.removeProperty("opacity");
    card.style.removeProperty("z-index");
    card.style.removeProperty("box-shadow");
    stage.style.removeProperty("transform");
  }

  return {
    get run() {
      return run;
    },
    get speed() {
      return speed;
    },
    isCurrent: (id) => id === run,
    animate,
    done,
    wait: (duration) =>
      new Promise((resolve) => window.setTimeout(resolve, duration / speed)),
    reset,
    setSpeed(value) {
      speed = value;
    },
  };
}
