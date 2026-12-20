import {
  PART_SPECS,
  partById,
  pinKey,
  type Part,
  type PinRef,
  type Wire,
} from "./parts.ts";

export type LedStatus = "lit" | "dim" | "burned" | "off" | "reversed";

export interface LedState {
  state: LedStatus;
  brightness: number;
  currentMa: number;
}

export interface ServoState {
  state: "running" | "idle" | "unpowered";
  angle: number;
}

export interface BuzzerState {
  state: "on" | "off";
}

export type IssueSeverity = "error" | "warn" | "info";

export interface CircuitIssue {
  severity: IssueSeverity;
  message: string;
  partId?: string;
}

export type WireRole = "power" | "ground" | "signal" | "plain";

export type CircuitStatus = "empty" | "working" | "incomplete" | "problem";

export interface CircuitResult {
  leds: Record<string, LedState>;
  servos: Record<string, ServoState>;
  buzzers: Record<string, BuzzerState>;
  wireRoles: Record<string, WireRole>;
  issues: CircuitIssue[];
  status: CircuitStatus;
  activeParts: string[];
}

const SUPPLY_V = 5;
const LED_DROP_V = 2;
const LED_MAX_A = 0.03; // above ~30 mA the LED is treated as burnt
const LED_FULL_A = 0.018;
const LED_DIM_A = 0.002;

interface NetInfo {
  has5V: boolean;
  hasGND: boolean;
  digital: { pinId: "D13" | "D9"; high: boolean }[];
}

type Edge =
  | { kind: "resistor"; partId: string; to: string; ohms: number }
  | { kind: "led"; partId: string; to: string };

class UnionFind {
  private parent = new Map<string, string>();

  find(key: string): string {
    let root: string = key;
    for (;;) {
      const parent: string | undefined = this.parent.get(root);
      if (parent === undefined || parent === root) break;
      root = parent;
    }
    this.parent.set(root, root);
    let cursor: string = key;
    while (cursor !== root) {
      const next: string | undefined = this.parent.get(cursor);
      this.parent.set(cursor, root);
      if (next === undefined || next === cursor) break;
      cursor = next;
    }
    return root;
  }

  union(a: string, b: string): void {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra !== rb) this.parent.set(ra, rb);
  }
}

interface Path {
  ohms: number;
  leds: string[];
}

export function simulateCircuit(parts: Part[], wires: Wire[]): CircuitResult {
  const leds: Record<string, LedState> = {};
  const servos: Record<string, ServoState> = {};
  const buzzers: Record<string, BuzzerState> = {};
  const wireRoles: Record<string, WireRole> = {};
  const issues: CircuitIssue[] = [];
  const seenIssues = new Set<string>();

  const addIssue = (severity: IssueSeverity, message: string, partId?: string) => {
    const key = `${severity}:${message}:${partId ?? ""}`;
    if (seenIssues.has(key)) return;
    seenIssues.add(key);
    issues.push({ severity, message, partId });
  };

  const uf = new UnionFind();
  const knownPins = new Set<string>();
  for (const part of parts) {
    for (const pin of PART_SPECS[part.type].pins) {
      knownPins.add(pinKey({ partId: part.id, pinId: pin.id }));
    }
  }

  for (const wire of wires) {
    const ka = pinKey(wire.a);
    const kb = pinKey(wire.b);
    if (!knownPins.has(ka) || !knownPins.has(kb)) continue;
    uf.union(ka, kb);
  }

  // a pressed push button joins its two terminals
  for (const part of parts) {
    if (part.type === "button" && part.props.pressed) {
      uf.union(pinKey({ partId: part.id, pinId: "1" }), pinKey({ partId: part.id, pinId: "2" }));
    }
  }

  const rootOf = (pin: PinRef): string => uf.find(pinKey(pin));

  const nets = new Map<string, NetInfo>();
  const info = (root: string): NetInfo => {
    let net = nets.get(root);
    if (!net) {
      net = { has5V: false, hasGND: false, digital: [] };
      nets.set(root, net);
    }
    return net;
  };
  for (const key of knownPins) {
    info(uf.find(key));
  }

  const sources = new Map<string, { label: string }>();
  for (const part of parts) {
    if (part.type !== "arduino") continue;
    info(rootOf({ partId: part.id, pinId: "5V" })).has5V = true;
    info(rootOf({ partId: part.id, pinId: "GND" })).hasGND = true;
    info(rootOf({ partId: part.id, pinId: "D13" })).digital.push({
      pinId: "D13",
      high: part.props.d13,
    });
    info(rootOf({ partId: part.id, pinId: "D9" })).digital.push({
      pinId: "D9",
      high: part.props.d9,
    });
  }

  const gndRoots = new Set<string>();
  for (const [root, net] of nets) {
    if (net.hasGND) gndRoots.add(root);
    if (net.has5V) sources.set(root, { label: "5V" });
  }
  for (const [root, net] of nets) {
    if (sources.has(root)) continue;
    const high = net.digital.find((d) => d.high);
    if (high) sources.set(root, { label: high.pinId });
  }

  const adjacency = new Map<string, Edge[]>();
  const resistorLinks: [string, string][] = [];
  const pushEdge = (from: string, edge: Edge) => {
    const list = adjacency.get(from);
    if (list) list.push(edge);
    else adjacency.set(from, [edge]);
  };

  for (const part of parts) {
    if (part.type === "resistor") {
      const r1 = rootOf({ partId: part.id, pinId: "1" });
      const r2 = rootOf({ partId: part.id, pinId: "2" });
      if (r1 === r2) continue;
      const ohms = Math.max(1, part.props.ohms);
      pushEdge(r1, { kind: "resistor", partId: part.id, to: r2, ohms });
      pushEdge(r2, { kind: "resistor", partId: part.id, to: r1, ohms });
      resistorLinks.push([r1, r2]);
    } else if (part.type === "led") {
      const anode = rootOf({ partId: part.id, pinId: "A" });
      const cathode = rootOf({ partId: part.id, pinId: "K" });
      if (anode === cathode) continue;
      pushEdge(anode, { kind: "led", partId: part.id, to: cathode });
    }
  }

  const ledParts = parts.filter((p) => p.type === "led");
  for (const part of ledParts) {
    leds[part.id] = { state: "off", brightness: 0, currentMa: 0 };
  }

  const applyLed = (partId: string, state: LedStatus, brightness: number, currentMa: number) => {
    const current = leds[partId];
    if (!current) return;
    if (current.state === "burned" && state !== "burned") return;
    if (state === "burned") {
      leds[partId] = { state, brightness: 0, currentMa };
      return;
    }
    if (current.state === "lit" && state !== "lit") return;
    if (brightness >= current.brightness) {
      leds[partId] = { state, brightness, currentMa };
    }
  };

  // find every simple path from each source net to ground through resistors and LEDs
  for (const [sourceRoot, source] of sources) {
    if (gndRoots.has(sourceRoot)) {
      addIssue(
        "error",
        `শর্ট সার্কিট — ${source.label} সরাসরি GND-তে যুক্ত। তার খুলে ফেলো, নইলে ব্যাটারি/বোর্ড গরম হবে।`,
      );
      continue;
    }

    const paths: Path[] = [];
    const visited = new Set<string>([sourceRoot]);
    const ledsOnPath: string[] = [];

    const walk = (net: string, ohms: number) => {
      const edges = adjacency.get(net);
      if (!edges) return;
      for (const edge of edges) {
        if (visited.has(edge.to)) continue;
        if (edge.kind === "led") {
          ledsOnPath.push(edge.partId);
          if (gndRoots.has(edge.to)) {
            paths.push({ ohms, leds: [...ledsOnPath] });
          } else {
            visited.add(edge.to);
            walk(edge.to, ohms);
            visited.delete(edge.to);
          }
          ledsOnPath.pop();
        } else {
          const nextOhms = ohms + edge.ohms;
          if (gndRoots.has(edge.to)) {
            paths.push({ ohms: nextOhms, leds: [...ledsOnPath] });
          } else {
            visited.add(edge.to);
            walk(edge.to, nextOhms);
            visited.delete(edge.to);
          }
        }
      }
    };
    walk(sourceRoot, 0);

    for (const path of paths) {
      if (path.leds.length === 0) continue; // resistor straight across the supply
      if (path.ohms <= 0) {
        for (const ledId of path.leds) {
          applyLed(ledId, "burned", 0, 0);
          addIssue(
            "error",
            "রেজিস্টর ছাড়া LED — ২২০Ω রেজিস্টর সিরিজে লাগাও, নইলে LED পুড়ে যাবে।",
            ledId,
          );
        }
        continue;
      }
      const drop = LED_DROP_V * path.leds.length;
      const currentA = Math.max(0, SUPPLY_V - drop) / path.ohms;
      const currentMa = currentA * 1000;
      for (const ledId of path.leds) {
        if (currentA > LED_MAX_A) {
          applyLed(ledId, "burned", 0, currentMa);
          addIssue(
            "error",
            `কারেন্ট অনেক বেশি (${Math.round(currentMa)} mA) — ${path.ohms}Ω রোধে LED পুড়ে যাবে। ২২০Ω–৩৩০Ω ব্যবহার করো।`,
            ledId,
          );
        } else if (currentA < LED_DIM_A) {
          applyLed(ledId, "dim", Math.max(0.2, currentA / LED_FULL_A), currentMa);
          addIssue(
            "info",
            `LED খুব ম্লান (${Math.round(currentMa * 10) / 10} mA) — রেজিস্টরের মান কমাও, ২২০Ω–৩৩০Ω ভালো।`,
            ledId,
          );
        } else {
          applyLed(ledId, "lit", Math.min(1, currentA / LED_FULL_A), currentMa);
        }
      }
    }
  }

  // reachability through resistors only, to spot reversed LEDs and LOW pins
  const reach = (start: Iterable<string>): Set<string> => {
    const seen = new Set<string>(start);
    const queue = [...seen];
    while (queue.length) {
      const net = queue.shift() as string;
      for (const [a, b] of resistorLinks) {
        const next = a === net ? b : b === net ? a : null;
        if (next !== null && !seen.has(next)) {
          seen.add(next);
          queue.push(next);
        }
      }
    }
    return seen;
  };
  const sourceReach = reach(sources.keys());
  const gndReach = reach(gndRoots);
  const lowDigitalNets = new Map<string, string>();
  for (const [root, net] of nets) {
    const low = net.digital.find((d) => !d.high);
    if (low) lowDigitalNets.set(root, low.pinId);
  }
  const lowReach = reach(lowDigitalNets.keys());

  for (const part of ledParts) {
    const state = leds[part.id];
    if (!state || state.state !== "off") continue;
    const anode = rootOf({ partId: part.id, pinId: "A" });
    const cathode = rootOf({ partId: part.id, pinId: "K" });
    if (anode === cathode) continue;
    if (sourceReach.has(cathode) && gndReach.has(anode)) {
      leds[part.id] = { state: "reversed", brightness: 0, currentMa: 0 };
      addIssue(
        "warn",
        "LED উল্টো লাগানো — লম্বা পা (A) বিদ্যুতের দিকে আর ছোট পা (K) GND-এর দিকে রাখো।",
        part.id,
      );
      continue;
    }
    if (gndReach.has(cathode) && lowReach.has(anode)) {
      for (const [root, pinId] of lowDigitalNets) {
        if (lowReach.has(root)) {
          addIssue("info", `${pinId} এখন LOW — HIGH করলে LED জ্বলবে।`, part.id);
          break;
        }
      }
    }
  }

  for (const part of parts) {
    if (part.type === "servo") {
      const vcc = info(rootOf({ partId: part.id, pinId: "VCC" }));
      const gnd = info(rootOf({ partId: part.id, pinId: "GND" }));
      const sig = info(rootOf({ partId: part.id, pinId: "SIG" }));
      const powered = vcc.has5V && gnd.hasGND;
      const driven = sig.digital.some((d) => d.high);
      if (powered && driven) {
        servos[part.id] = { state: "running", angle: part.props.angle };
      } else if (powered) {
        servos[part.id] = { state: "idle", angle: part.props.angle };
        addIssue("info", "সার্ভোর SIG পিন D9-এ (বা D13-এ) লাগাও — তখনই ঘুরবে।", part.id);
      } else {
        servos[part.id] = { state: "unpowered", angle: part.props.angle };
        addIssue("info", "সার্ভো চালাতে VCC → 5V আর GND → GND লাগাও।", part.id);
      }
    } else if (part.type === "buzzer") {
      const plus = info(rootOf({ partId: part.id, pinId: "+" }));
      const minus = info(rootOf({ partId: part.id, pinId: "−" }));
      const plusRoot = rootOf({ partId: part.id, pinId: "+" });
      const minusRoot = rootOf({ partId: part.id, pinId: "−" });
      const hasSupply = plus.has5V || plus.digital.some((d) => d.high);
      if (plusRoot !== minusRoot && hasSupply && minus.hasGND) {
        buzzers[part.id] = { state: "on" };
      } else {
        buzzers[part.id] = { state: "off" };
        if (hasSupply && !minus.hasGND && plusRoot !== minusRoot) {
          addIssue("info", "বাজারের − পিন GND-তে লাগাও।", part.id);
        }
      }
    }
  }

  for (const wire of wires) {
    const root = uf.find(pinKey(wire.a));
    if (!knownPins.has(pinKey(wire.a)) || !knownPins.has(pinKey(wire.b))) {
      wireRoles[wire.id] = "plain";
      continue;
    }
    const net = info(root);
    if (net.hasGND && !net.has5V) wireRoles[wire.id] = "ground";
    else if (net.has5V) wireRoles[wire.id] = "power";
    else if (net.digital.length > 0) wireRoles[wire.id] = "signal";
    else wireRoles[wire.id] = "plain";
  }

  const activeParts: string[] = [];
  for (const [id, state] of Object.entries(leds)) {
    if (state.state === "lit" || state.state === "dim") activeParts.push(id);
  }
  for (const [id, state] of Object.entries(servos)) {
    if (state.state === "running") activeParts.push(id);
  }
  for (const [id, state] of Object.entries(buzzers)) {
    if (state.state === "on") activeParts.push(id);
  }

  const hasError = issues.some((issue) => issue.severity === "error");
  const status: CircuitStatus =
    parts.length === 0
      ? "empty"
      : hasError
        ? "problem"
        : activeParts.length > 0
          ? "working"
          : "incomplete";

  return { leds, servos, buzzers, wireRoles, issues, status, activeParts };
}

export function pinOwner(parts: Part[], pin: PinRef): Part | undefined {
  return partById(parts, pin.partId);
}
