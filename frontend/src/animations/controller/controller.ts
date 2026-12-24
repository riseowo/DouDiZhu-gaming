import { createAnimationRuntime } from "./animationRuntime";
import { createEffectSpawner } from "./effects";
import { createBlip } from "./sound";
import { playDrop } from "../drop";
import { playPopAway } from "../popAway";
import { playPopIn } from "../popIn";
import { playScore } from "../score";
import { playBoom } from "../boom";
import type {
  CardAnimationContext,
  CardAnimationName,
  CardAnimator,
} from "./types";

const effectsByName: Record<
  CardAnimationName,
  (context: CardAnimationContext) => Promise<void>
> = {
  "Pop in": playPopIn,
  "Pop away": playPopAway,
  "Pop + $": playScore,
  Drop: playDrop,
  Boom: playBoom,
};

export function createCardAnimator(card: HTMLElement, stage: HTMLElement): CardAnimator {
  const runtime = createAnimationRuntime(card, stage);
  const spawn = createEffectSpawner(card, stage, runtime.animate, runtime.done);
  const blip = createBlip();

  function reset() {
    runtime.reset();
    spawn.clear();
  }

  function contextFor(currentRun: number): CardAnimationContext {
    return {
      card,
      stage,
      run: currentRun,
      speed: runtime.speed,
      isCurrent: runtime.isCurrent,
      animate: runtime.animate,
      done: runtime.done,
      wait: runtime.wait,
      blip,
      spawn: spawn.create,
    };
  }

  return {
    setSpeed: runtime.setSpeed,
    reset,
    play(animation) {
      reset();
      return effectsByName[animation](contextFor(runtime.run));
    },
  };
}
