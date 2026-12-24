type Animate = (
  element: Element,
  frames: Keyframe[],
  duration: number,
  easing?: string
) => Animation;
type Done = (animation: Animation) => Promise<void>;

export function createEffectSpawner(
  card: HTMLElement,
  stage: HTMLElement,
  animate: Animate,
  done: Done
) {
  const effects = new Set<HTMLElement>();

  function create(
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

  function clear() {
    effects.forEach((effect) => effect.remove());
    effects.clear();
  }

  return { create, clear };
}
