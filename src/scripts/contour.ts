export type ContourPoint = { x: number; y: number; w: number };

export type ContourRun = {
  points: ContourPoint[];
  length: number;
  cx: number;
  cy: number;
  id: number;
  dot?: boolean;
};

type Mask = { alpha: Uint8Array; width: number; height: number; dpr: number };

const unit = (n: number) => {
  let x = Math.imul((n + 1) ^ 0x9e3779b9, 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967295;
};

const dist2 = (ax: number, ay: number, bx: number, by: number) => {
  const dx = ax - bx;
  const dy = ay - by;
  return Math.hypot(dx, dy);
};

const measure = (points: ContourPoint[]) => {
  let length = 0;
  for (let i = 1; i < points.length; i += 1) length += dist2(points[i - 1].x, points[i - 1].y, points[i].x, points[i].y);
  return length;
};

const centroid = (points: ContourPoint[]) => {
  let x = 0;
  let y = 0;
  points.forEach((point) => {
    x += point.x;
    y += point.y;
  });
  const n = Math.max(1, points.length);
  return { x: x / n, y: y / n };
};

const distanceField = (bin: Uint8Array, width: number, height: number) => {
  const n = width * height;
  const dist = new Float32Array(n);
  for (let i = 0; i < n; i += 1) dist[i] = bin[i] ? 1e6 : 0;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const i = y * width + x;
      let d = dist[i];
      if (x) d = Math.min(d, dist[i - 1] + 1);
      if (y) d = Math.min(d, dist[i - width] + 1);
      if (x && y) d = Math.min(d, dist[i - width - 1] + 1.4142);
      if (x + 1 < width && y) d = Math.min(d, dist[i - width + 1] + 1.4142);
      dist[i] = d;
    }
  }
  for (let y = height - 1; y >= 0; y -= 1) {
    for (let x = width - 1; x >= 0; x -= 1) {
      const i = y * width + x;
      let d = dist[i];
      if (x + 1 < width) d = Math.min(d, dist[i + 1] + 1);
      if (y + 1 < height) d = Math.min(d, dist[i + width] + 1);
      if (x + 1 < width && y + 1 < height) d = Math.min(d, dist[i + width + 1] + 1.4142);
      if (x && y + 1 < height) d = Math.min(d, dist[i + width - 1] + 1.4142);
      dist[i] = d;
    }
  }
  return dist;
};

const thin = (source: Uint8Array, width: number, height: number) => {
  const img = source.slice();
  const killOf = (pass: number) => {
    const kill: number[] = [];
    for (let y = 1; y < height - 1; y += 1) {
      for (let x = 1; x < width - 1; x += 1) {
        const i = y * width + x;
        if (!img[i]) continue;
        const p2 = img[i - width];
        const p3 = img[i - width + 1];
        const p4 = img[i + 1];
        const p5 = img[i + width + 1];
        const p6 = img[i + width];
        const p7 = img[i + width - 1];
        const p8 = img[i - 1];
        const p9 = img[i - width - 1];
        const neighbors = p2 + p3 + p4 + p5 + p6 + p7 + p8 + p9;
        if (neighbors < 2 || neighbors > 6) continue;
        const ring = [p2, p3, p4, p5, p6, p7, p8, p9, p2];
        let turns = 0;
        for (let k = 0; k < 8; k += 1) if (!ring[k] && ring[k + 1]) turns += 1;
        if (turns !== 1) continue;
        if (pass === 0) {
          if (p2 && p4 && p6) continue;
          if (p4 && p6 && p8) continue;
        } else if ((p2 && p4 && p8) || (p2 && p6 && p8)) continue;
        kill.push(i);
      }
    }
    kill.forEach((index) => {
      img[index] = 0;
    });
    return kill.length > 0;
  };
  let changed = true;
  let guard = 0;
  while (changed && guard < 48) {
    const first = killOf(0);
    const second = killOf(1);
    changed = first || second;
    guard += 1;
  }
  return img;
};

const NX = [0, 1, 1, 1, 0, -1, -1, -1];
const NY = [-1, -1, 0, 1, 1, 1, 0, -1];

const traceLevel = (dist: Float32Array, width: number, height: number, level: number) => {
  const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < width && y < height && dist[y * width + x] >= level;
  const seen = new Uint8Array(width * height);
  const loops: { x: number; y: number }[][] = [];
  const dirIndex = (fx: number, fy: number) => {
    for (let k = 0; k < 8; k += 1) if (NX[k] === fx && NY[k] === fy) return k;
    return 6;
  };
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const start = y * width + x;
      if (seen[start] || !inside(x, y) || inside(x - 1, y)) continue;
      const pts: { x: number; y: number }[] = [];
      let cx = x;
      let cy = y;
      let bx = x - 1;
      let by = y;
      let guard = 0;
      do {
        const index = cy * width + cx;
        if (index >= 0 && index < seen.length) seen[index] = 1;
        pts.push({ x: cx + 0.5, y: cy + 0.5 });
        const startK = dirIndex(bx - cx, by - cy);
        let moved = false;
        for (let turn = 1; turn <= 8; turn += 1) {
          const k = (startK + turn) % 8;
          const nx = cx + NX[k];
          const ny = cy + NY[k];
          if (!inside(nx, ny)) continue;
          const pk = (k + 7) % 8;
          bx = cx + NX[pk];
          by = cy + NY[pk];
          cx = nx;
          cy = ny;
          moved = true;
          break;
        }
        if (!moved) break;
        guard += 1;
      } while ((cx !== x || cy !== y) && guard < width * height);
      if (pts.length > 6) {
        const a = pts[0];
        const b = pts[pts.length - 1];
        if (Math.hypot(a.x - b.x, a.y - b.y) < 1.8) pts.push(a);
        loops.push(pts);
      }
    }
  }
  return loops;
};

const skeletonChains = (skel: Uint8Array, dist: Float32Array, width: number, height: number, dpr: number) => {
  const links = (index: number) => {
    const x = index % width;
    const y = (index / width) | 0;
    const found: number[] = [];
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        if (!dx && !dy) continue;
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
        const next = ny * width + nx;
        if (skel[next]) found.push(next);
      }
    }
    return found;
  };
  const pixels: number[] = [];
  for (let i = 0; i < skel.length; i += 1) if (skel[i]) pixels.push(i);
  const used = new Set<string>();
  const key = (a: number, b: number) => (a < b ? `${a}-${b}` : `${b}-${a}`);
  const pointOf = (index: number): ContourPoint => {
    const x = index % width;
    const y = (index / width) | 0;
    const half = dist[index];
    const inset = half > 2.15 ? Math.max(1.5, (half - 1.25) * 2 * 1.2) : Math.max(1.55, half * 2 * 1.18);
    return { x: (x + 0.5) / dpr, y: (y + 0.5) / dpr, w: inset / dpr };
  };
  const walk = (start: number) => {
    const pts: ContourPoint[] = [];
    let prev = -1;
    let cur = start;
    for (let guard = 0; guard < 8000; guard += 1) {
      pts.push(pointOf(cur));
      const nexts = links(cur).filter((next) => next !== prev && !used.has(key(cur, next)));
      if (!nexts.length) break;
      const next = nexts[0];
      used.add(key(cur, next));
      prev = cur;
      cur = next;
      if (cur === start) {
        pts.push(pointOf(cur));
        break;
      }
    }
    return pts;
  };
  const chains: ContourPoint[][] = [];
  pixels.forEach((index) => {
    if (links(index).length !== 1) return;
    if (links(index).some((next) => !used.has(key(index, next)))) chains.push(walk(index));
  });
  pixels.forEach((index) => {
    if (links(index).some((next) => !used.has(key(index, next)))) chains.push(walk(index));
  });
  pixels.forEach((index) => {
    if (links(index).length) return;
    const point = pointOf(index);
    chains.push([point, { x: point.x + 0.2, y: point.y, w: point.w }]);
  });
  return chains.filter((chain) => chain.length > 1);
};

const subsample = (points: ContourPoint[]) => {
  if (points.length < 3) return points;
  const out: ContourPoint[] = [points[0]];
  let carry = 0;
  for (let i = 1; i < points.length; i += 1) {
    carry += dist2(points[i - 1].x, points[i - 1].y, points[i].x, points[i].y);
    if (carry >= 1.05 || i === points.length - 1) {
      out.push(points[i]);
      carry = 0;
    }
  }
  return out;
};

const smooth = (points: ContourPoint[]) => {
  if (points.length < 4) return points;
  const out: ContourPoint[] = [points[0]];
  for (let i = 1; i < points.length - 1; i += 1) {
    out.push({
      x: points[i - 1].x * 0.25 + points[i].x * 0.5 + points[i + 1].x * 0.25,
      y: points[i - 1].y * 0.25 + points[i].y * 0.5 + points[i + 1].y * 0.25,
      w: points[i].w,
    });
  }
  out.push(points[points.length - 1]);
  return out;
};

const chunk = (points: ContourPoint[], id: number) => {
  const runs: ContourPoint[][] = [];
  const target = 26 + unit(id * 9 + 3) * 24;
  let current: ContourPoint[] = [points[0]];
  let length = 0;
  for (let i = 1; i < points.length; i += 1) {
    length += dist2(points[i - 1].x, points[i - 1].y, points[i].x, points[i].y);
    current.push(points[i]);
    if (length >= target && i < points.length - 2) {
      runs.push(current);
      current = [points[i]];
      length = 0;
    }
  }
  if (current.length > 1) runs.push(current);
  return runs;
};

const schedule = (runs: ContourRun[]) => {
  if (runs.length < 2) return runs;
  const ys = runs.map((run) => run.cy).sort((a, b) => a - b);
  const cut = ys[Math.min(ys.length - 1, Math.floor(ys.length * 0.4))];
  let best = 0;
  let bestScore = 1e9;
  runs.forEach((run, index) => {
    if (run.cy > cut + 6) return;
    const score = run.cx * 0.12 + unit(index * 19 + 4) * 90;
    if (score < bestScore) {
      bestScore = score;
      best = index;
    }
  });
  const used = new Set<number>([best]);
  const order = [runs[best]];
  let prev = runs[best];
  let burst = 0;
  while (order.length < runs.length) {
    let pick = -1;
    let pickScore = 1e9;
    runs.forEach((run, index) => {
      if (used.has(index)) return;
      const dx = run.cx - prev.cx;
      const dy = run.cy - prev.cy;
      const dist = Math.hypot(dx, dy);
      let score = dist;
      if (burst < 3 && dist < 72) score -= 28;
      if (burst >= 3) {
        if (dist < 88) score += 110;
        if (Math.abs(dy) > 8) score -= 34;
        if (dx < -16) score -= 16;
      }
      score += unit(order.length * 13 + index * 3) * 14;
      if (score < pickScore) {
        pickScore = score;
        pick = index;
      }
    });
    if (pick < 0) break;
    const chosen = runs[pick];
    const dist = Math.hypot(chosen.cx - prev.cx, chosen.cy - prev.cy);
    burst = dist > 72 || Math.abs(chosen.cy - prev.cy) > 10 ? 0 : burst + 1;
    used.add(pick);
    order.push(chosen);
    prev = chosen;
  }
  return order;
};

const fallbackBlobs = (bin: Uint8Array, dist: Float32Array, width: number, height: number, dpr: number, covered: Uint8Array) => {
  const seen = new Uint8Array(bin.length);
  const paths: ContourPoint[][] = [];
  const stack: number[] = [];
  for (let start = 0; start < bin.length; start += 1) {
    if (!bin[start] || seen[start] || covered[start]) continue;
    stack.length = 0;
    stack.push(start);
    seen[start] = 1;
    const pixels: number[] = [];
    let maxHalf = 0;
    while (stack.length) {
      const index = stack.pop() as number;
      pixels.push(index);
      maxHalf = Math.max(maxHalf, dist[index]);
      const x = index % width;
      const y = (index / width) | 0;
      const around = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ];
      around.forEach(([dx, dy]) => {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= width || ny >= height) return;
        const next = ny * width + nx;
        if (!bin[next] || seen[next]) return;
        seen[next] = 1;
        stack.push(next);
      });
    }
    if (pixels.length < 4 || pixels.length > 90) continue;
    let sx = 0;
    let sy = 0;
    pixels.forEach((index) => {
      sx += index % width;
      sy += (index / width) | 0;
    });
    const cx = (sx / pixels.length + 0.5) / dpr;
    const cy = (sy / pixels.length + 0.5) / dpr;
    const widthCss = Math.max(1.4, (maxHalf * 2 * 1.15) / dpr);
    paths.push([
      { x: cx, y: cy, w: widthCss },
      { x: cx + 0.01, y: cy, w: widthCss },
    ]);
  }
  return paths;
};

export type GlyphBox = { x: number; y: number; w: number; h: number };

const orderLocal = (runs: ContourRun[]) => {
  if (runs.length < 2) return runs;
  const used = new Set<number>();
  let start = 0;
  runs.forEach((run, index) => {
    if (run.cx < runs[start].cx - 0.4 || (Math.abs(run.cx - runs[start].cx) <= 0.4 && run.cy < runs[start].cy)) start = index;
  });
  used.add(start);
  const order = [runs[start]];
  let prev = runs[start];
  while (order.length < runs.length) {
    let pick = -1;
    let pickScore = 1e9;
    runs.forEach((run, index) => {
      if (used.has(index)) return;
      const score = Math.hypot(run.cx - prev.cx, run.cy - prev.cy);
      if (score < pickScore) {
        pickScore = score;
        pick = index;
      }
    });
    if (pick < 0) break;
    used.add(pick);
    order.push(runs[pick]);
    prev = runs[pick];
  }
  return order;
};

export type GlyphGroup = { runs: ContourRun[]; box: GlyphBox };

export const sequenceGlyphs = (runs: ContourRun[], glyphs: GlyphBox[]): GlyphGroup[] => {
  if (!glyphs.length) {
    const box = runs.reduce(
      (bounds, run) => ({
        x: Math.min(bounds.x, run.cx),
        y: Math.min(bounds.y, run.cy),
        w: Math.max(bounds.w, run.cx),
        h: Math.max(bounds.h, run.cy),
      }),
      { x: Infinity, y: Infinity, w: -Infinity, h: -Infinity },
    );
    return [{ runs: orderLocal(runs), box: { x: box.x, y: box.y, w: Math.max(1, box.w - box.x), h: Math.max(1, box.h - box.y) } }];
  }
  const buckets: ContourRun[][] = glyphs.map(() => []);
  runs.forEach((run) => {
    let best = 0;
    let bestScore = 1e9;
    glyphs.forEach((box, index) => {
      const cx = box.x + box.w / 2;
      const cy = box.y + box.h / 2;
      const inside =
        run.cx >= box.x - 1.5 &&
        run.cx <= box.x + box.w + 1.5 &&
        run.cy >= box.y - Math.max(2, box.h * 0.55) &&
        run.cy <= box.y + box.h + 1.5;
      const score = Math.hypot(run.cx - cx, run.cy - cy) + (inside ? 0 : 64);
      if (score < bestScore) {
        bestScore = score;
        best = index;
      }
    });
    buckets[best].push(run);
  });
  return glyphs.flatMap((box, index) => {
    const bucket = buckets[index];
    if (!bucket.length) return [];
    const body = orderLocal(bucket.filter((run) => !run.dot));
    const dots = orderLocal(bucket.filter((run) => run.dot));
    return [{ runs: [...body, ...dots], box }];
  });
};

const featureRing = (cx: number, cy: number, radius: number): ContourPoint[] => {
  const width = Math.max(1.15, radius * 2.15);
  const points: ContourPoint[] = [];
  const steps = 10;
  for (let index = 0; index <= steps; index += 1) {
    const angle = (index / steps) * Math.PI * 2;
    points.push({
      x: cx + Math.cos(angle) * radius * 0.28,
      y: cy + Math.sin(angle) * radius * 0.28,
      w: width,
    });
  }
  return points;
};

export const traceContours = (mask: Mask, glyphs: GlyphBox[] = [], fontSize = 16) => {
  const { alpha, width, height, dpr } = mask;
  const bin = new Uint8Array(alpha.length);
  for (let i = 0; i < alpha.length; i += 1) bin[i] = alpha[i] >= 112 ? 1 : 0;
  const dist = distanceField(bin, width, height);
  const core = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) core[i] = dist[i] >= 0.8 ? 1 : 0;
  const skel = thin(core, width, height);
  const chains = skeletonChains(skel, dist, width, height, dpr);
  const covered = new Uint8Array(bin.length);
  for (let i = 0; i < skel.length; i += 1) if (skel[i]) covered[i] = 1;
  let maxHalf = 0;
  for (let i = 0; i < dist.length; i += 1) if (dist[i] < 80) maxHalf = Math.max(maxHalf, dist[i]);
  const levels: { level: number; width: number }[] = [];
  if (maxHalf > 2.15) levels.push({ level: 1.25, width: Math.max(1.7, 1.25 * 2 * 0.92) });
  if (maxHalf > 3.5) levels.push({ level: 2.45, width: Math.max(1.6, 1.15 * 2) });
  const raw: ContourPoint[][] = [...chains];
  const dotsRaw: ContourPoint[][] = [];
  levels.forEach((band) => {
    traceLevel(dist, width, height, band.level).forEach((loop) => {
      const widthCss = band.width / dpr;
      raw.push(loop.map((point) => ({ x: point.x / dpr, y: point.y / dpr, w: widthCss })));
    });
  });
  const keep = new Uint8Array(alpha.length);
  for (let i = 0; i < alpha.length; i += 1) keep[i] = alpha[i] >= 24 ? 1 : 0;
  const seen = new Uint8Array(alpha.length);
  const stack: number[] = [];
  const rejected: { area: number; max: number }[] = [];
  const keptDots: { area: number; cx: number; cy: number }[] = [];
  for (let start = 0; start < keep.length; start += 1) {
    if (!keep[start] || seen[start]) continue;
    stack.length = 0;
    stack.push(start);
    seen[start] = 1;
    const pixels: number[] = [];
    let maxAlpha = 0;
    let minX = width;
    let minY = height;
    let maxX = 0;
    let maxY = 0;
    let sx = 0;
    let sy = 0;
    let coveredCount = 0;
    while (stack.length) {
      const index = stack.pop() as number;
      pixels.push(index);
      maxAlpha = Math.max(maxAlpha, alpha[index]);
      if (covered[index]) coveredCount += 1;
      const x = index % width;
      const y = (index / width) | 0;
      sx += x;
      sy += y;
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
      const around = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ];
      around.forEach(([dx, dy]) => {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= width || ny >= height) return;
        const next = ny * width + nx;
        if (!keep[next] || seen[next]) return;
        seen[next] = 1;
        stack.push(next);
      });
    }
    const area = pixels.length;
    const cssW = (maxX - minX + 1) / dpr;
    const cssH = (maxY - minY + 1) / dpr;
    const cx = (sx / area + 0.5) / dpr;
    const cy = (sy / area + 0.5) / dpr;
    const inGlyph = glyphs.some(
      (box) =>
        cx >= box.x - 1.5 &&
        cx <= box.x + box.w + 1.5 &&
        cy >= box.y - Math.max(2, box.h * 0.55) &&
        cy <= box.y + box.h + 1.5,
    );
    const noise = area <= 2 || (maxAlpha < 36 && area / (dpr * dpr) < 0.45);
    const small = Math.max(cssW, cssH) < fontSize * 0.46;
    if (coveredCount / area > 0.45) continue;
    if (noise && !inGlyph) {
      rejected.push({ area, max: maxAlpha });
      continue;
    }
    if (!small && !inGlyph) continue;
    const radius = Math.max(0.7, Math.max(cssW, cssH) * 0.5);
    dotsRaw.push(featureRing(cx, cy, radius));
    keptDots.push({ area, cx, cy });
  }
  if (new URLSearchParams(location.search).get("machinedebug") === "1") {
    const panel = document.getElementById("machine-debug") ?? document.createElement("pre");
    panel.id = "machine-debug";
    panel.style.cssText = "position:fixed;left:8px;bottom:8px;z-index:40;margin:0;padding:8px;background:#111;color:#f4f4f2;font:11px monospace;max-width:280px;pointer-events:none";
    panel.textContent = `text dots ${keptDots.length} noise ${rejected.length}`;
    document.body.append(panel);
  }
  fallbackBlobs(bin, dist, width, height, dpr, covered).forEach((path) => raw.push(path));
  const runs: ContourRun[] = [];
  let id = 1;
  raw.forEach((points) => {
    const prepared = smooth(subsample(points));
    if (prepared.length < 2) return;
    chunk(prepared, id).forEach((piece) => {
      const length = measure(piece);
      if (length < 0.6) return;
      const center = centroid(piece);
      runs.push({ points: piece, length, cx: center.x, cy: center.y, id });
    });
    id += 1;
  });
  dotsRaw.forEach((points) => {
    const length = measure(points);
    if (length < 0.35) return;
    const center = centroid(points);
    runs.push({ points, length, cx: center.x, cy: center.y, id, dot: true });
    id += 1;
  });
  return runs;
};

const smoothClosed = (points: ContourPoint[]) => {
  if (points.length < 6) return points;
  const last = points[points.length - 1];
  const core =
    last.x === points[0].x && last.y === points[0].y ? points.slice(0, -1) : points.slice();
  if (core.length < 5) return points;
  const count = core.length;
  const out: ContourPoint[] = [];
  for (let index = 0; index < count; index += 1) {
    const prev = core[(index + count - 1) % count];
    const point = core[index];
    const next = core[(index + 1) % count];
    out.push({
      x: prev.x * 0.25 + point.x * 0.5 + next.x * 0.25,
      y: prev.y * 0.25 + point.y * 0.5 + next.y * 0.25,
      w: point.w,
    });
  }
  out.push(out[0]);
  return out;
};

/** Closed outer and inner boundaries of the authoritative mask, in CSS pixels. */
export const traceBoundary = (mask: Mask, fontSize = 16): ContourRun[] => {
  const { alpha, width, height, dpr } = mask;
  const bin = new Uint8Array(alpha.length);
  for (let index = 0; index < alpha.length; index += 1) bin[index] = alpha[index] >= 40 ? 1 : 0;
  const visited = new Uint8Array(alpha.length);
  const nx = [1, 1, 0, -1, -1, -1, 0, 1];
  const ny = [0, 1, 1, 1, 0, -1, -1, -1];
  const on = (x: number, y: number) => x >= 0 && y >= 0 && x < width && y < height && bin[y * width + x] === 1;
  const runs: ContourRun[] = [];
  let id = 1;
  const walk = (sx: number, sy: number) => {
    const raw: ContourPoint[] = [{ x: sx, y: sy, w: 1 }];
    let x = sx;
    let y = sy;
    let check = 4;
    let guard = 0;
    const limit = width * height;
    while (guard < limit) {
      guard += 1;
      let found = -1;
      for (let turn = 0; turn < 8; turn += 1) {
        const dir = (check + turn) & 7;
        if (on(x + nx[dir], y + ny[dir])) {
          found = dir;
          break;
        }
      }
      if (found < 0) break;
      x += nx[found];
      y += ny[found];
      raw.push({ x, y, w: 1 });
      check = (found + 5) & 7;
      if (x === sx && y === sy) break;
    }
    return raw;
  };
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const index = y * width + x;
      if (!bin[index] || visited[index] || on(x - 1, y)) continue;
      const raw = walk(x, y);
      raw.forEach((point) => {
        const px = point.x | 0;
        const py = point.y | 0;
        if (px >= 0 && py >= 0 && px < width && py < height) visited[py * width + px] = 1;
      });
      if (raw.length < 4) continue;
      let minX = width;
      let minY = height;
      let maxX = 0;
      let maxY = 0;
      const css = raw.map((point) => {
        minX = Math.min(minX, point.x);
        minY = Math.min(minY, point.y);
        maxX = Math.max(maxX, point.x);
        maxY = Math.max(maxY, point.y);
        return { x: (point.x + 0.5) / dpr, y: (point.y + 0.5) / dpr, w: 1 };
      });
      const cssW = (maxX - minX + 1) / dpr;
      const cssH = (maxY - minY + 1) / dpr;
      if (cssW < 0.45 && cssH < 0.45) continue;
      const closed = smoothClosed(subsample(css));
      if (closed.length < 2) continue;
      if (closed[0].x !== closed[closed.length - 1].x || closed[0].y !== closed[closed.length - 1].y) closed.push(closed[0]);
      const length = measure(closed);
      if (length < 0.8) continue;
      const center = centroid(closed);
      const dot = Math.max(cssW, cssH) < fontSize * 0.42;
      runs.push({ points: closed, length, cx: center.x, cy: center.y, id, dot });
      id += 1;
    }
  }
  return runs;
};

export const planContours = (mask: Mask) => schedule(traceContours(mask));

export const pointAlong = (run: ContourRun, distance: number) => {
  const points = run.points;
  let left = Math.max(0, Math.min(run.length, distance));
  for (let i = 1; i < points.length; i += 1) {
    const span = dist2(points[i - 1].x, points[i - 1].y, points[i].x, points[i].y);
    if (left <= span || i === points.length - 1) {
      const t = span > 0 ? Math.max(0, Math.min(1, left / span)) : 0;
      return {
        x: points[i - 1].x + (points[i].x - points[i - 1].x) * t,
        y: points[i - 1].y + (points[i].y - points[i - 1].y) * t,
        w: points[i - 1].w + (points[i].w - points[i - 1].w) * t,
      };
    }
    left -= span;
  }
  return points[points.length - 1];
};
