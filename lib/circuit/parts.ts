export type PartType = "arduino" | "led" | "resistor" | "button" | "servo" | "buzzer";

export type Rotation = 0 | 90 | 180 | 270;

export interface PartProps {
  color: string; // LED body colour
  ohms: number; // resistor value
  pressed: boolean; // push button state
  angle: number; // servo horn angle, 0–180
  d13: boolean; // Arduino D13 HIGH?
  d9: boolean; // Arduino D9 (PWM) HIGH?
}

export interface Part {
  id: string;
  type: PartType;
  x: number;
  y: number;
  rot: Rotation;
  props: PartProps;
}

export interface PinRef {
  partId: string;
  pinId: string;
}

export interface Wire {
  id: string;
  a: PinRef;
  b: PinRef;
}

export interface PinSpec {
  id: string;
  label: string;
  // offset from the part's top-left corner, unrotated
  dx: number;
  dy: number;
  role: "power" | "ground" | "gpio" | "pin";
}

export interface PartSpec {
  type: PartType;
  name: string;
  blurb: string;
  w: number;
  h: number;
  pins: PinSpec[];
}

export const LED_COLORS: { id: string; name: string; on: string }[] = [
  { id: "#ff5d4d", name: "লাল", on: "#ffb3a8" },
  { id: "#4ade80", name: "সবুজ", on: "#a7f3c4" },
  { id: "#5fd4ea", name: "নীল", on: "#b3ecf7" },
  { id: "#ffc857", name: "হলুদ", on: "#ffe6a3" },
  { id: "#f4f8fd", name: "সাদা", on: "#ffffff" },
];

export const RESISTOR_PRESETS = [100, 220, 330, 1000, 10000];

export const PART_SPECS: Record<PartType, PartSpec> = {
  arduino: {
    type: "arduino",
    name: "Arduino UNO",
    blurb: "বোর্ড — 5V বিদ্যুৎ দেয়, D13/D9 পিন চালু-বন্ধ করা যায়।",
    w: 176,
    h: 112,
    pins: [
      { id: "5V", label: "5V", dx: 0, dy: 36, role: "power" },
      { id: "GND", label: "GND", dx: 0, dy: 78, role: "ground" },
      { id: "D13", label: "D13", dx: 176, dy: 36, role: "gpio" },
      { id: "D9", label: "D9", dx: 176, dy: 78, role: "gpio" },
    ],
  },
  led: {
    type: "led",
    name: "LED",
    blurb: "বাতি — লম্বা পা (A) দিয়ে কারেন্ট ঢুকে ছোট পা (K) দিয়ে বেরোয়।",
    w: 64,
    h: 64,
    pins: [
      { id: "A", label: "A", dx: 0, dy: 44, role: "pin" },
      { id: "K", label: "K", dx: 64, dy: 44, role: "pin" },
    ],
  },
  resistor: {
    type: "resistor",
    name: "রেজিস্টর",
    blurb: "কারেন্ট আটকায় — LED-এর সিরিজে ২২০Ω নিরাপদ।",
    w: 104,
    h: 34,
    pins: [
      { id: "1", label: "১", dx: 0, dy: 17, role: "pin" },
      { id: "2", label: "২", dx: 104, dy: 17, role: "pin" },
    ],
  },
  button: {
    type: "button",
    name: "বাটন",
    blurb: "চাপলে দুই পাশ যুক্ত হয়, ছেড়ে দিলে বিচ্ছিন্ন।",
    w: 72,
    h: 48,
    pins: [
      { id: "1", label: "১", dx: 0, dy: 24, role: "pin" },
      { id: "2", label: "২", dx: 72, dy: 24, role: "pin" },
    ],
  },
  servo: {
    type: "servo",
    name: "সার্ভো মোটর",
    blurb: "নির্দিষ্ট কোণে ঘোরে — VCC, GND আর সিগন্যাল লাগে।",
    w: 96,
    h: 84,
    pins: [
      { id: "GND", label: "GND", dx: 20, dy: 84, role: "ground" },
      { id: "VCC", label: "VCC", dx: 48, dy: 84, role: "power" },
      { id: "SIG", label: "SIG", dx: 76, dy: 84, role: "pin" },
    ],
  },
  buzzer: {
    type: "buzzer",
    name: "বাজার",
    blurb: "শব্দ করে — + পিনে বিদ্যুৎ, − পিনে GND।",
    w: 64,
    h: 60,
    pins: [
      { id: "+", label: "+", dx: 0, dy: 30, role: "pin" },
      { id: "−", label: "−", dx: 64, dy: 30, role: "pin" },
    ],
  },
};

export const PART_ORDER: PartType[] = ["arduino", "led", "resistor", "button", "servo", "buzzer"];

export const DEFAULT_PROPS: PartProps = {
  color: LED_COLORS[0].id,
  ohms: 220,
  pressed: false,
  angle: 90,
  d13: true,
  d9: true,
};

export function createPart(type: PartType, x: number, y: number, id?: string): Part {
  return {
    id: id ?? `${type}-${Math.random().toString(36).slice(2, 8)}`,
    type,
    x: Math.round(x),
    y: Math.round(y),
    rot: 0,
    props: { ...DEFAULT_PROPS },
  };
}

export function partCenter(part: Part): { x: number; y: number } {
  const spec = PART_SPECS[part.type];
  return { x: part.x + spec.w / 2, y: part.y + spec.h / 2 };
}

function rotateOffset(dx: number, dy: number, rot: Rotation): { x: number; y: number } {
  switch (rot) {
    case 90:
      return { x: -dy, y: dx };
    case 180:
      return { x: -dx, y: -dy };
    case 270:
      return { x: dy, y: -dx };
    default:
      return { x: dx, y: dy };
  }
}

/** Pin position in board coordinates, rotation applied. */
export function pinPos(part: Part, pinId: string): { x: number; y: number } {
  const spec = PART_SPECS[part.type];
  const pin = spec.pins.find((p) => p.id === pinId);
  if (!pin) return { x: part.x, y: part.y };
  const center = partCenter(part);
  const local = rotateOffset(pin.dx - spec.w / 2, pin.dy - spec.h / 2, part.rot);
  return { x: center.x + local.x, y: center.y + local.y };
}

export function pinKey(pin: PinRef): string {
  return `${pin.partId}:${pin.pinId}`;
}

export function partById(parts: Part[], id: string): Part | undefined {
  return parts.find((p) => p.id === id);
}

export function clampPartToBounds(part: Part, w: number, h: number): Part {
  const spec = PART_SPECS[part.type];
  // rotated 90/270 swaps the bounding box
  const swap = part.rot === 90 || part.rot === 270;
  const bw = swap ? spec.h : spec.w;
  const bh = swap ? spec.w : spec.h;
  return {
    ...part,
    x: Math.round(Math.min(Math.max(part.x, 8), Math.max(8, w - bw - 8))),
    y: Math.round(Math.min(Math.max(part.y, 8), Math.max(8, h - bh - 8))),
  };
}
