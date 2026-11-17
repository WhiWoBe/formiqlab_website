import { MOTION } from "./motion";

type Point = { x: number; y: number };

type Cut = {
  a: Point;
  b: Point;
  radius: number;
  cut: boolean;
};

const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

const chain = (cuts: Cut[]) => {
  const pending = cuts.filter((cut) => cut.cut);
  if (pending.length < 2) return cuts;
  const ordered: Cut[] = [];
  const pool = pending.slice();
  let current = pool.shift() as Cut;
  ordered.push(current);
  let at = current.b;
  while (pool.length) {
    let best = 0;
    let bestD = Infinity;
    let flip = false;
    pool.forEach((cut, index) => {
      const da = dist(at, cut.a);
      const db = dist(at, cut.b);
      if (da < bestD) {
        bestD = da;
        best = index;
        flip = false;
      }
      if (db < bestD) {
        bestD = db;
        best = index;
        flip = true;
      }
    });
    const next = pool.splice(best, 1)[0];
    const start = flip ? next.b : next.a;
    const end = flip ? next.a : next.b;
    if (bestD > 1.2) ordered.push({ a: at, b: start, radius: 0, cut: false });
    ordered.push({ a: start, b: end, radius: next.radius, cut: true });
    at = end;
  }
  return ordered;
};

const spiral = (center: Point, radius: number, tool: number) => {
  const turns = Math.max(1, Math.ceil(radius / Math.max(tool, 0.8)));
  const steps = turns * 18;
  const points: Point[] = [];
  for (let index = 0; index <= steps; index += 1) {
    const t = index / steps;
    const ring = radius * (1 - t);
    const angle = t * turns * Math.PI * 2;
    points.push({ x: center.x + Math.cos(angle) * ring, y: center.y + Math.sin(angle) * ring });
  }
  return points;
};

export type MachineRun = {
  done: Promise<void>;
  cancel: () => void;
};

const ns = "http://www.w3.org/2000/svg";
const shadowPad = 1.15;

const maskIdFor = (mark: HTMLElement) => {
  if (!mark.dataset.cncMask) mark.dataset.cncMask = `cnc-${Math.random().toString(36).slice(2, 8)}`;
  return mark.dataset.cncMask;
};

const geometryOf = (svg: SVGSVGElement) => svg.querySelector<SVGGElement>(".machined-geometry");

const revealStroke = (line: SVGLineElement) => {
  const own = Number(line.getAttribute("stroke-width"));
  if (own) return own;
  return Number(line.parentElement?.getAttribute("stroke-width") || 3);
};

export const presentMark = (mark: HTMLElement) => {
  const svg = mark.querySelector("svg");
  mark.classList.add("is-machined");
  if (!(svg instanceof SVGSVGElement)) return;
  const geometry = geometryOf(svg);
  svg.removeAttribute("mask");
  svg.style.removeProperty("opacity");
  if (!geometry) return;
  const view = svg.viewBox.baseVal;
  const id = maskIdFor(mark);
  svg.querySelector(`#${CSS.escape(id)}`)?.remove();
  let defs = svg.querySelector("defs");
  if (!defs) {
    defs = document.createElementNS(ns, "defs");
    svg.prepend(defs);
  }
  const mask = document.createElementNS(ns, "mask");
  mask.id = id;
  mask.setAttribute("maskUnits", "userSpaceOnUse");
  mask.setAttribute("x", String(view.x - shadowPad));
  mask.setAttribute("y", String(view.y - shadowPad));
  mask.setAttribute("width", String(view.width + shadowPad * 2));
  mask.setAttribute("height", String(view.height + shadowPad * 2));
  geometry.querySelectorAll("line").forEach((line) => {
    const edge = document.createElementNS(ns, "line");
    edge.setAttribute("x1", line.getAttribute("x1") || "0");
    edge.setAttribute("y1", line.getAttribute("y1") || "0");
    edge.setAttribute("x2", line.getAttribute("x2") || "0");
    edge.setAttribute("y2", line.getAttribute("y2") || "0");
    edge.setAttribute("stroke", "#fff");
    edge.setAttribute("stroke-linecap", "round");
    edge.setAttribute("stroke-linejoin", "round");
    edge.setAttribute("stroke-width", String(revealStroke(line) + shadowPad * 2));
    mask.appendChild(edge);
  });
  geometry.querySelectorAll("circle").forEach((circle) => {
    const node = document.createElementNS(ns, "circle");
    node.setAttribute("cx", circle.getAttribute("cx") || "0");
    node.setAttribute("cy", circle.getAttribute("cy") || "0");
    node.setAttribute("r", String(Number(circle.getAttribute("r")) + shadowPad * 0.35));
    node.setAttribute("fill", "#fff");
    mask.appendChild(node);
  });
  defs.appendChild(mask);
  geometry.setAttribute("mask", `url(#${id})`);
};

export const machineMark = (mark: HTMLElement, duration = MOTION.hero.cnc): MachineRun => {
  let cancel = () => {};
  const done = new Promise<void>((resolve) => {
    let settled = false;
    let seal = () => {};
    let cutter: HTMLCanvasElement | null = null;
    const svg = mark.querySelector("svg");
    const finish = () => {
      if (settled) return;
      settled = true;
      seal();
      cutter?.remove();
      mark.classList.add("is-machined");
      if (svg instanceof SVGSVGElement) svg.style.removeProperty("opacity");
      resolve();
    };
    cancel = () => {
      if (settled) return;
      stopped = true;
      finish();
    };
    let stopped = false;
    if (!(svg instanceof SVGSVGElement)) {
      finish();
      return;
    }
    const view = svg.viewBox.baseVal;
    const width = svg.clientWidth || svg.getBoundingClientRect().width;
    const height = svg.clientHeight || svg.getBoundingClientRect().height;
    if (width < 2 || height < 2 || view.width < 1) {
      finish();
      return;
    }
    const fit = Math.min(width / view.width, height / view.height);
    const originX = (width - view.width * fit) / 2;
    const originY = (height - view.height * fit) / 2;
    const local = (x: number, y: number) => ({
      x: originX + (x - view.x) * fit,
      y: originY + (y - view.y) * fit,
    });
    const stroke = Number(
      svg.querySelector("line")?.getAttribute("stroke-width") ||
        svg.querySelector(".links")?.getAttribute("stroke-width") ||
        3,
    );
    const tool = stroke / 2;
    const ns = "http://www.w3.org/2000/svg";
    const geometry = geometryOf(svg);
    if (!geometry) {
      finish();
      return;
    }
    const sourceLines = [...geometry.querySelectorAll("line")];
    const sourceNodes = [...geometry.querySelectorAll("circle")];
    const lines = sourceLines.map((line) => ({
      x1: Number(line.getAttribute("x1")),
      y1: Number(line.getAttribute("y1")),
      x2: Number(line.getAttribute("x2")),
      y2: Number(line.getAttribute("y2")),
      width: revealStroke(line),
    }));
    const circles = sourceNodes.map((circle) => ({
      cx: Number(circle.getAttribute("cx")),
      cy: Number(circle.getAttribute("cy")),
      r: Number(circle.getAttribute("r")),
    }));

    const cuts: Cut[] = lines.map((line) => ({
      a: { x: line.x1, y: line.y1 },
      b: { x: line.x2, y: line.y2 },
      radius: tool,
      cut: true,
    }));
    const ordered = chain(cuts);
    if (!ordered.length && !circles.length) {
      finish();
      return;
    }

    svg.removeAttribute("mask");
    const id = maskIdFor(mark);
    svg.querySelector(`#${CSS.escape(id)}`)?.remove();
    let defs = svg.querySelector("defs");
    if (!defs) {
      defs = document.createElementNS(ns, "defs");
      svg.prepend(defs);
    }
    const mask = document.createElementNS(ns, "mask");
    mask.id = id;
    mask.setAttribute("maskUnits", "userSpaceOnUse");
    mask.setAttribute("x", String(view.x - shadowPad));
    mask.setAttribute("y", String(view.y - shadowPad));
    mask.setAttribute("width", String(view.width + shadowPad * 2));
    mask.setAttribute("height", String(view.height + shadowPad * 2));
    defs.appendChild(mask);
    geometry.setAttribute("mask", `url(#${id})`);
    svg.style.opacity = "1";
    if (new URLSearchParams(location.search).get("machinedebug") === "1") {
      document.documentElement.dataset.cncMask = id;
    }

    type Job =
      | { kind: "line"; length: number; a: Point; b: Point; el: SVGLineElement }
      | { kind: "jump"; length: number; a: Point; b: Point }
      | { kind: "node"; length: number; points: Point[]; el: SVGCircleElement; spiral: SVGPathElement; r: number };
    const jobs: Job[] = [];
    const lineReveal = (line: (typeof lines)[number]) => {
      const edge = document.createElementNS(ns, "line");
      const length = Math.max(0.001, dist({ x: line.x1, y: line.y1 }, { x: line.x2, y: line.y2 }));
      edge.setAttribute("x1", String(line.x1));
      edge.setAttribute("y1", String(line.y1));
      edge.setAttribute("x2", String(line.x2));
      edge.setAttribute("y2", String(line.y2));
      edge.setAttribute("stroke", "#fff");
      edge.setAttribute("stroke-linecap", "round");
      edge.setAttribute("stroke-linejoin", "round");
      edge.setAttribute("stroke-width", String(line.width + shadowPad * 2));
      edge.setAttribute("stroke-dasharray", String(length));
      edge.setAttribute("stroke-dashoffset", String(length));
      mask.appendChild(edge);
      return edge;
    };
    ordered.forEach((segment) => {
      if (!segment.cut) {
        jobs.push({ kind: "jump", length: Math.max(0.001, dist(segment.a, segment.b)), a: segment.a, b: segment.b });
        return;
      }
      const line = lines.find(
        (item) =>
          (Math.hypot(item.x1 - segment.a.x, item.y1 - segment.a.y) < 0.2 &&
            Math.hypot(item.x2 - segment.b.x, item.y2 - segment.b.y) < 0.2) ||
          (Math.hypot(item.x1 - segment.b.x, item.y1 - segment.b.y) < 0.2 &&
            Math.hypot(item.x2 - segment.a.x, item.y2 - segment.a.y) < 0.2),
      );
      const el = lineReveal(
        line ?? { x1: segment.a.x, y1: segment.a.y, x2: segment.b.x, y2: segment.b.y, width: stroke },
      );
      jobs.push({ kind: "line", length: Math.max(0.001, dist(segment.a, segment.b)), a: segment.a, b: segment.b, el });
    });
    circles.forEach((circle) => {
      const center = { x: circle.cx, y: circle.cy };
      const step = Math.max(0.8, tool * 1.15);
      const points = spiral(center, circle.r, step);
      let length = 0;
      for (let index = 1; index < points.length; index += 1) length += dist(points[index - 1], points[index]);
      const spiralPath = document.createElementNS(ns, "path");
      spiralPath.setAttribute("fill", "none");
      spiralPath.setAttribute("stroke", "#fff");
      spiralPath.setAttribute("stroke-linecap", "round");
      spiralPath.setAttribute("stroke-linejoin", "round");
      spiralPath.setAttribute("stroke-width", String(step * 1.35));
      mask.appendChild(spiralPath);
      const node = document.createElementNS(ns, "circle");
      node.setAttribute("cx", String(circle.cx));
      node.setAttribute("cy", String(circle.cy));
      node.setAttribute("r", "0");
      node.setAttribute("fill", "#fff");
      mask.appendChild(node);
      const rim = points[0] ?? { x: circle.cx + circle.r, y: circle.cy };
      const previous = jobs.length ? (jobs[jobs.length - 1].kind === "node" ? jobs[jobs.length - 1].points.at(-1)! : jobs[jobs.length - 1].b) : rim;
      if (dist(previous, rim) > 0.4) jobs.push({ kind: "jump", length: dist(previous, rim), a: previous, b: rim });
      jobs.push({ kind: "node", length: Math.max(0.001, length), points, el: node, spiral: spiralPath, r: circle.r });
    });
    const commitNode = (job: Extract<Job, { kind: "node" }>) => {
      if (!job.spiral.isConnected) return;
      job.spiral.remove();
      job.el.setAttribute("r", String(job.r + shadowPad * 0.35));
    };
    seal = () => {
      jobs.forEach((job) => {
        if (job.kind === "line") job.el.setAttribute("stroke-dashoffset", "0");
        if (job.kind === "node") commitNode(job);
      });
    };

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const canvas = document.createElement("canvas");
    canvas.className = "logo-machine";
    canvas.setAttribute("aria-hidden", "true");
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    mark.appendChild(canvas);
    cutter = canvas;
    const display = canvas.getContext("2d");
    if (!display) {
      finish();
      return;
    }

    let cutLength = 0;
    let jumpLength = 0;
    jobs.forEach((job) => {
      if (job.kind === "jump") jumpLength += job.length;
      else cutLength += job.length;
    });
    const cutBudget = duration * (jumpLength > 0 ? 0.9 : 1);
    const jumpBudget = Math.max(1, duration - cutBudget);
    const cutSpeed = cutLength / Math.max(1, cutBudget);
    const jumpSpeed = jumpLength > 0 ? jumpLength / jumpBudget : 0;

    let index = 0;
    let along = 0;
    let head = jobs[0]?.kind === "node" ? jobs[0].points[0] : jobs[0]?.a ?? { x: 0, y: 0 };
    let previous = head;
    let cutting = false;
    let clock = 0;

    const pointOn = (a: Point, b: Point, distance: number, length: number) => {
      const t = length > 0 ? Math.max(0, Math.min(1, distance / length)) : 1;
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
    };
    const spiralHead = (points: Point[], distance: number) => {
      let walked = 0;
      for (let step = 1; step < points.length; step += 1) {
        const span = dist(points[step - 1], points[step]);
        if (walked + span >= distance || step === points.length - 1) {
          return pointOn(points[step - 1], points[step], distance - walked, span);
        }
        walked += span;
      }
      return points[points.length - 1];
    };
    const spiralPath = (points: Point[], distance: number) => {
      let walked = 0;
      let d = `M${points[0].x} ${points[0].y}`;
      for (let step = 1; step < points.length; step += 1) {
        const span = dist(points[step - 1], points[step]);
        if (walked + span >= distance) {
          const tip = pointOn(points[step - 1], points[step], distance - walked, span);
          d += `L${tip.x} ${tip.y}`;
          break;
        }
        d += `L${points[step].x} ${points[step].y}`;
        walked += span;
      }
      return d;
    };
    const revealJob = (job: Job, distance: number) => {
      if (job.kind === "jump") {
        cutting = false;
        head = pointOn(job.a, job.b, distance, job.length);
        return;
      }
      cutting = true;
      if (job.kind === "line") {
        head = pointOn(job.a, job.b, distance, job.length);
        job.el.setAttribute("stroke-dashoffset", String(Math.max(0, job.length - distance)));
        return;
      }
      head = spiralHead(job.points, distance);
      job.spiral.setAttribute("d", spiralPath(job.points, distance));
      if (distance >= job.length - 0.05) commitNode(job);
    };

    const paintTool = (show: boolean) => {
      display.setTransform(dpr, 0, 0, dpr, 0, 0);
      display.clearRect(0, 0, width, height);
      if (!show) return;
      const from = local(previous.x, previous.y);
      const to = local(head.x, head.y);
      if (cutting) {
        display.strokeStyle = "rgba(255, 255, 255, 0.9)";
        display.lineWidth = 1.2;
        display.lineCap = "round";
        display.beginPath();
        display.moveTo(from.x, from.y);
        display.lineTo(to.x, to.y);
        display.stroke();
      }
      display.beginPath();
      display.arc(to.x, to.y, 2.2, 0, Math.PI * 2);
      display.strokeStyle = "rgba(255, 255, 255, 0.95)";
      display.lineWidth = 1;
      display.stroke();
      previous = head;
    };

    const step = (now: number) => {
      if (stopped || settled) return;
      if (document.hidden) {
        clock = 0;
        requestAnimationFrame(step);
        return;
      }
      const dt = clock ? Math.min(34, now - clock) : 0;
      clock = now;
      let left = dt;
      while (left > 0 && index < jobs.length) {
        const job = jobs[index];
        const speed = job.kind === "jump" ? jumpSpeed || cutSpeed : cutSpeed;
        const room = job.length - along;
        const advance = Math.min(room, left * Math.max(0.01, speed));
        revealJob(job, along + advance);
        along += advance;
        left -= advance / Math.max(0.01, speed);
        if (along >= job.length - 0.05) {
          if (job.kind === "line") job.el.setAttribute("stroke-dashoffset", "0");
          if (job.kind === "node") commitNode(job);
          index += 1;
          along = 0;
        } else break;
      }
      if (new URLSearchParams(location.search).get("machinedebug") === "1") {
        document.documentElement.dataset.cncFeature = `${index}/${jobs.length}`;
      }
      if (index >= jobs.length) {
        stopped = true;
        const handoff = new URLSearchParams(location.search).get("handoff") === "1";
        if (!handoff) {
          finish();
          return;
        }
        paintTool(true);
        document.documentElement.dataset.handoff = "cnc-before";
        window.setTimeout(() => {
          finish();
          document.documentElement.dataset.handoff = "cnc-after";
        }, 700);
        return;
      }
      paintTool(true);
      requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
  });
  return { done, cancel };
};
