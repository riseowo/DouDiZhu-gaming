import { playDrop } from "./drop";
import { playPopAway } from "./popAway";
import { playPopIn } from "./popIn";
import { playScore } from "./score";
import type {
  CardAnimationContext,
  CardAnimationName,
  CardAnimator,
} from "./types";

export function createCardAnimator(card: HTMLElement, stage: HTMLElement): CardAnimator {
  let speed = 1;
  let run = 0;
  let audio: AudioContext | null = null;
  const animations = new Set<Animation>();
  const effects = new Set<HTMLElement>();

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

  function blip(frequency: number, length = 0.09) {
    try {
      const context = (audio ||= new window.AudioContext());
      void context.resume();

      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const time = context.currentTime;

      oscillator.frequency.setValueAtTime(frequency, time);
      oscillator.frequency.exponentialRampToValueAtTime(frequency * 1.8, time + length);
      gain.gain.setValueAtTime(0.2, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + length);

      oscillator.connect(gain).connect(context.destination);
      oscillator.start();
      oscillator.stop(time + length);
    } catch {
      // Audio is optional; the visual effects still work if it is unavailable.
    }
  }

  function spawn(
    style: Partial<CSSStyleDeclaration>,
    frames: Keyframe[],
    duration: number
  ) {
    const element = document.createElement("div");
    element.dataset.fx = "";

    const cardRect = card.getBoundingClientRect();
    const stageRect = stage.getBoundingClientRect();
    Object.assign(element.style, {
      position: "absolute",
      pointerEvents: "none",
      left: `${cardRect.left - stageRect.left + cardRect.width / 2}px`,
      top: `${cardRect.top - stageRect.top + cardRect.height / 2}px`,
      ...style,
    });

    stage.append(element);
    effects.add(element);
    void done(animate(element, frames, duration)).then(() => {
      effects.delete(element);
      element.remove();
    });
    return element;
  }

  function reset() {
    run += 1;
    animations.forEach((animation) => animation.cancel());
    animations.clear();
    effects.forEach((effect) => effect.remove());
    effects.clear();

    card.style.removeProperty("transform");
    card.style.removeProperty("opacity");
    card.style.removeProperty("z-index");
    card.style.removeProperty("box-shadow");
    stage.style.removeProperty("transform");
  }

  function contextFor(currentRun: number): CardAnimationContext {
    return {
      card,
      stage,
      run: currentRun,
      speed,
      isCurrent: (id) => id === run,
      animate,
      done,
      wait: (duration) =>
        new Promise((resolve) => window.setTimeout(resolve, duration / speed)),
      blip,
      spawn,
    };
  }

  const effectsByName: Record<
    CardAnimationName,
    (context: CardAnimationContext) => Promise<void>
  > = {
    "Pop in": playPopIn,
    "Pop away": playPopAway,
    "Pop + $": playScore,
    Drop: playDrop,
  };

  return {
    setSpeed(value) {
      speed = value;
    },
    reset,
    play(animation) {
      reset();
      const context = contextFor(run);
      return effectsByName[animation](context);
    },
  };
}
