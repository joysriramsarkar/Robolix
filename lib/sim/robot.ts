import {
  buildTrack,
  nearestOnTrack,
  type Track,
  type TrackPoint,
} from "./track.ts";

export const ROBOT = {
  length: 66,
  width: 48,
  wheelBase: 44,
  sensorForward: 40,
  sensorSpread: 44,
  maxWheelSpeed: 230,
  accel: 1300,
  maxTime: 60,
  lostLimit: 3,
} as const;

export type SimStatus =
  | "idle"
  | "running"
  | "done"
  | "lost"
  | "out"
  | "timeout"
  | "stopped";

export interface SimState {
  x: number;
  y: number;
  theta: number;
  wheelL: number;
  wheelR: number;
  time: number;
  progress: number;
  lastArc: number;
  lostTime: number;
  sensors: [number, number, number];
  status: SimStatus;
  lapTime: number | null;
}

export function sensorPositions(
  x: number,
  y: number,
  theta: number,
): [number, number][] {
  const fx = Math.cos(theta);
  const fy = Math.sin(theta);
  const rx = -fy;
  const ry = fx;
  const baseX = x + fx * ROBOT.sensorForward;
  const baseY = y + fy * ROBOT.sensorForward;
  const half = ROBOT.sensorSpread / 2;
  return [
    [baseX - rx * half, baseY - ry * half],
    [baseX, baseY],
    [baseX + rx * half, baseY + ry * half],
  ];
}

export class LineFollowerSim {
  track: Track;
  state: SimState;
  trail: { x: number; y: number }[] = [];
  private targetL = 0;
  private targetR = 0;
  private trailClock = 0;

  constructor(track: Track = buildTrack()) {
    this.track = track;
    this.state = this.freshState();
  }

  freshState(): SimState {
    const { start } = this.track;
    const state: SimState = {
      x: start.x,
      y: start.y,
      theta: start.theta,
      wheelL: 0,
      wheelR: 0,
      time: 0,
      progress: 0,
      lastArc: 0,
      lostTime: 0,
      sensors: [0, 1, 0],
      status: "idle",
      lapTime: null,
    };
    state.sensors = this.readLineAt(state);
    return state;
  }

  reset() {
    this.state = this.freshState();
    this.trail = [];
    this.targetL = 0;
    this.targetR = 0;
    this.trailClock = 0;
  }

  start() {
    this.reset();
    this.state.status = "running";
  }

  abort(status: SimStatus) {
    if (this.state.status === "running") this.state.status = status;
  }

  setMotors(left: number, right: number) {
    const clamp = (v: number) => Math.max(-100, Math.min(100, v));
    this.targetL = clamp(Number.isFinite(left) ? left : 0);
    this.targetR = clamp(Number.isFinite(right) ? right : 0);
  }

  private readLineAt(s: SimState): [number, number, number] {
    const pts = this.track.points;
    const n = pts.length;
    const half = this.track.lineWidth / 2;
    const positions = sensorPositions(s.x, s.y, s.theta);

    return positions.map(([px, py]) => {
      let best = Infinity;
      for (let i = 0; i < n; i++) {
        const a = pts[i];
        const b = pts[(i + 1) % n];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const len2 = dx * dx + dy * dy || 1;
        let t = ((px - a.x) * dx + (py - a.y) * dy) / len2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const qx = a.x + dx * t;
        const qy = a.y + dy * t;
        const d2 = (px - qx) * (px - qx) + (py - qy) * (py - qy);
        if (d2 < best) best = d2;
      }
      return Math.sqrt(best) <= half ? 1 : 0;
    }) as [number, number, number];
  }

  readLine(): [number, number, number] {
    return this.readLineAt(this.state);
  }

  getPose(): { x: number; y: number; theta: number } {
    const s = this.state;
    return { x: s.x, y: s.y, theta: s.theta };
  }

  step(dt: number) {
    const s = this.state;
    if (s.status !== "running") return;

    const maxV = ROBOT.maxWheelSpeed;
    const tl = (this.targetL / 100) * maxV;
    const tr = (this.targetR / 100) * maxV;
    const maxDelta = ROBOT.accel * dt;
    const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v));

    s.wheelL += clamp(tl - s.wheelL, maxDelta);
    s.wheelR += clamp(tr - s.wheelR, maxDelta);

    const v = (s.wheelL + s.wheelR) / 2;
    const omega = (s.wheelL - s.wheelR) / ROBOT.wheelBase;
    const midTheta = s.theta + (omega * dt) / 2;

    s.x += v * Math.cos(midTheta) * dt;
    s.y += v * Math.sin(midTheta) * dt;
    s.theta += omega * dt;
    s.time += dt;

    s.sensors = this.readLineAt(s);

    const track = this.track;
    const L = track.length;
    const near = nearestOnTrack(track, s.x, s.y);
    let ds = near.s - s.lastArc;
    if (ds > L / 2) ds -= L;
    else if (ds < -L / 2) ds += L;
    s.progress += ds;
    s.lastArc = near.s;

    this.trailClock += dt;
    if (this.trailClock >= 0.045) {
      this.trailClock = 0;
      this.trail.push({ x: s.x, y: s.y });
      if (this.trail.length > 520) this.trail.shift();
    }

    if (s.progress >= L) {
      s.status = "done";
      s.lapTime = s.time;
      return;
    }

    if (s.sensors[0] || s.sensors[1] || s.sensors[2]) s.lostTime = 0;
    else s.lostTime += dt;

    if (s.lostTime > ROBOT.lostLimit) {
      s.status = "lost";
      return;
    }

    if (s.x < 0 || s.x > track.width || s.y < 0 || s.y > track.height) {
      s.status = "out";
      return;
    }

    if (s.time >= ROBOT.maxTime) {
      s.status = "timeout";
    }
  }
}

export type { TrackPoint };
