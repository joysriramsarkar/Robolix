import type { LineFollowerSim } from "./robot.ts";
import { pointAt, type Track } from "./track.ts";

const COLORS = {
  floor: "#08101a",
  grid: "rgba(104, 138, 180, 0.07)",
  kerb: "#1b2c46",
  road: "#0d1727",
  lineGlow: "rgba(200, 242, 90, 0.10)",
  line: "#e9f2fc",
  signal: "#c8f25a",
  aqua: "#5fd4ea",
  body: "#16273f",
  bodyStroke: "#46658f",
  plate: "#1d3352",
  wheel: "#30496c",
  wheelOff: "#22344d",
  text: "#93a6be",
};

function closedPath(ctx: CanvasRenderingContext2D, track: Track) {
  const pts = track.points;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.closePath();
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawFinishLine(ctx: CanvasRenderingContext2D, track: Track) {
  const gate = pointAt(track, 0);
  const perpX = -Math.sin(gate.theta);
  const perpY = Math.cos(gate.theta);
  const halfSpan = 46;
  const cells = 8;
  const cell = (halfSpan * 2) / cells;
  const thickness = 11;

  ctx.save();
  ctx.translate(gate.x, gate.y);
  ctx.rotate(gate.theta);
  for (let i = 0; i < cells; i++) {
    const y = -halfSpan + i * cell;
    ctx.fillStyle = i % 2 === 0 ? COLORS.signal : "#0b1422";
    ctx.fillRect(-thickness / 2, y, thickness, cell);
  }
  ctx.restore();

  const labelX = gate.x - perpX * 62 - Math.cos(gate.theta) * 34;
  const labelY = gate.y - perpY * 62 - Math.sin(gate.theta) * 34;
  ctx.save();
  ctx.fillStyle = COLORS.text;
  ctx.font = "600 13px 'JetBrains Mono', monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("START · FINISH", labelX, labelY);
  ctx.restore();
}

export function renderSim(ctx: CanvasRenderingContext2D, sim: LineFollowerSim) {
  const track = sim.track;
  const W = track.width;
  const H = track.height;
  const s = sim.state;

  ctx.fillStyle = COLORS.floor;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = COLORS.grid;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 50; x < W; x += 50) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
  }
  for (let y = 50; y < H; y += 50) {
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
  }
  ctx.stroke();

  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  closedPath(ctx, track);
  ctx.strokeStyle = COLORS.kerb;
  ctx.lineWidth = 90;
  ctx.stroke();

  closedPath(ctx, track);
  ctx.strokeStyle = COLORS.road;
  ctx.lineWidth = 82;
  ctx.stroke();

  closedPath(ctx, track);
  ctx.strokeStyle = COLORS.lineGlow;
  ctx.lineWidth = track.lineWidth + 26;
  ctx.stroke();

  closedPath(ctx, track);
  ctx.strokeStyle = COLORS.line;
  ctx.lineWidth = track.lineWidth;
  ctx.stroke();

  drawFinishLine(ctx, track);

  if (sim.trail.length > 1) {
    ctx.beginPath();
    ctx.moveTo(sim.trail[0].x, sim.trail[0].y);
    for (let i = 1; i < sim.trail.length; i++) {
      ctx.lineTo(sim.trail[i].x, sim.trail[i].y);
    }
    ctx.strokeStyle = "rgba(95, 212, 234, 0.42)";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
  }

  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.rotate(s.theta);

  ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
  ctx.beginPath();
  ctx.ellipse(2, 5, 36, 28, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = COLORS.wheel;
  roundRect(ctx, -19, -29, 38, 11, 4);
  ctx.fill();
  roundRect(ctx, -19, 18, 38, 11, 4);
  ctx.fill();

  ctx.fillStyle = COLORS.body;
  ctx.strokeStyle = COLORS.bodyStroke;
  ctx.lineWidth = 2;
  roundRect(ctx, -33, -21, 60, 42, 11);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = COLORS.plate;
  roundRect(ctx, -24, -13, 40, 26, 7);
  ctx.fill();

  ctx.strokeStyle = COLORS.aqua;
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(2, 0);
  ctx.lineTo(18, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(12, -6);
  ctx.lineTo(19, 0);
  ctx.lineTo(12, 6);
  ctx.stroke();

  ctx.fillStyle = "#0b1422";
  ctx.strokeStyle = "#2b3d57";
  ctx.lineWidth = 2;
  roundRect(ctx, 33, -26, 10, 52, 4);
  ctx.fill();
  ctx.stroke();

  const sensorY = [-22, 0, 22];
  for (let i = 0; i < 3; i++) {
    const on = s.sensors[i] === 1;
    if (on) {
      ctx.fillStyle = "rgba(200, 242, 90, 0.28)";
      ctx.beginPath();
      ctx.arc(38, sensorY[i], 7.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = on ? COLORS.signal : COLORS.wheelOff;
    ctx.beginPath();
    ctx.arc(38, sensorY[i], 3.8, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
