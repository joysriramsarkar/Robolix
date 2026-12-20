import {
  PART_SPECS,
  clampPartToBounds,
  createPart,
  type Part,
  type PartProps,
  type PartType,
  type Wire,
} from "./parts.ts";
import type { CircuitResult } from "./simulate.ts";

export type GoalKind = "led" | "servo" | "buzzer";

export interface TemplatePart {
  key: string;
  type: PartType;
  fx: number; // 0–1 position across the free board width
  fy: number; // 0–1 position across the free board height
  props?: Partial<PartProps>;
}

export interface TemplateWire {
  a: [key: string, pinId: string];
  b: [key: string, pinId: string];
}

export interface CircuitTemplate {
  id: string;
  title: string;
  goal: string | null;
  goalKind: GoalKind | null;
  steps: string[];
  parts: TemplatePart[];
  solution: TemplateWire[];
}

export const TEMPLATES: CircuitTemplate[] = [
  {
    id: "blank",
    title: "খালি বোর্ড",
    goal: null,
    goalKind: null,
    steps: ["নিচের যন্ত্রাংশ থেকে যেকোনোটা যোগ করো", "যন্ত্রাংশ ধরে ধরে বোর্ডে সাজাও", "এক পিন থেকে আরেক পিনে তার টানো"],
    parts: [{ key: "uno", type: "arduino", fx: 0.04, fy: 0.08 }],
    solution: [],
  },
  {
    id: "led-basic",
    title: "LED জ্বালাও",
    goal: "D13 থেকে রেজিস্টর হয়ে LED-এর A পায়, আর LED-এর K পা থেকে GND-এ তার লাগাও।",
    goalKind: "led",
    steps: ["D13 → রেজিস্টরের পা ১", "রেজিস্টরের পা ২ → LED-এর A", "LED-এর K → GND"],
    parts: [
      { key: "uno", type: "arduino", fx: 0.04, fy: 0.06 },
      { key: "r1", type: "resistor", fx: 0.55, fy: 0.42 },
      { key: "led1", type: "led", fx: 0.15, fy: 0.74, props: { color: "#ff5d4d" } },
    ],
    solution: [
      { a: ["uno", "D13"], b: ["r1", "1"] },
      { a: ["r1", "2"], b: ["led1", "A"] },
      { a: ["led1", "K"], b: ["uno", "GND"] },
    ],
  },
  {
    id: "button-led",
    title: "বাটনে LED",
    goal: "৫V থেকে বাটন হয়ে রেজিস্টর আর LED-এ তার লাগাও — বাটনে চাপ দিলে LED জ্বলবে, ছাড়লে নিভবে।",
    goalKind: "led",
    steps: ["5V → বাটনের পা ১", "বাটনের পা ২ → রেজিস্টরের পা ১", "রেজিস্টরের পা ২ → LED-এর A", "LED-এর K → GND", "বাটনে চাপ দিয়ে দেখো"],
    parts: [
      { key: "uno", type: "arduino", fx: 0.04, fy: 0.06 },
      { key: "btn1", type: "button", fx: 0.62, fy: 0.3 },
      { key: "r1", type: "resistor", fx: 0.55, fy: 0.52 },
      { key: "led1", type: "led", fx: 0.15, fy: 0.76, props: { color: "#4ade80" } },
    ],
    solution: [
      { a: ["uno", "5V"], b: ["btn1", "1"] },
      { a: ["btn1", "2"], b: ["r1", "1"] },
      { a: ["r1", "2"], b: ["led1", "A"] },
      { a: ["led1", "K"], b: ["uno", "GND"] },
    ],
  },
  {
    id: "servo-sweep",
    title: "সার্ভো ঘোরাও",
    goal: "সার্ভোর VCC → 5V, GND → GND আর SIG → D9-এ তার লাগাও; তারপর কোণ বদলে ঘুরতে দেখো।",
    goalKind: "servo",
    steps: ["5V → সার্ভোর VCC", "GND → সার্ভোর GND", "D9 → সার্ভোর SIG", "সার্ভো সিলেক্ট করে কোণ বদলাও"],
    parts: [
      { key: "uno", type: "arduino", fx: 0.04, fy: 0.06 },
      { key: "sv1", type: "servo", fx: 0.5, fy: 0.6, props: { angle: 40 } },
    ],
    solution: [
      { a: ["uno", "5V"], b: ["sv1", "VCC"] },
      { a: ["uno", "GND"], b: ["sv1", "GND"] },
      { a: ["uno", "D9"], b: ["sv1", "SIG"] },
    ],
  },
  {
    id: "buzzer",
    title: "বাজার বাজাও",
    goal: "D13 → বাজারের + পিনে আর GND → − পিনে তার লাগাও।",
    goalKind: "buzzer",
    steps: ["D13 → বাজারের +", "GND → বাজারের −"],
    parts: [
      { key: "uno", type: "arduino", fx: 0.04, fy: 0.06 },
      { key: "bz1", type: "buzzer", fx: 0.42, fy: 0.66 },
    ],
    solution: [
      { a: ["uno", "D13"], b: ["bz1", "+"] },
      { a: ["uno", "GND"], b: ["bz1", "−"] },
    ],
  },
];

export function hasTemplate(id: string): boolean {
  return TEMPLATES.some((t) => t.id === id);
}

export function getTemplate(id: string): CircuitTemplate {
  return TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0];
}

export interface BuiltCircuit {
  parts: Part[];
  wires: Wire[];
}

export function instantiateTemplate(template: CircuitTemplate, boardW: number, boardH: number): BuiltCircuit {
  const parts: Part[] = template.parts.map((tp) => {
    const spec = PART_SPECS[tp.type];
    const x = tp.fx * Math.max(0, boardW - spec.w);
    const y = tp.fy * Math.max(0, boardH - spec.h);
    const part = createPart(tp.type, x, y, `${template.id}-${tp.key}`);
    part.props = { ...part.props, ...tp.props };
    return clampPartToBounds(part, boardW, boardH);
  });
  const wires: Wire[] = template.solution.map((tw, index) => ({
    id: `${template.id}-w${index + 1}`,
    a: { partId: `${template.id}-${tw.a[0]}`, pinId: tw.a[1] },
    b: { partId: `${template.id}-${tw.b[0]}`, pinId: tw.b[1] },
  }));
  return { parts, wires };
}

export function checkGoal(template: CircuitTemplate, result: CircuitResult): boolean {
  if (!template.goalKind) return false;
  if (template.goalKind === "led") {
    return Object.values(result.leds).some((led) => led.state === "lit" || led.state === "dim");
  }
  if (template.goalKind === "servo") {
    return Object.values(result.servos).some((servo) => servo.state === "running");
  }
  return Object.values(result.buzzers).some((buzzer) => buzzer.state === "on");
}
