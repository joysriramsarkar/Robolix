export interface Pt {
  x: number;
  y: number;
}

export interface TrackPoint extends Pt {
  s: number;
}

export interface Track {
  points: TrackPoint[];
  length: number;
  lineWidth: number;
  width: number;
  height: number;
  start: { x: number; y: number; theta: number };
  waypoints: Pt[];
}

export const WORLD = { width: 1000, height: 680 };
export const LINE_WIDTH = 30;

const WAYPOINTS: Pt[] = [
  { x: 170, y: 520 },
  { x: 340, y: 566 },
  { x: 540, y: 560 },
  { x: 730, y: 530 },
  { x: 858, y: 420 },
  { x: 852, y: 270 },
  { x: 730, y: 182 },
  { x: 560, y: 178 },
  { x: 400, y: 232 },
  { x: 290, y: 322 },
  { x: 166, y: 316 },
  { x: 104, y: 418 },
];

function catmullRom(p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number): Pt {
  const t2 = t * t;
  const t3 = t2 * t;
  return {
    x:
      0.5 *
      (2 * p1.x +
        (-p0.x + p2.x) * t +
        (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
        (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
    y:
      0.5 *
      (2 * p1.y +
        (-p0.y + p2.y) * t +
        (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
        (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
  };
}

export function buildTrack(): Track {
  const n = WAYPOINTS.length;
  const sub = 48;
  const points: TrackPoint[] = [];

  for (let i = 0; i < n; i++) {
    const p0 = WAYPOINTS[(i - 1 + n) % n];
    const p1 = WAYPOINTS[i];
    const p2 = WAYPOINTS[(i + 1) % n];
    const p3 = WAYPOINTS[(i + 2) % n];
    for (let j = 0; j < sub; j++) {
      const p = catmullRom(p0, p1, p2, p3, j / sub);
      points.push({ x: p.x, y: p.y, s: 0 });
    }
  }

  let s = 0;
  points[0].s = 0;
  for (let i = 1; i < points.length; i++) {
    s += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
    points[i].s = s;
  }
  const last = points[points.length - 1];
  const length = s + Math.hypot(points[0].x - last.x, points[0].y - last.y);

  const start = {
    x: points[0].x,
    y: points[0].y,
    theta: Math.atan2(points[1].y - points[0].y, points[1].x - points[0].x),
  };

  return {
    points,
    length,
    lineWidth: LINE_WIDTH,
    width: WORLD.width,
    height: WORLD.height,
    start,
    waypoints: WAYPOINTS,
  };
}

export interface Nearest {
  dist: number;
  s: number;
  x: number;
  y: number;
}

export function nearestOnTrack(track: Track, x: number, y: number): Nearest {
  const pts = track.points;
  const n = pts.length;
  let best = Infinity;
  let bs = 0;
  let bx = 0;
  let by = 0;

  for (let i = 0; i < n; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % n];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len2 = dx * dx + dy * dy || 1;
    let t = ((x - a.x) * dx + (y - a.y) * dy) / len2;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const px = a.x + dx * t;
    const py = a.y + dy * t;
    const d2 = (x - px) * (x - px) + (y - py) * (y - py);
    if (d2 < best) {
      best = d2;
      bs = a.s + Math.sqrt(len2) * t;
      bx = px;
      by = py;
    }
  }

  return { dist: Math.sqrt(best), s: bs, x: bx, y: by };
}

export function pointAt(track: Track, s: number): Pt & { theta: number } {
  const L = track.length;
  let target = ((s % L) + L) % L;
  const pts = track.points;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    const segEnd = i === pts.length - 1 ? L : b.s;
    if (target >= a.s && target <= segEnd) {
      const segLen = segEnd - a.s || 1;
      const t = (target - a.s) / segLen;
      return {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        theta: Math.atan2(b.y - a.y, b.x - a.x),
      };
    }
  }
  const p0 = pts[0];
  return { x: p0.x, y: p0.y, theta: track.start.theta };
}
