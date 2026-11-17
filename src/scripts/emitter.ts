import { MOTION } from "./motion";

export type EmitterState = "docked" | "deploying" | "tracking" | "returning";

type Point = { x: number; y: number };

const PAUSE = MOTION.emitter.pause;
const DEPLOY_MS = MOTION.emitter.deploy;
const RETURN_MS = MOTION.emitter.return;

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

const dot = document.createElement("div");
dot.className = "position-emitter";
dot.setAttribute("aria-hidden", "true");
dot.dataset.beam = "dock";
for (let spark = 0; spark < 3; spark += 1) {
  const bit = document.createElement("span");
  bit.className = "laser-spark";
  dot.append(bit);
}
document.body.append(dot);

const guide = document.createElementNS("http://www.w3.org/2000/svg", "svg");
guide.setAttribute("class", "position-guide");
guide.setAttribute("aria-hidden", "true");
const guideLine = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
guide.append(guideLine);
document.body.append(guide);

let state: EmitterState = "docked";
let reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let armed = reduced;
let armFrom = 0;
let armMs = 0;
if (reduced) dot.classList.add("is-armed");
let raf = 0;
let started = 0;
let size = 4;
let at: Point = { x: 0, y: 0 };
let from: Point = { x: 0, y: 0 };
let to: Point = { x: 0, y: 0 };
let bent = false;
let control: Point | null = null;
let committed = false;
let carry = false;
let frozen = 0;
let readTarget: () => Point | null = () => null;
let readObstacle: () => DOMRect | null = () => null;

const setState = (next: EmitterState) => {
  state = next;
  dot.dataset.state = next;
  dot.dataset.beam = next === "tracking" ? "mark" : next === "deploying" ? "deploy" : next === "returning" ? "return" : "dock";
  if (next !== "tracking") dot.style.opacity = "";
};

const anchor = () => document.querySelector<SVGCircleElement>("[data-intro='true'] [data-accent='true']");

const markOf = () => anchor()?.closest<HTMLElement>(".handoff-mark, .section-mark") ?? null;

const hiddenMark = () => {
  const mark = markOf();
  if (!mark) return true;
  const style = getComputedStyle(mark);
  return style.visibility === "hidden" || Number(style.opacity) < 0.05;
};

const dockPoint = () => {
  const node = anchor();
  if (!node) return null;
  const rect = node.getBoundingClientRect();
  if (rect.width < 1 || rect.height < 1) return null;
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, d: rect.width };
};

const logoMoving = () => false;

const place = (point: Point) => {
  at = point;
  dot.style.left = `${point.x}px`;
  dot.style.top = `${point.y}px`;
  dot.style.width = `${size}px`;
  dot.style.height = `${size}px`;
  dot.classList.add("is-live");
};

const hide = () => {
  dot.classList.remove("is-live");
  dot.style.opacity = "";
};

const clearGuide = () => {
  guideLine.setAttribute("points", "");
  guide.classList.remove("is-live");
};

const drawGuide = (origin: Point, current: Point, progress: number) => {
  const box = `0 0 ${window.innerWidth} ${window.innerHeight}`;
  guide.setAttribute("viewBox", box);
  const steps = 14;
  const points: string[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const point = sample(origin, current, progress * (i / steps));
    points.push(`${point.x},${point.y}`);
  }
  guideLine.setAttribute("points", points.join(" "));
  guide.classList.add("is-live");
};

const sample = (origin: Point, dest: Point, t: number) => {
  const u = ease(Math.min(1, Math.max(0, t)));
  if (!bent || !control) {
    return { x: origin.x + (dest.x - origin.x) * u, y: origin.y + (dest.y - origin.y) * u };
  }
  const s = 1 - u;
  return {
    x: s * s * origin.x + 2 * s * u * control.x + u * u * dest.x,
    y: s * s * origin.y + 2 * s * u * control.y + u * u * dest.y,
  };
};

const hits = (a: Point, b: Point, rect: DOMRect) => {
  for (let i = 1; i <= 7; i += 1) {
    const t = i / 8;
    const x = a.x + (b.x - a.x) * t;
    const y = a.y + (b.y - a.y) * t;
    if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) return true;
  }
  return false;
};

const kick = () => {
  if (raf || document.hidden) return;
  raf = requestAnimationFrame(frame);
};

const snap = () => {
  setState("docked");
  committed = false;
  clearGuide();
  if (!armed) {
    hide();
    return;
  }
  const point = dockPoint();
  if (!point || hiddenMark()) hide();
  else {
    size = point.d * 0.24;
    place(point);
  }
  if (logoMoving() || armMs > 0) kick();
};

const frame = (now: number) => {
  raf = 0;
  if (document.hidden) return;
  if (state === "docked") {
    if (!armed) {
      hide();
      return;
    }
    const point = dockPoint();
    if (!point || hiddenMark()) hide();
    else {
      size = point.d * 0.24;
      place(point);
      if (armMs > 0) {
        const fade = Math.min(1, (now - armFrom) / armMs);
        dot.style.opacity = String(fade);
        if (fade >= 1) {
          armMs = 0;
          dot.style.opacity = "";
        }
      }
    }
    if (logoMoving() || armMs > 0) kick();
    return;
  }
  if (state === "deploying") {
    if (now - started < PAUSE) {
      const origin = dockPoint();
      if (origin) {
        from = { x: origin.x, y: origin.y };
        size = origin.d * 0.24;
        place(from);
      }
      kick();
      return;
    }
    const dest = readTarget();
    if (dest) to = dest;
    if (!committed && dest) {
      committed = true;
      const box = readObstacle();
      bent = Boolean(box && hits(from, dest, box));
      control = bent && box ? { x: (from.x + dest.x) / 2, y: Math.max(from.y, dest.y, box.bottom) + 14 } : null;
    }
    const progress = Math.min(1, (now - started - PAUSE) / DEPLOY_MS);
    const point = sample(from, to, progress);
    place(point);
    if (committed) drawGuide(from, to, progress);
    if (progress >= 1) {
      clearGuide();
      if (!dest) {
        snap();
        return;
      }
      setState("tracking");
      place(dest);
      return;
    }
    kick();
    return;
  }
  if (state === "returning") {
    const dest = dockPoint();
    if (!dest || hiddenMark()) {
      snap();
      return;
    }
    const progress = Math.min(1, (now - started) / RETURN_MS);
    const eased = ease(progress);
    place({ x: from.x + (dest.x - from.x) * eased, y: from.y + (dest.y - from.y) * eased });
    if (progress >= 1) {
      size = dest.d * 0.24;
      place(dest);
      setState("docked");
      if (logoMoving()) kick();
      return;
    }
    kick();
  }
};

const boot = () => {
  setState("docked");
  const root = document.querySelector("[data-intro='true']");
  if (root) {
    const watch = new MutationObserver(() => {
      if (state === "docked") kick();
    });
    watch.observe(root, {
      attributes: true,
      subtree: true,
      attributeFilter: ["cx", "cy", "r", "class", "style", "data-state"],
    });
  }
  document.addEventListener("formiq:active", (event) => {
    const index = (event as CustomEvent<{ index: number }>).detail?.index ?? 0;
    if (index > 0 && (state === "deploying" || state === "tracking")) emitter.home();
    else if (state === "docked") kick();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      carry = state === "deploying" || state === "returning";
      frozen = performance.now();
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      return;
    }
    if (carry) started += performance.now() - frozen;
    carry = false;
    frozen = 0;
    kick();
  });
  window.addEventListener("resize", () => {
    if (state === "docked" || state === "returning") kick();
  });
  window.addEventListener(
    "scroll",
    () => {
      if (state === "docked" || state === "returning") kick();
    },
    { passive: true },
  );
  window.matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", (event) => {
    reduced = event.matches;
    if (reduced) snap();
  });
  kick();
};

export const emitter = {
  state: () => state,
  arm(ms = 0) {
    if (armed && armMs <= 0) {
      kick();
      return;
    }
    armed = true;
    dot.classList.add("is-armed");
    if (ms > 0 && !reduced) {
      armFrom = performance.now();
      armMs = ms;
      dot.style.opacity = "0";
    } else {
      armMs = 0;
      dot.style.opacity = "";
    }
    if (state !== "docked") return;
    kick();
  },
  armed: () => armed,
  deploy(target: () => Point | null, obstacle?: () => DOMRect | null) {
    if (!armed || state === "deploying" || state === "tracking") return;
    readTarget = target;
    readObstacle = obstacle ?? (() => null);
    if (reduced) {
      snap();
      return;
    }
    const origin = dockPoint();
    if (!origin || hiddenMark()) return;
    from = { x: origin.x, y: origin.y };
    to = from;
    size = origin.d * 0.24;
    started = performance.now();
    committed = false;
    bent = false;
    control = null;
    setState("deploying");
    place(from);
    kick();
  },
  track(point: Point) {
    if (state !== "tracking" || reduced) return;
    place(point);
  },
  intensity(value: number) {
    if (state !== "tracking") return;
    dot.dataset.beam = value > 0.7 ? "mark" : value > 0.5 ? "frame" : "jump";
    dot.style.opacity = "";
  },
  finishDeploy() {
    if (state !== "deploying") return;
    const dest = readTarget();
    clearGuide();
    committed = false;
    if (!dest) {
      snap();
      return;
    }
    setState("tracking");
    place(dest);
  },
  home() {
    if (state === "docked" || state === "returning") return;
    if (reduced) {
      snap();
      return;
    }
    from = at;
    started = performance.now();
    committed = false;
    clearGuide();
    setState("returning");
    kick();
  },
  snap,
};

boot();
