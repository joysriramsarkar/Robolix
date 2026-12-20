"use client";

import { useState, type ReactNode } from "react";
import {
  LED_COLORS,
  PART_SPECS,
  RESISTOR_PRESETS,
  type Part,
  type PartProps,
  type PinRef,
  type Wire,
} from "@/lib/circuit/parts";
import type { CircuitIssue, CircuitResult } from "@/lib/circuit/simulate";
import type { CircuitTemplate } from "@/lib/circuit/templates";
import { toBn } from "@/content/levels";

export type Selection = { kind: "part"; id: string } | { kind: "wire"; id: string } | null;

export function formatOhms(ohms: number): string {
  if (ohms >= 1000) {
    const k = ohms / 1000;
    return `${toBn(Number.isInteger(k) ? k : k.toFixed(1))}kΩ`;
  }
  return `${toBn(ohms)}Ω`;
}

export function describePin(parts: Part[], pin: PinRef): string {
  const part = parts.find((p) => p.id === pin.partId);
  if (!part) return pin.pinId;
  const spec = PART_SPECS[part.type];
  const pinSpec = spec.pins.find((p) => p.id === pin.pinId);
  return `${spec.name} · ${pinSpec?.label ?? pin.pinId}`;
}

const SEVERITY_STYLE: Record<CircuitIssue["severity"], { dot: string; text: string }> = {
  error: { dot: "bg-coral", text: "text-coral" },
  warn: { dot: "bg-amber", text: "text-amber" },
  info: { dot: "bg-aqua", text: "text-mist-200" },
};

const STATUS_LABEL: Record<CircuitResult["status"], { text: string; tone: string }> = {
  empty: { text: "বোর্ড খালি — যন্ত্রাংশ যোগ করো", tone: "text-mist-300" },
  incomplete: { text: "সংযোগ এখনো বাকি", tone: "text-amber" },
  working: { text: "সার্কিট কাজ করছে", tone: "text-signal" },
  problem: { text: "সার্কিটে সমস্যা আছে", tone: "text-coral" },
};

interface InspectorProps {
  selection: Selection;
  parts: Part[];
  wires: Wire[];
  sim: CircuitResult;
  armedPin: PinRef | null;
  onUpdateProps: (partId: string, patch: Partial<PartProps>) => void;
  onRotate: (partId: string) => void;
  onRemovePart: (partId: string) => void;
  onRemoveWire: (wireId: string) => void;
}

function ChipButton({
  active,
  onClick,
  children,
  label,
}: {
  active?: boolean;
  onClick: () => void;
  children: ReactNode;
  label?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={label}
      onClick={onClick}
      className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
        active
          ? "border-signal/70 bg-signal/15 text-signal"
          : "border-edge-strong bg-ink-850 text-mist-200 hover:border-mist-500"
      }`}
    >
      {children}
    </button>
  );
}

function LedReadout({ part, sim }: { part: Part; sim: CircuitResult }) {
  const led = sim.leds[part.id];
  if (!led) return null;
  const text =
    led.state === "lit"
      ? `জ্বলছে · প্রায় ${toBn(Math.round(led.currentMa * 10) / 10)} mA`
      : led.state === "dim"
        ? `খুব ম্লান · ${toBn(Math.round(led.currentMa * 10) / 10)} mA`
        : led.state === "burned"
          ? "পুড়ে গেছে — রোধ বাড়াও"
          : led.state === "reversed"
            ? "উল্টো লাগানো"
            : "বন্ধ";
  const tone =
    led.state === "lit"
      ? "text-signal"
      : led.state === "burned" || led.state === "reversed"
        ? "text-coral"
        : "text-mist-300";
  return <p className={`text-xs ${tone}`}>{text}</p>;
}

export function Inspector({
  selection,
  parts,
  wires,
  sim,
  armedPin,
  onUpdateProps,
  onRotate,
  onRemovePart,
  onRemoveWire,
}: InspectorProps) {
  if (selection?.kind === "wire") {
    const wire = wires.find((w) => w.id === selection.id);
    if (!wire) return null;
    return (
      <section aria-label="তার" className="rounded-2xl border border-edge bg-ink-900 p-4">
        <h3 className="text-sm font-semibold text-mist-50">তার</h3>
        <p className="mt-2 text-sm text-mist-200">
          {describePin(parts, wire.a)} <span className="text-signal">↔</span> {describePin(parts, wire.b)}
        </p>
        <p className="mt-2 text-xs text-mist-400">
          তারের রং নিজে থেকে বোঝায়: লাল = বিদ্যুৎ (5V), ধূসর = GND, হলুদ-সবুজ = সিগন্যাল পিন।
        </p>
        <button
          type="button"
          onClick={() => onRemoveWire(wire.id)}
          className="mt-3 w-full rounded-xl border border-coral/50 bg-coral/10 px-3 py-2 text-sm font-medium text-coral hover:bg-coral/20"
        >
          তার খুলে ফেলো
        </button>
      </section>
    );
  }

  if (selection?.kind === "part") {
    const part = parts.find((p) => p.id === selection.id);
    if (!part) return null;
    const spec = PART_SPECS[part.type];
    return (
      <section aria-label={`${spec.name} সেটিংস`} className="rounded-2xl border border-edge bg-ink-900 p-4">
        <h3 className="text-sm font-semibold text-mist-50">{spec.name}</h3>
        <p className="mt-1 text-xs leading-relaxed text-mist-300">{spec.blurb}</p>

        <div className="mt-3 space-y-3">
          {part.type === "arduino" && (
            <>
              {(
                [
                  { key: "d13", label: "D13 পিন" },
                  { key: "d9", label: "D9 পিন (PWM)" },
                ] as const
              ).map(({ key, label }) => {
                const high = part.props[key];
                return (
                  <div key={key} className="flex items-center justify-between gap-3">
                    <span className="text-sm text-mist-100">{label}</span>
                    <div className="flex rounded-full border border-edge-strong p-0.5">
                      <button
                        type="button"
                        aria-pressed={high}
                        onClick={() => onUpdateProps(part.id, { [key]: true })}
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          high ? "bg-signal text-ink-950" : "text-mist-300"
                        }`}
                      >
                        HIGH
                      </button>
                      <button
                        type="button"
                        aria-pressed={!high}
                        onClick={() => onUpdateProps(part.id, { [key]: false })}
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          !high ? "bg-ink-700 text-mist-100" : "text-mist-300"
                        }`}
                      >
                        LOW
                      </button>
                    </div>
                  </div>
                );
              })}
              <p className="text-xs text-mist-400">HIGH মানে ৫ ভোল্ট চলছে, LOW মানে বন্ধ।</p>
            </>
          )}

          {part.type === "led" && (
            <>
              <div>
                <span className="text-sm text-mist-100">রং</span>
                <div className="mt-2 flex gap-2">
                  {LED_COLORS.map((color) => (
                    <button
                      key={color.id}
                      type="button"
                      aria-label={`${color.name} LED`}
                      aria-pressed={part.props.color === color.id}
                      onClick={() => onUpdateProps(part.id, { color: color.id })}
                      className={`h-9 w-9 rounded-full border-2 ${
                        part.props.color === color.id ? "border-signal" : "border-edge-strong"
                      }`}
                      style={{ background: color.id }}
                    />
                  ))}
                </div>
              </div>
              <LedReadout part={part} sim={sim} />
              <p className="text-xs text-mist-400">২২০Ω রেজিস্টর সিরিজে দিলে ১৩–১৪ mA-তে নিরাপদে জ্বলে।</p>
            </>
          )}

          {part.type === "resistor" && (
            <>
              <div>
                <span className="text-sm text-mist-100">মান বেছে নাও</span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {RESISTOR_PRESETS.map((ohms) => (
                    <ChipButton
                      key={ohms}
                      active={part.props.ohms === ohms}
                      onClick={() => onUpdateProps(part.id, { ohms })}
                    >
                      {formatOhms(ohms)}
                    </ChipButton>
                  ))}
                </div>
              </div>
              <label className="block">
                <span className="text-xs text-mist-300">নিজের মান (Ω)</span>
                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={1000000}
                  step={10}
                  value={part.props.ohms}
                  onChange={(event) => {
                    const value = Math.round(Number(event.target.value));
                    if (Number.isFinite(value) && value >= 1) {
                      onUpdateProps(part.id, { ohms: Math.min(1000000, value) });
                    }
                  }}
                  className="mt-1 w-full rounded-xl border border-edge-strong bg-ink-850 px-3 py-2 font-mono text-sm text-mist-50 outline-none focus:border-signal"
                />
              </label>
            </>
          )}

          {part.type === "button" && (
            <>
              <button
                type="button"
                aria-pressed={part.props.pressed}
                onClick={() => onUpdateProps(part.id, { pressed: !part.props.pressed })}
                className={`w-full rounded-xl border px-3 py-2.5 text-sm font-semibold ${
                  part.props.pressed
                    ? "border-signal/70 bg-signal/15 text-signal"
                    : "border-edge-strong bg-ink-850 text-mist-100 hover:border-mist-500"
                }`}
              >
                {part.props.pressed ? "চাপা আছে — ছেড়ে দাও" : "চেপে ধরো"}
              </button>
              <p className="text-xs text-mist-400">চাপ দিলে দুই পা যুক্ত হয়, ছাড়লে সার্কিট বিচ্ছিন্ন।</p>
            </>
          )}

          {part.type === "servo" && (
            <>
              <label className="block">
                <span className="flex items-center justify-between text-sm text-mist-100">
                  কোণ <span className="font-mono text-signal">{toBn(part.props.angle)}°</span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={180}
                  step={5}
                  value={part.props.angle}
                  onChange={(event) => onUpdateProps(part.id, { angle: Number(event.target.value) })}
                  className="mt-2 w-full accent-[#c8f25a]"
                />
              </label>
              <p className="text-xs text-mist-400">
                {sim.servos[part.id]?.state === "running"
                  ? "সার্ভো চলছে — স্লাইডার সরালেই ঘুরবে।"
                  : "VCC → 5V, GND → GND আর SIG → D9 লাগালে ঘুরবে।"}
              </p>
            </>
          )}

          {part.type === "buzzer" && (
            <p className={`text-sm ${sim.buzzers[part.id]?.state === "on" ? "text-amber" : "text-mist-300"}`}>
              {sim.buzzers[part.id]?.state === "on" ? "বাজছে!" : "বন্ধ — + পিনে HIGH আর − পিনে GND লাগাও।"}
            </p>
          )}
        </div>

        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={() => onRotate(part.id)}
            className="flex-1 rounded-xl border border-edge-strong bg-ink-850 px-3 py-2 text-sm font-medium text-mist-100 hover:border-mist-500"
          >
            ঘোরাও ৯০°
          </button>
          <button
            type="button"
            onClick={() => onRemovePart(part.id)}
            className="flex-1 rounded-xl border border-coral/50 bg-coral/10 px-3 py-2 text-sm font-medium text-coral hover:bg-coral/20"
          >
            অপসারণ
          </button>
        </div>
      </section>
    );
  }

  return (
    <section aria-label="নির্দেশনা" className="rounded-2xl border border-edge bg-ink-900 p-4">
      <h3 className="text-sm font-semibold text-mist-50">খেলার নিয়ম</h3>
      {armedPin ? (
        <p className="mt-2 rounded-xl border border-signal/50 bg-signal/10 px-3 py-2 text-sm text-signal">
          পিন আটকে আছে ({describePin(parts, armedPin)}) — এখন অন্য যেকোনো পিনে চাপ দাও, তার জুড়ে যাবে।
        </p>
      ) : (
        <ol className="mt-2 space-y-1.5 text-sm leading-relaxed text-mist-200">
          <li>১. উপরের যন্ত্রাংশে চাপ দিলে বোর্ডে যোগ হবে।</li>
          <li>২. যন্ত্রাংশ ধরে টেনে যেখানে খুশি সরাও।</li>
          <li>৩. এক পিন থেকে অন্য পিনে আঙুল টেনে তার লাগাও; শুধু চেপে ছাড়লে পিন আটকে থাকে, তারপর অন্য পিনে চাপলেই তার জুড়বে।</li>
          <li>৪. যেকোনো যন্ত্রাংশ বা তারে চাপ দিলে এখানে তার মান, রং, কোণ বদলানো যাবে।</li>
          <li>৫. সিলেক্ট করা জিনিস ডিলিট করতে কীবোর্ডের Delete চাপো।</li>
        </ol>
      )}
    </section>
  );
}

interface StatusPanelProps {
  template: CircuitTemplate;
  sim: CircuitResult;
  solved: boolean;
  onApplySolution: () => void;
  onReset: () => void;
}

export function StatusPanel({ template, sim, solved, onApplySolution, onReset }: StatusPanelProps) {
  const [showSteps, setShowSteps] = useState(false);
  const status = STATUS_LABEL[sim.status];
  const readouts: string[] = [];
  for (const led of Object.values(sim.leds)) {
    if (led.state === "lit") readouts.push(`LED জ্বলছে · ${toBn(Math.round(led.currentMa * 10) / 10)} mA`);
    if (led.state === "dim") readouts.push("LED খুব ম্লান");
  }
  for (const servo of Object.values(sim.servos)) {
    if (servo.state === "running") readouts.push(`সার্ভো ${toBn(servo.angle)}° কোণে`);
  }
  for (const buzzer of Object.values(sim.buzzers)) {
    if (buzzer.state === "on") readouts.push("বাজার বাজছে");
  }

  return (
    <section aria-label="সার্কিটের অবস্থা" className="rounded-2xl border border-edge bg-ink-900 p-4">
      {template.goal && (
        <div className="mb-4 rounded-xl border border-edge-strong bg-ink-850 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-signal">লক্ষ্য</span>
            {solved && (
              <span className="rounded-full bg-signal/15 px-2.5 py-0.5 text-xs font-semibold text-signal">
                ✓ পূরণ হয়েছে
              </span>
            )}
          </div>
          <h3 className="mt-1 text-base font-semibold text-mist-50">{template.title}</h3>
          <p className="mt-1 text-sm leading-relaxed text-mist-200">{template.goal}</p>
          <button
            type="button"
            aria-expanded={showSteps}
            onClick={() => setShowSteps((open) => !open)}
            className="mt-2 text-xs font-medium text-aqua hover:text-mist-50"
          >
            {showSteps ? "▾ ধাপগুলো লুকাও" : "▸ ধাপগুলো দেখাও"}
          </button>
          {showSteps && (
            <ol className="mt-2 space-y-1 text-sm text-mist-300">
              {template.steps.map((step, index) => (
                <li key={step}>
                  {toBn(index + 1)}. {step}
                </li>
              ))}
            </ol>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className={`text-sm font-semibold ${status.tone}`}>{status.text}</h3>
        <span className="text-xs text-mist-400">
          {toBn(sim.issues.length)}টি নোট
        </span>
      </div>

      {readouts.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-2">
          {readouts.map((line) => (
            <li key={line} className="rounded-full bg-signal/10 px-2.5 py-1 text-xs text-signal">
              {line}
            </li>
          ))}
        </ul>
      )}

      {sim.issues.length > 0 && (
        <ul className="mt-3 space-y-2" aria-live="polite">
          {sim.issues.map((issue) => (
            <li key={`${issue.severity}-${issue.message}`} className="flex gap-2 text-sm leading-relaxed">
              <span
                className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${SEVERITY_STYLE[issue.severity].dot}`}
                aria-hidden
              />
              <span className={SEVERITY_STYLE[issue.severity].text}>{issue.message}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        {template.solution.length > 0 && (
          <button
            type="button"
            onClick={onApplySolution}
            className="rounded-xl bg-signal px-3.5 py-2 text-sm font-semibold text-ink-950 hover:bg-signal-dim"
          >
            সমাধান বসাও
          </button>
        )}
        <button
          type="button"
          onClick={onReset}
          className="rounded-xl border border-edge-strong bg-ink-850 px-3.5 py-2 text-sm font-medium text-mist-100 hover:border-mist-500"
        >
          রিসেট
        </button>
      </div>
    </section>
  );
}
