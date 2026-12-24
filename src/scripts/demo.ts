/** Small helpers shared by the project demos in src/components/demos. */

export const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const rad = (deg: number) => (deg * Math.PI) / 180;

/** Reads a value from evenly spaced keyframes: at(0) is the first, at(1) the second. */
export function keyframe(frames: number[], t: number) {
  const i = clamp(Math.floor(t), 0, frames.length - 2);
  const k = clamp(t - i, 0, 1);
  return lerp(frames[i], frames[i + 1], k * k * (3 - 2 * k));
}

export const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Runs `init` on every demo of this kind on the page. */
export function demo(kind: string, init: (root: HTMLElement) => void) {
  document.querySelectorAll<HTMLElement>(`[data-demo="${kind}"]`).forEach(init);
}

/** Finds a part of the demo by its data-el name. */
export function el<T extends Element = HTMLElement>(root: Element, name: string) {
  const found = root.querySelector<T>(`[data-el="${name}"]`);
  if (!found) throw new Error(`Demo part "${name}" is missing`);
  return found;
}
export const input = (root: Element, name: string) => el<HTMLInputElement>(root, name);

/** Moves a number to a target over `ms`, calling `step` as it goes. Jumps with reduced motion. */
export function tween(from: number, to: number, ms: number, step: (v: number) => void) {
  if (still() || from === to) {
    step(to);
    return () => {};
  }
  let id = 0;
  const start = performance.now();
  const frame = (now: number) => {
    const t = clamp((now - start) / ms, 0, 1);
    step(lerp(from, to, t * t * (3 - 2 * t)));
    if (t < 1) id = requestAnimationFrame(frame);
  };
  id = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(id);
}

const NS = 'http://www.w3.org/2000/svg';
export function svg<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number> = {},
  text?: string,
) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text !== undefined) node.textContent = text;
  return node;
}

/** Calls `draw` with the element's width now and whenever it changes. */
export function onWidth(target: Element, draw: (width: number) => void) {
  let last = 0;
  new ResizeObserver(([entry]) => {
    const w = Math.round(entry.contentRect.width);
    if (w && w !== last) draw((last = w));
  }).observe(target);
}

/** Pointer position inside an SVG, in its viewBox units. */
export function svgPoint(target: SVGSVGElement, e: PointerEvent) {
  const m = target.getScreenCTM();
  return m ? new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()) : new DOMPoint();
}

/** Drag anywhere on `target`. Touch still scrolls the page up and down. */
export function onDrag(target: SVGSVGElement | HTMLElement, move: (e: PointerEvent) => void, end?: () => void) {
  let down = false;
  target.addEventListener('pointerdown', ((e: PointerEvent) => {
    down = true;
    target.setPointerCapture(e.pointerId);
    move(e);
  }) as EventListener);
  target.addEventListener('pointermove', ((e: PointerEvent) => down && move(e)) as EventListener);
  for (const type of ['pointerup', 'pointercancel']) {
    target.addEventListener(type, () => {
      if (down) end?.();
      down = false;
    });
  }
}
