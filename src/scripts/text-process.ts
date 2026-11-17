import { MOTION } from "./motion";

type Kind = "fdm" | "cnc" | "assembly";

interface TextProcess {
  prepare(element: HTMLElement, replay: boolean): void;
  start(element: HTMLElement): void;
  complete(element: HTMLElement): void;
  reset(element: HTMLElement): void;
  destroy(element: HTMLElement): void;
}

type Point = { x: number; y: number };
type Poly = Point[];

type Live = {
  token: number;
  raf: number;
  started: number;
  duration: number;
  hiddenAt: number;
  hold: number | null;
  frame: (now: number) => void;
};

type Mask = {
  key: string;
  ink: Uint8Array;
  width: number;
  height: number;
  dpr: number;
  plate: HTMLCanvasElement;
};

const DIRS: Array<[number, number]> = [
  [1, 0],
  [1, 1],
  [0, 1],
  [-1, 1],
  [-1, 0],
  [-1, -1],
  [0, -1],
  [1, -1],
];

const FDM_MS = MOTION.text.fdm;
const CNC_MS = MOTION.text.cnc;
const ASSEMBLY_MS = MOTION.text.assembly;
const FDM_REPLAY = Math.round(MOTION.text.fdm * MOTION.text.replayFactor);
const CNC_REPLAY = Math.round(MOTION.text.cnc * MOTION.text.replayFactor);
const ASSEMBLY_REPLAY = Math.round(MOTION.text.assembly * MOTION.text.replayFactor);

const ease = (t: number) => 1 - (1 - t) ** 3;
const colorOf = () => getComputedStyle(document.documentElement).getPropertyValue("--text").trim() || "#f4f4f2";
const accentOf = () => getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#ff3b30";
const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const span = (t: number, start: number, end: number) => (t <= start ? 0 : t >= end ? 1 : (t - start) / (end - start));

const grouped = (t: number, index: number, count: number, start: number, end: number, groupSize = 2) => {
  const groups = Math.max(1, Math.ceil(Math.max(1, count) / groupSize));
  const group = Math.floor(index / groupSize);
  const mate = index % groupSize;
  const overlap = 0.18;
  const slot = (end - start) / groups;
  const itemStart = start + group * slot * (1 - overlap) + mate * slot * 0.06;
  const itemEnd = Math.min(end, itemStart + slot * (0.78 + overlap));
  return span(t, itemStart, Math.max(itemStart + 0.025, itemEnd));
};

const live = new Set<Live>();
let watching = false;

const watchVisibility = () => {
  if (watching) return;
  watching = true;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      live.forEach((run) => {
        if (run.raf) cancelAnimationFrame(run.raf);
        run.raf = 0;
        if (!run.hiddenAt) run.hiddenAt = performance.now();
      });
      return;
    }
    const now = performance.now();
    live.forEach((run) => {
      if (!run.hiddenAt || run.token === 0) return;
      run.started += now - run.hiddenAt;
      run.hiddenAt = 0;
      run.raf = requestAnimationFrame(run.frame);
    });
  });
};

const startRun = (duration: number, onFrame: (t: number) => void, onEnd: () => void) => {
  watchVisibility();
  const run: Live = { token: 1, raf: 0, started: performance.now(), duration, hiddenAt: 0, hold: null, frame: () => undefined };
  run.frame = (now: number) => {
    if (run.token !== 1) return;
    if (document.hidden) {
      run.hiddenAt = run.hiddenAt || now;
      run.raf = 0;
      return;
    }
    const t = run.hold == null ? Math.min(1, (now - run.started) / duration) : clamp01(run.hold);
    onFrame(t);
    if (run.token !== 1) return;
    if (run.hold != null) {
      run.raf = requestAnimationFrame(run.frame);
      return;
    }
    if (t < 1) run.raf = requestAnimationFrame(run.frame);
    else {
      live.delete(run);
      run.token = 0;
      onEnd();
    }
  };
  live.add(run);
  if (document.hidden) run.hiddenAt = performance.now();
  else run.raf = requestAnimationFrame(run.frame);
  return run;
};

const cancelRun = (run: Live | null) => {
  if (!run || run.token === 0) return;
  run.token = 0;
  if (run.raf) cancelAnimationFrame(run.raf);
  live.delete(run);
};

const layerFor = (element: HTMLElement) => {
  const layer = document.createElement("div");
  layer.className = "process-layer";
  layer.setAttribute("aria-hidden", "true");
  element.appendChild(layer);
  return layer;
};

const canvasFor = (element: HTMLElement, layer: HTMLElement, dpr: number) => {
  const canvas = document.createElement("canvas");
  canvas.className = "process-layer";
  canvas.setAttribute("aria-hidden", "true");
  canvas.width = Math.max(1, Math.ceil(element.clientWidth * dpr));
  canvas.height = Math.max(1, Math.ceil(element.clientHeight * dpr));
  layer.appendChild(canvas);
  const context = canvas.getContext("2d");
  if (context) context.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { canvas, context };
};

const maskCache = new WeakMap<HTMLElement, Mask>();

const maskOf = (element: HTMLElement) => {
  const style = getComputedStyle(element);
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const key = `${style.font}|${style.letterSpacing}|${element.clientWidth}|${element.clientHeight}|${dpr}|${element.textContent}`;
  const cached = maskCache.get(element);
  if (cached?.key === key) return cached;
  const node = [...element.childNodes].find((child) => child.nodeType === Node.TEXT_NODE);
  if (!(node instanceof Text) || !node.data.trim()) return null;
  const host = element.getBoundingClientRect();
  const width = Math.max(1, Math.ceil(host.width * dpr));
  const height = Math.max(1, Math.ceil(host.height * dpr));
  const plate = document.createElement("canvas");
  plate.width = width;
  plate.height = height;
  const context = plate.getContext("2d", { willReadFrequently: true });
  if (!context) return null;
  context.scale(dpr, dpr);
  context.font = style.font;
  context.fillStyle = colorOf();
  context.textBaseline = "alphabetic";
  const spaced = context as CanvasRenderingContext2D & { letterSpacing?: string };
  spaced.letterSpacing = style.letterSpacing;
  const probe = context.measureText("Mg");
  const ascent = probe.fontBoundingBoxAscent || parseFloat(style.fontSize) * 0.8;
  const descent = probe.fontBoundingBoxDescent || parseFloat(style.fontSize) * 0.2;
  const em = ascent + descent;
  const range = document.createRange();
  const text = node.data;
  let offset = 0;
  while (offset < text.length) {
    while (offset < text.length && /\s/.test(text[offset])) offset += 1;
    if (offset >= text.length) break;
    range.setStart(node, offset);
    range.setEnd(node, Math.min(text.length, offset + 1));
    const first = range.getBoundingClientRect();
    let end = offset + 1;
    while (end < text.length && !/\s/.test(text[end])) {
      range.setStart(node, offset);
      range.setEnd(node, end + 1);
      if (range.getBoundingClientRect().bottom > first.bottom + 1) break;
      end += 1;
    }
    range.setStart(node, offset);
    range.setEnd(node, end);
    const rect = range.getBoundingClientRect();
    const baseline = rect.top - host.top + (rect.height - em) / 2 + ascent;
    context.fillText(text.slice(offset, end), rect.left - host.left, baseline);
    offset = end;
  }
  const pixels = context.getImageData(0, 0, width, height);
  const ink = new Uint8Array(width * height);
  for (let index = 0; index < ink.length; index += 1) ink[index] = pixels.data[index * 4 + 3] > 96 ? 1 : 0;
  const mask = { key, ink, width, height, dpr, plate };
  maskCache.set(element, mask);
  return mask;
};

const erode = (ink: Uint8Array, width: number, height: number, radius: number) => {
  const next = new Uint8Array(ink.length);
  const radius2 = radius * radius;
  for (let y = radius; y < height - radius; y += 1) {
    for (let x = radius; x < width - radius; x += 1) {
      if (!ink[y * width + x]) continue;
      let open = false;
      for (let dy = -radius; dy <= radius && !open; dy += 1) {
        for (let dx = -radius; dx <= radius; dx += 1) {
          if (dx * dx + dy * dy > radius2) continue;
          if (!ink[(y + dy) * width + x + dx]) {
            open = true;
            break;
          }
        }
      }
      if (!open) next[y * width + x] = 1;
    }
  }
  return next;
};

const trace = (ink: Uint8Array, width: number, height: number) => {
  const seen = new Uint8Array(ink.length);
  const on = (x: number, y: number) => x >= 0 && y >= 0 && x < width && y < height && ink[y * width + x] === 1;
  const edge = (x: number, y: number) => {
    if (!on(x, y)) return false;
    for (const [dx, dy] of DIRS) if (!on(x + dx, y + dy)) return true;
    return false;
  };
  const loops: Poly[] = [];
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (!edge(x, y) || seen[y * width + x]) continue;
      const loop: Poly = [];
      let cx = x;
      let cy = y;
      let dir = 0;
      for (let guard = 0; guard < width * height; guard += 1) {
        seen[cy * width + cx] = 1;
        if (guard % 2 === 0) loop.push({ x: cx, y: cy });
        let moved = false;
        for (let turn = 0; turn < 8; turn += 1) {
          const next = (dir + 5 + turn) % 8;
          const nx = cx + DIRS[next][0];
          const ny = cy + DIRS[next][1];
          if (!edge(nx, ny)) continue;
          cx = nx;
          cy = ny;
          dir = next;
          moved = true;
          break;
        }
        if (!moved || (cx === x && cy === y)) break;
      }
      if (loop.length > 12) loops.push(loop);
      if (loops.length > 48) return loops;
    }
  }
  return loops.sort((a, b) => a[0].x - b[0].x || a[0].y - b[0].y);
};

const smooth = (loop: Poly) => {
  if (loop.length < 6) return loop;
  const pass = (points: Poly) =>
    points.map((point, index) => {
      const prev = points[(index - 1 + points.length) % points.length];
      const next = points[(index + 1) % points.length];
      return { x: prev.x * 0.25 + point.x * 0.5 + next.x * 0.25, y: prev.y * 0.25 + point.y * 0.5 + next.y * 0.25 };
    });
  return pass(pass(loop));
};

const holes = (ink: Uint8Array, width: number, height: number) => {
  const outside = new Uint8Array(ink.length);
  const stack: number[] = [];
  const push = (index: number) => {
    if (index < 0 || index >= ink.length || ink[index] || outside[index]) return;
    outside[index] = 1;
    stack.push(index);
  };
  for (let x = 0; x < width; x += 1) {
    push(x);
    push((height - 1) * width + x);
  }
  for (let y = 0; y < height; y += 1) {
    push(y * width);
    push(y * width + width - 1);
  }
  while (stack.length) {
    const index = stack.pop() as number;
    const x = index % width;
    if (x > 0) push(index - 1);
    if (x + 1 < width) push(index + 1);
    if (index >= width) push(index - width);
    if (index + width < ink.length) push(index + width);
  }
  const found: Uint8Array[] = [];
  const seen = outside.slice();
  for (let index = 0; index < ink.length; index += 1) {
    if (ink[index] || seen[index]) continue;
    const blob = new Uint8Array(ink.length);
    const fill = [index];
    seen[index] = 1;
    let count = 0;
    while (fill.length) {
      const cursor = fill.pop() as number;
      blob[cursor] = 1;
      count += 1;
      const x = cursor % width;
      const next = [cursor - 1, cursor + 1, cursor - width, cursor + width];
      next.forEach((neighbor, side) => {
        if (side === 0 && x === 0) return;
        if (side === 1 && x + 1 === width) return;
        if (neighbor < 0 || neighbor >= ink.length || ink[neighbor] || seen[neighbor]) return;
        seen[neighbor] = 1;
        fill.push(neighbor);
      });
    }
    if (count > 18) found.push(blob);
  }
  return found;
};

const countInk = (ink: Uint8Array) => {
  let count = 0;
  for (let index = 0; index < ink.length; index += 1) if (ink[index]) count += 1;
  return count;
};

const centroid = (ink: Uint8Array, width: number) => {
  let count = 0;
  let sx = 0;
  let sy = 0;
  ink.forEach((on, index) => {
    if (!on) return;
    count += 1;
    sx += index % width;
    sy += (index - (index % width)) / width;
  });
  if (!count) return { x: 0, y: 0 };
  return { x: sx / count, y: sy / count };
};

const serpentine = (ink: Uint8Array, width: number, height: number, step: number) => {
  const seen = new Uint8Array(ink.length);
  const paths: Poly[] = [];
  const walk = (seed: number) => {
    const blob = new Uint8Array(ink.length);
    const fill = [seed];
    seen[seed] = 1;
    let minY = height;
    let maxY = 0;
    while (fill.length) {
      const cursor = fill.pop() as number;
      blob[cursor] = 1;
      const x = cursor % width;
      const y = (cursor - x) / width;
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
      [cursor - 1, cursor + 1, cursor - width, cursor + width].forEach((neighbor, side) => {
        if (side === 0 && x === 0) return;
        if (side === 1 && x + 1 === width) return;
        if (neighbor < 0 || neighbor >= ink.length || !ink[neighbor] || seen[neighbor]) return;
        seen[neighbor] = 1;
        fill.push(neighbor);
      });
    }
    let path: Poly = [];
    let direction = 1;
    const commit = () => {
      if (path.length > 3) paths.push(path);
      path = [];
    };
    for (let y = minY; y <= maxY; y += step) {
      const runs: Array<[number, number]> = [];
      let x = 0;
      while (x < width) {
        while (x < width && !blob[y * width + x]) x += 1;
        const start = x;
        while (x < width && blob[y * width + x]) x += 1;
        if (x - start > 4) runs.push([start, x - 1]);
      }
      const ordered = direction > 0 ? runs : [...runs].reverse();
      ordered.forEach(([start, end]) => {
        const from = direction > 0 ? start : end;
        const to = direction > 0 ? end : start;
        const head = { x: from, y };
        const tail = { x: to, y };
        if (!path.length) path = [head, tail];
        else {
          const last = path[path.length - 1];
          if (Math.hypot(head.x - last.x, head.y - last.y) <= step * 2.4) path.push(head, tail);
          else {
            commit();
            path = [head, tail];
          }
        }
      });
      direction *= -1;
    }
    commit();
  };
  for (let index = 0; index < ink.length; index += 1) if (ink[index] && !seen[index]) walk(index);
  return paths;
};

const drawPortion = (context: CanvasRenderingContext2D, loop: Poly, dpr: number, amount: number) => {
  if (loop.length < 2 || amount <= 0) return null;
  const count = Math.max(2, Math.ceil(loop.length * Math.min(1, amount)));
  context.beginPath();
  context.moveTo(loop[0].x / dpr, loop[0].y / dpr);
  for (let index = 1; index < count; index += 1) context.lineTo(loop[index].x / dpr, loop[index].y / dpr);
  context.stroke();
  const tip = loop[Math.min(loop.length - 1, count - 1)];
  return { x: tip.x / dpr, y: tip.y / dpr };
};

const clipDraw = (context: CanvasRenderingContext2D, plate: HTMLCanvasElement, dpr: number, draw: (ctx: CanvasRenderingContext2D) => void) => {
  const view = context.canvas;
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.clearRect(0, 0, view.width, view.height);
  context.save();
  context.setTransform(dpr, 0, 0, dpr, 0, 0);
  draw(context);
  context.globalCompositeOperation = "destination-in";
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.drawImage(plate, 0, 0);
  context.restore();
};

const tipOf = (context: CanvasRenderingContext2D, dpr: number, tip: Point | null, alpha: number) => {
  if (!tip || alpha <= 0) return;
  context.setTransform(dpr, 0, 0, dpr, 0, 0);
  context.globalCompositeOperation = "source-over";
  context.globalAlpha = alpha;
  context.fillStyle = accentOf();
  context.beginPath();
  context.arc(tip.x, tip.y, 1.6, 0, Math.PI * 2);
  context.fill();
  context.globalAlpha = 1;
};

const consolidate = (context: CanvasRenderingContext2D, plate: HTMLCanvasElement, amount: number) => {
  if (amount <= 0) return;
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.globalCompositeOperation = "source-over";
  context.globalAlpha = ease(amount);
  context.drawImage(plate, 0, 0);
  context.globalAlpha = 1;
};

const offerTip = (best: { key: number; point: Point; local: number } | null, point: Point | null, local: number, key: number) => {
  if (!point || local <= 0.004 || local >= 0.992) return best;
  if (!best || key >= best.key) return { key, point, local };
  return best;
};

const revealTip = (previous: Point | null, best: { point: Point; local: number } | null) => {
  if (!best) return { shown: null as Point | null, cursor: previous };
  const jumped = previous != null && Math.hypot(best.point.x - previous.x, best.point.y - previous.y) > 16;
  if (jumped && best.local < 0.08) return { shown: null as Point | null, cursor: previous };
  return { shown: best.point, cursor: best.point };
};

const strokeSetup = (context: CanvasRenderingContext2D, width: number, color: string) => {
  context.lineCap = "round";
  context.lineJoin = "round";
  context.lineWidth = width;
  context.strokeStyle = color;
  context.globalCompositeOperation = "source-over";
  context.globalAlpha = 1;
};

type FdmState = {
  layer: HTMLElement;
  context: CanvasRenderingContext2D | null;
  dpr: number;
  plate: HTMLCanvasElement | null;
  outer: Poly[];
  inset: Poly[];
  fill: Poly[];
  replay: boolean;
  cursor: Point | null;
  run: Live | null;
};
type Pocket = { loops: Poly[]; center: Point; edge: Poly };
type CncState = {
  layer: HTMLElement;
  context: CanvasRenderingContext2D | null;
  dpr: number;
  plate: HTMLCanvasElement | null;
  stock: HTMLCanvasElement | null;
  pockets: Pocket[];
  finish: Poly[];
  cutter: number;
  replay: boolean;
  cursor: Point | null;
  run: Live | null;
};
type Part = { text: string; x: number; y: number; w: number; ax: number; ay: number; sx: number; sy: number; node: HTMLElement; mark: HTMLElement };
type AssemblyState = { layer: HTMLElement; parts: Part[]; datum: HTMLElement | null; replay: boolean; run: Live | null };

const fdmState = new WeakMap<HTMLElement, FdmState>();
const cncState = new WeakMap<HTMLElement, CncState>();
const assemblyState = new WeakMap<HTMLElement, AssemblyState>();
const notified = new WeakSet<HTMLElement>();

const bendOf = (loop: Poly) => {
  let turn = 0;
  for (let index = 1; index < loop.length - 1; index += 1) {
    const previous = loop[index - 1];
    const point = loop[index];
    const next = loop[index + 1];
    const a = Math.atan2(point.y - previous.y, point.x - previous.x);
    const b = Math.atan2(next.y - point.y, next.x - point.x);
    let delta = b - a;
    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;
    turn += Math.abs(delta);
  }
  return turn / Math.max(1, loop.length);
};

const pocketPasses = (blob: Uint8Array, width: number, height: number, step: number) => {
  const layers = [blob];
  let current = blob;
  for (let guard = 0; guard < 8; guard += 1) {
    const next = erode(current, width, height, step);
    if (countInk(next) < 12) break;
    layers.push(next);
    current = next;
  }
  layers.reverse();
  return layers
    .map((layer) => smooth(trace(layer, width, height)[0] ?? []))
    .filter((loop) => loop.length > 6);
};

const fillContour = (context: CanvasRenderingContext2D, loop: Poly, color: string) => {
  if (loop.length < 6) return;
  context.beginPath();
  context.moveTo(loop[0].x, loop[0].y);
  for (let index = 1; index < loop.length; index += 1) context.lineTo(loop[index].x, loop[index].y);
  context.closePath();
  context.fillStyle = color;
  context.fill();
};

const fdm: TextProcess = {
  prepare(element, replay) {
    this.reset(element);
    const plate = maskOf(element);
    const layer = layerFor(element);
    const dpr = plate?.dpr ?? Math.min(2, window.devicePixelRatio || 1);
    const { context } = canvasFor(element, layer, dpr);
    const unit = Math.max(1, Math.round(dpr));
    const outer = plate ? trace(plate.ink, plate.width, plate.height).map(smooth).filter((loop) => loop.length > 18) : [];
    const insetInk = plate ? erode(plate.ink, plate.width, plate.height, unit + 1) : null;
    const inset = insetInk && countInk(insetInk) > 24 ? trace(insetInk, plate!.width, plate!.height).map(smooth).filter((loop) => loop.length > 16) : [];
    const core = plate ? erode(plate.ink, plate.width, plate.height, unit * 2 + 1) : null;
    const fill = core ? serpentine(core, plate!.width, plate!.height, Math.max(2, Math.round(dpr * 1.15))) : [];
    fdmState.set(element, { layer, context, dpr, plate: plate?.plate ?? null, outer, inset, fill, replay, cursor: null, run: null });
    if (!replay) element.classList.add("is-process");
  },
  start(element) {
    const state = fdmState.get(element);
    if (!state?.context || !state.plate) {
      fdm.complete(element);
      return;
    }
    const duration = state.replay ? FDM_REPLAY : FDM_MS;
    const ink = colorOf();
    state.run = startRun(duration, (t) => {
      const context = state.context;
      const plate = state.plate;
      if (!context || !plate || state.run?.token === 0) return;
      let best: { key: number; point: Point; local: number } | null = null;
      const outerPaths = state.replay ? state.outer.slice(0, 1) : state.outer;
      const fillPaths = state.replay ? state.fill.slice(0, 1) : state.fill;
      clipDraw(context, plate, state.dpr, (ctx) => {
        const footprint = span(t, 0.02, 0.11);
        if (!state.replay && footprint > 0 && t < 0.2) {
          strokeSetup(ctx, 1.2, ink);
          ctx.globalAlpha = 0.26 * (1 - span(t, 0.11, 0.2));
          state.outer.forEach((loop) => drawPortion(ctx, loop, state.dpr, footprint));
          ctx.globalAlpha = 1;
        }
        strokeSetup(ctx, state.replay ? 1.7 : 2.4, ink);
        outerPaths.forEach((loop, index) => {
          const local = grouped(t, index, outerPaths.length, state.replay ? 0.08 : 0.12, state.replay ? 0.62 : 0.46, 2);
          const point = drawPortion(ctx, loop, state.dpr, local);
          best = offerTip(best, point, local, index);
        });
        if (!state.replay) {
          strokeSetup(ctx, 2.05, ink);
          state.inset.forEach((loop, index) => {
            const local = grouped(t, index, state.inset.length, 0.4, 0.64, 2);
            const point = drawPortion(ctx, loop, state.dpr, local);
            best = offerTip(best, point, local, 100 + index);
          });
        }
        strokeSetup(ctx, state.replay ? 1.85 : 2.55, ink);
        fillPaths.forEach((loop, index) => {
          const local = grouped(t, index, fillPaths.length, state.replay ? 0.5 : 0.55, state.replay ? 0.94 : 0.9, state.replay ? 1 : 2);
          const drawn = state.replay ? Math.min(local, 0.55) : local;
          const point = drawPortion(ctx, loop, state.dpr, drawn);
          best = offerTip(best, point, drawn, 200 + index);
        });
      });
      if (!state.replay) consolidate(context, plate, span(t, 0.9, 1));
      const tip = revealTip(state.cursor, best);
      state.cursor = tip.cursor;
      tipOf(context, state.dpr, tip.shown, 1 - span(t, 0.93, 0.99));
    }, () => fdm.complete(element));
  },
  complete(element) {
    const state = fdmState.get(element);
    cancelRun(state?.run ?? null);
    element.classList.remove("is-process");
    state?.layer.remove();
    fdmState.delete(element);
    if (notified.has(element)) return;
    notified.add(element);
    element.dispatchEvent(new CustomEvent("formiq:process-done"));
  },
  reset(element) {
    const state = fdmState.get(element);
    cancelRun(state?.run ?? null);
    element.classList.remove("is-process");
    state?.layer.remove();
    fdmState.delete(element);
    notified.delete(element);
  },
  destroy(element) {
    this.reset(element);
    maskCache.delete(element);
  },
};

const cnc: TextProcess = {
  prepare(element, replay) {
    this.reset(element);
    const plate = maskOf(element);
    const layer = layerFor(element);
    const dpr = plate?.dpr ?? Math.min(2, window.devicePixelRatio || 1);
    const { context } = canvasFor(element, layer, dpr);
    const pockets: Pocket[] = [];
    let finish: Poly[] = [];
    let stock: HTMLCanvasElement | null = null;
    const cutterDevice = Math.max(4, Math.round(dpr * 2.6));
    const cutter = cutterDevice / dpr;
    if (plate) {
      const found = holes(plate.ink, plate.width, plate.height);
      const step = Math.max(2, Math.round(cutterDevice * 0.52));
      found.forEach((blob) => {
        const edge = smooth(trace(blob, plate.width, plate.height)[0] ?? []);
        const loops = pocketPasses(blob, plate.width, plate.height, step);
        if (loops.length && edge.length > 6) pockets.push({ loops, center: centroid(blob, plate.width), edge });
      });
      if (pockets.length) finish = replay ? pockets.slice(0, 1).map((pocket) => pocket.edge) : pockets.map((pocket) => pocket.edge);
      else {
        const curved = trace(plate.ink, plate.width, plate.height)
          .map(smooth)
          .filter((loop) => loop.length > 20 && loop.length < 420)
          .sort((a, b) => bendOf(b) - bendOf(a));
        finish = (curved.length ? curved : trace(plate.ink, plate.width, plate.height).map(smooth)).slice(0, 1);
      }
      if (!replay) {
        stock = document.createElement("canvas");
        stock.width = plate.width;
        stock.height = plate.height;
        const draw = stock.getContext("2d");
        if (draw) {
          draw.drawImage(plate.plate, 0, 0);
          pockets.forEach((pocket) => fillContour(draw, pocket.edge, colorOf()));
        }
      }
    }
    cncState.set(element, { layer, context, dpr, plate: plate?.plate ?? null, stock, pockets, finish, cutter, replay, cursor: null, run: null });
    if (!replay) element.classList.add("is-process");
  },
  start(element) {
    const state = cncState.get(element);
    if (!state?.context) {
      cnc.complete(element);
      return;
    }
    const duration = state.replay ? CNC_REPLAY : CNC_MS;
    const ink = colorOf();
    state.run = startRun(duration, (t) => {
      const context = state.context;
      if (!context || state.run?.token === 0) return;
      const view = context.canvas;
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, view.width, view.height);
      if (!state.replay && state.stock && t > 0.04) context.drawImage(state.stock, 0, 0);
      context.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
      context.lineCap = "round";
      context.lineJoin = "round";
      let best: { key: number; point: Point; local: number } | null = null;
      if (!state.replay) {
        context.globalCompositeOperation = "destination-out";
        context.strokeStyle = "#000";
        context.lineWidth = state.cutter;
        state.pockets.forEach((pocket, index) => {
          const local = grouped(t, index, state.pockets.length, 0.12, 0.68, 1);
          if (local <= 0) return;
          context.beginPath();
          context.arc(pocket.center.x / state.dpr, pocket.center.y / state.dpr, state.cutter * 0.5, 0, Math.PI * 2);
          context.fill();
          pocket.loops.forEach((loop, pass) => {
            const passLocal = grouped(local, pass, pocket.loops.length, 0.04, 1, 1);
            const point = drawPortion(context, loop, state.dpr, passLocal);
            best = offerTip(best, point, passLocal, index * 20 + pass);
          });
        });
      }
      context.globalCompositeOperation = "source-over";
      const edgeStart = state.replay ? 0.08 : 0.66;
      const edgeEnd = state.replay ? 0.9 : 0.9;
      if (t > edgeStart) {
        context.strokeStyle = ink;
        context.globalAlpha = state.replay ? 0.9 : 0.62;
        context.lineWidth = 1.1;
        state.finish.forEach((loop, index) => {
          const local = grouped(t, index, state.finish.length, edgeStart, edgeEnd, 1);
          const point = drawPortion(context, loop, state.dpr, local);
          best = offerTip(best, point, local, 400 + index);
        });
        context.globalAlpha = 1;
      }
      if (!state.replay && state.plate) consolidate(context, state.plate, span(t, 0.9, 1));
      const tip = revealTip(state.cursor, best);
      state.cursor = tip.cursor;
      tipOf(context, state.dpr, tip.shown, t < 0.94 ? 1 : 0);
    }, () => cnc.complete(element));
  },
  complete(element) {
    const state = cncState.get(element);
    cancelRun(state?.run ?? null);
    element.classList.remove("is-process");
    state?.layer.remove();
    cncState.delete(element);
    if (notified.has(element)) return;
    notified.add(element);
    element.dispatchEvent(new CustomEvent("formiq:process-done"));
  },
  reset(element) {
    const state = cncState.get(element);
    cancelRun(state?.run ?? null);
    element.classList.remove("is-process");
    state?.layer.remove();
    cncState.delete(element);
    notified.delete(element);
  },
  destroy(element) {
    this.reset(element);
    maskCache.delete(element);
  },
};

const partsOf = (element: HTMLElement, replay: boolean) => {
  const node = [...element.childNodes].find((child) => child.nodeType === Node.TEXT_NODE);
  if (!(node instanceof Text)) return [];
  const host = element.getBoundingClientRect();
  const text = node.data;
  const range = document.createRange();
  const words: Array<{ text: string; start: number; x: number; y: number; w: number }> = [];
  let offset = 0;
  while (offset < text.length) {
    while (offset < text.length && /\s/.test(text[offset])) offset += 1;
    if (offset >= text.length) break;
    let end = offset + 1;
    while (end < text.length && !/\s/.test(text[end])) end += 1;
    range.setStart(node, offset);
    range.setEnd(node, end);
    const rect = range.getBoundingClientRect();
    words.push({ text: text.slice(offset, end), start: offset, x: rect.left - host.left, y: rect.top - host.top, w: rect.width });
    offset = end;
  }
  const pieces = words.map((word) => word);
  const split = (index: number) => {
    const word = pieces[index];
    if (!word || word.text.length < 4) return;
    const mid = word.start + Math.ceil(word.text.length / 2);
    range.setStart(node, word.start);
    range.setEnd(node, mid);
    const left = range.getBoundingClientRect();
    range.setStart(node, mid);
    range.setEnd(node, word.start + word.text.length);
    const right = range.getBoundingClientRect();
    pieces.splice(
      index,
      1,
      { text: text.slice(word.start, mid), start: word.start, x: left.left - host.left, y: left.top - host.top, w: left.width },
      { text: text.slice(mid, word.start + word.text.length), start: mid, x: right.left - host.left, y: right.top - host.top, w: right.width },
    );
  };
  let guard = 0;
  while (pieces.length < 3 && guard < 4) {
    let widest = 0;
    pieces.forEach((piece, index) => {
      if (piece.w > pieces[widest].w) widest = index;
    });
    const before = pieces.length;
    split(widest);
    if (pieces.length === before) break;
    guard += 1;
  }
  while (pieces.length > 6) {
    let narrow = 1;
    for (let index = 1; index < pieces.length; index += 1) if (pieces[index].w < pieces[narrow].w) narrow = index;
    const previous = pieces[narrow - 1];
    const current = pieces[narrow];
    const gap = current.x - (previous.x + previous.w);
    pieces.splice(narrow - 1, 2, {
      text: gap > 1 ? `${previous.text} ${current.text}` : `${previous.text}${current.text}`,
      start: previous.start,
      x: previous.x,
      y: previous.y,
      w: current.x + current.w - previous.x,
    });
  }
  const travel = Math.max(8, Math.min(24, element.clientWidth * 0.035));
  const ways: Array<[number, number]> = [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
  ];
  return pieces.map((piece, index) => {
    const [sx, sy] = ways[index % ways.length];
    const dx = replay ? 0 : sx * Math.max(0, travel - 3);
    const dy = replay ? 0 : sy * Math.max(0, travel - 3);
    const seat = 3;
    return { ...piece, ax: dx, ay: dy, sx: sx * seat, sy: sy * seat };
  });
};

const assembly: TextProcess = {
  prepare(element, replay) {
    this.reset(element);
    const layer = layerFor(element);
    const style = getComputedStyle(element);
    const ink = colorOf();
    const accent = accentOf();
    const shiftOf = (sample: string) => {
      const probe = document.createElement("span");
      probe.textContent = sample;
      probe.style.cssText = `position:absolute;left:0;top:0;visibility:hidden;font:${style.font};letter-spacing:${style.letterSpacing};line-height:1;white-space:nowrap`;
      element.appendChild(probe);
      const box = probe.getBoundingClientRect();
      const inkRange = document.createRange();
      inkRange.selectNodeContents(probe);
      const inkBox = inkRange.getBoundingClientRect();
      probe.remove();
      return inkBox.left - box.left;
    };
    const planned = partsOf(element, replay);
    if (!planned.length) {
      assemblyState.set(element, { layer, parts: [], datum: null, replay, run: null });
      return;
    }
    const textLeft = Math.min(...planned.map((piece) => piece.x));
    const textRight = Math.max(...planned.map((piece) => piece.x + piece.w));
    const textTop = Math.min(...planned.map((piece) => piece.y));
    const span = Math.max(24, (textRight - textLeft) * 0.36);
    const datum = document.createElement("i");
    datum.setAttribute("aria-hidden", "true");
    datum.style.cssText = `position:absolute;left:${textLeft + (textRight - textLeft - span) / 2}px;top:${textTop + parseFloat(style.fontSize) * 0.96}px;width:${span}px;height:1px;background:rgba(244,244,242,0.45);transform-origin:left center;transform:scaleX(0)`;
    layer.appendChild(datum);
    const parts: Part[] = planned.map((piece) => {
      const node = document.createElement("span");
      node.textContent = piece.text;
      node.setAttribute("aria-hidden", "true");
      node.style.position = "absolute";
      node.style.left = `${piece.x - shiftOf(piece.text)}px`;
      node.style.top = `${piece.y}px`;
      node.style.font = style.font;
      node.style.lineHeight = "1";
      node.style.letterSpacing = style.letterSpacing;
      node.style.color = ink;
      node.style.webkitTextFillColor = ink;
      node.style.whiteSpace = "nowrap";
      node.style.willChange = "transform";
      layer.appendChild(node);
      const mark = document.createElement("i");
      mark.setAttribute("aria-hidden", "true");
      mark.style.cssText = `position:absolute;left:${piece.x}px;top:${piece.y + 2}px;width:7px;height:7px;border-left:1px solid ${accent};border-top:1px solid ${accent};opacity:0`;
      layer.appendChild(mark);
      return { text: piece.text, x: piece.x, y: piece.y, w: piece.w, ax: piece.ax, ay: piece.ay, sx: piece.sx, sy: piece.sy, node, mark };
    });
    assemblyState.set(element, { layer, parts, datum, replay, run: null });
    if (!replay) element.classList.add("is-process");
  },
  start(element) {
    const state = assemblyState.get(element);
    if (!state?.parts.length) {
      assembly.complete(element);
      return;
    }
    const duration = state.replay ? ASSEMBLY_REPLAY : ASSEMBLY_MS;
    state.run = startRun(duration, (t) => {
      if (state.run?.token === 0) return;
      const approach = ease(span(t, 0.1, state.replay ? 0.72 : 0.64));
      if (state.datum) {
        const guide = span(t, 0.02, 0.12) * (1 - span(t, 0.88, 1));
        state.datum.style.opacity = String(guide);
        state.datum.style.transform = `scaleX(${span(t, 0.02, 0.14).toFixed(3)})`;
      }
      let seating = -1;
      const seats = state.parts.map((part, index) => {
        const start = (state.replay ? 0.42 : 0.66) + index * (0.16 / Math.max(1, state.parts.length));
        const local = span(t, start, start + (state.replay ? 0.28 : 0.12));
        if (local > 0.08 && local < 0.96) seating = index;
        return { part, local };
      });
      seats.forEach(({ part, local }, index) => {
        const along = state.replay ? 1 : approach;
        const seated = ease(local);
        const x = part.ax * (1 - along) + part.sx * (1 - seated);
        const y = part.ay * (1 - along) + part.sy * (1 - seated);
        part.node.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`;
        part.node.style.opacity = state.replay ? String(0.48 * (1 - ease(span(t, 0.86, 1)))) : String(1 - ease(span(t, 0.9, 1)));
        part.mark.style.opacity = index === seating ? "0.9" : "0";
      });
      if (!state.replay && t > 0.9) element.classList.remove("is-process");
    }, () => assembly.complete(element));
  },
  complete(element) {
    const state = assemblyState.get(element);
    cancelRun(state?.run ?? null);
    element.classList.remove("is-process");
    state?.layer.remove();
    assemblyState.delete(element);
    if (notified.has(element)) return;
    notified.add(element);
    element.dispatchEvent(new CustomEvent("formiq:process-done"));
  },
  reset(element) {
    const state = assemblyState.get(element);
    cancelRun(state?.run ?? null);
    element.classList.remove("is-process");
    state?.layer.remove();
    assemblyState.delete(element);
    notified.delete(element);
  },
  destroy(element) {
    this.reset(element);
    maskCache.delete(element);
  },
};

const adapters: Record<Kind, TextProcess> = { fdm, cnc, assembly };
const isKind = (value: string | undefined): value is Kind => value === "fdm" || value === "cnc" || value === "assembly";

export const mountTextProcesses = () => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const headings = [...document.querySelectorAll<HTMLElement>("[data-text-process]")].filter((heading) => isKind(heading.dataset.textProcess));
  if (!headings.length) return;
  const played = new Set<HTMLElement>();
  const running = new Set<HTMLElement>();
  const sectionOf = (heading: HTMLElement) => {
    const host = heading.closest<HTMLElement>("[data-reveal]");
    return host ? Number(host.dataset.reveal) : -1;
  };
  const finish = (heading: HTMLElement) => {
    const kind = heading.dataset.textProcess;
    if (!isKind(kind) || notified.has(heading)) {
      running.delete(heading);
      return;
    }
    adapters[kind].complete(heading);
    running.delete(heading);
    played.add(heading);
  };
  const play = (heading: HTMLElement) => {
    const kind = heading.dataset.textProcess;
    if (!isKind(kind) || running.has(heading)) return;
    if (reduce) {
      finish(heading);
      return;
    }
    const replay = played.has(heading);
    notified.delete(heading);
    adapters[kind].prepare(heading, replay);
    running.add(heading);
    played.add(heading);
    heading.addEventListener("formiq:process-done", () => running.delete(heading), { once: true });
    adapters[kind].start(heading);
  };
  let inspecting = false;
  const onActive = (index: number, previous: number) => {
    if (inspecting) return;
    headings.forEach((heading) => {
      const section = sectionOf(heading);
      if (section < 0) return;
      if (section === index) {
        if (played.has(heading)) {
          if (!running.has(heading)) finish(heading);
          return;
        }
        play(heading);
        return;
      }
      const skipped = previous < 0 ? section < index : section > Math.min(previous, index) && section < Math.max(previous, index);
      if (skipped || running.has(heading)) finish(heading);
    });
  };
  let fontsReady = document.fonts?.status === "loaded";
  let pending: { index: number; previous: number } | null = null;
  const flush = () => {
    if (!fontsReady || !pending) return;
    const next = pending;
    pending = null;
    onActive(next.index, next.previous);
  };
  document.addEventListener("formiq:active", (event) => {
    const detail = (event as CustomEvent<{ index: number; previous: number }>).detail;
    if (!detail) return;
    pending = detail;
    flush();
  });
  window.addEventListener("resize", () => {
    headings.forEach((heading) => {
      const kind = heading.dataset.textProcess;
      if (!isKind(kind)) return;
      if (running.has(heading)) finish(heading);
      else adapters[kind].destroy(heading);
    });
  });
  const whenReady = () => {
    fontsReady = true;
    if (!pending) {
      const active = Number(document.documentElement.dataset.active ?? 0);
      pending = { index: Number.isFinite(active) ? active : 0, previous: -1 };
    }
    flush();
  };
  if (fontsReady) whenReady();
  else if (document.fonts?.ready) document.fonts.ready.then(whenReady).catch(whenReady);
  else whenReady();
  const debugOn = import.meta.env.DEV || new URLSearchParams(window.location.search).get("motionDebug") === "1";
  if (!debugOn) return;
  const find = (kind: Kind) => headings.find((heading) => heading.dataset.textProcess === kind) ?? null;
  const runOf = (heading: HTMLElement) => {
    const kind = heading.dataset.textProcess;
    if (kind === "fdm") return fdmState.get(heading)?.run ?? null;
    if (kind === "cnc") return cncState.get(heading)?.run ?? null;
    if (kind === "assembly") return assemblyState.get(heading)?.run ?? null;
    return null;
  };
  const restart = (kind: Kind, asReplay: boolean) => {
    inspecting = true;
    const heading = find(kind);
    if (!heading) return null;
    if (running.has(heading)) adapters[kind].reset(heading);
    running.delete(heading);
    notified.delete(heading);
    if (asReplay) played.add(heading);
    else played.delete(heading);
    play(heading);
    return heading;
  };
  const api = {
    play: (kind: Kind) => restart(kind, false),
    replay: (kind: Kind) => restart(kind, true),
    hold: (kind: Kind, progress: number) => {
      const heading = runOf(find(kind) ?? document.body) ? find(kind) : restart(kind, false);
      const run = heading ? runOf(heading) : null;
      if (!run) return;
      run.hold = clamp01(progress);
      if (run.token === 1 && !run.raf) run.raf = requestAnimationFrame(run.frame);
    },
    complete: (kind: Kind) => {
      const heading = find(kind);
      if (heading) finish(heading);
    },
    release: () => {
      inspecting = false;
    },
  };
  (window as Window & { __formiqTextProcess?: typeof api }).__formiqTextProcess = api;
};
