"use client";

import type { PointerEvent } from "react";
import { PART_SPECS, type Part } from "@/lib/circuit/parts";
import type { CircuitResult } from "@/lib/circuit/simulate";
import { toBn } from "@/content/levels";

interface PartViewProps {
  part: Part;
  selected: boolean;
  sim: CircuitResult;
  onGrab: (event: PointerEvent<HTMLDivElement>, part: Part) => void;
  onMove: (event: PointerEvent<HTMLDivElement>) => void;
  onRelease: (event: PointerEvent<HTMLDivElement>) => void;
}

function LedBody({ part, sim }: { part: Part; sim: CircuitResult }) {
  const led = sim.leds[part.id];
  const state = led?.state ?? "off";
  const brightness = state === "lit" || state === "dim" ? led.brightness : 0;
  const color = state === "burned" ? "#3b4252" : part.props.color;
  const glow = (state === "lit" || state === "dim" ? 6 + brightness * 22 : 0).toFixed(0);
  const filter =
    state === "lit"
      ? `brightness(${(1 + brightness * 0.9).toFixed(2)})`
      : state === "dim"
        ? "brightness(0.7) saturate(0.7)"
        : "saturate(0.45) brightness(0.65)";

  return (
    <div className="relative h-full w-full">
      <div
        className="absolute left-1/2 top-0.5 h-[46px] w-[46px] -translate-x-1/2 rounded-full border-2 border-white/25"
        style={{
          background: `radial-gradient(circle at 35% 30%, rgba(255,255,255,0.55), transparent 45%), ${color}`,
          filter,
          boxShadow: glow !== "0" ? `0 0 ${glow}px ${color}, 0 0 ${Math.round(Number(glow) / 2)}px ${color}` : "none",
          transition: "box-shadow 160ms ease, filter 160ms ease",
        }}
      />
      <div className="absolute inset-x-3 bottom-1.5 h-1.5 rounded-full bg-mist-500/70" />
      <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-medium text-mist-300">
        {state === "burned"
          ? "পুড়ে গেছে"
          : state === "lit"
            ? "জ্বলছে"
            : state === "dim"
              ? "ম্লান"
              : state === "reversed"
                ? "উল্টো"
                : "LED"}
      </span>
    </div>
  );
}

function ResistorBody({ part }: { part: Part }) {
  return (
    <div className="relative h-full w-full">
      <div className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 bg-mist-400/50" />
      <div className="absolute inset-x-4 top-1/2 flex h-[18px] -translate-y-1/2 items-center justify-between overflow-hidden rounded-[4px] bg-[#d9c79a] px-2 shadow-[inset_0_-3px_0_rgba(0,0,0,0.18)]">
        <span className="h-full w-[4px] bg-[#7c4a1e]" />
        <span className="h-full w-[4px] bg-[#e03131]" />
        <span className="h-full w-[4px] bg-[#7c4a1e]" />
        <span className="h-full w-[4px] bg-transparent" />
      </div>
      <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-semibold text-mist-200">
        {toBn(part.props.ohms)}Ω
      </span>
    </div>
  );
}

function ButtonBody({ part }: { part: Part }) {
  const pressed = part.props.pressed;
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <div
        className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition-all ${
          pressed
            ? "scale-90 border-signal/80 bg-signal/70"
            : "border-mist-400/50 bg-ink-700 shadow-[0_3px_0_rgba(0,0,0,0.45)]"
        }`}
      >
        <span className={`h-4 w-4 rounded-full ${pressed ? "bg-ink-950/50" : "bg-mist-300/40"}`} />
      </div>
      <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-medium text-mist-300">
        {pressed ? "চাপা" : "বাটন"}
      </span>
    </div>
  );
}

function ServoBody({ part, sim }: { part: Part; sim: CircuitResult }) {
  const running = sim.servos[part.id]?.state === "running";
  const angle = part.props.angle;
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <div className="relative h-[58px] w-[76px] rounded-md border border-edge-strong bg-[#1e3a8a] shadow-[inset_0_-6px_0_rgba(0,0,0,0.25)]">
        <span className="absolute left-2 top-1.5 text-[9px] font-medium text-mist-100">সার্ভো</span>
        <span className="absolute bottom-1.5 right-2 text-[9px] tabular-nums text-mist-200">
          {toBn(angle)}°
        </span>
        <div className="absolute left-1/2 top-[40%] h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/40 bg-ink-800" />
        <div
          className="absolute left-1/2 top-[40%] h-1.5 w-8 origin-left rounded-full"
          style={{
            background: running ? "#c8f25a" : "#cbd5e1",
            transform: `translateY(-50%) rotate(${angle - 90}deg)`,
            transition: "transform 260ms ease",
          }}
        />
      </div>
    </div>
  );
}

function BuzzerBody({ part, sim }: { part: Part; sim: CircuitResult }) {
  const on = sim.buzzers[part.id]?.state === "on";
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      {on && (
        <span className="absolute left-1/2 top-1/2 h-12 w-12 -translate-x-1/2 -translate-y-1/2 animate-ping rounded-full border border-amber/60" />
      )}
      <div
        className={`relative flex h-11 w-11 items-center justify-center rounded-full border-2 ${
          on ? "border-amber bg-ink-700" : "border-mist-500/40 bg-ink-700"
        }`}
      >
        <span className={`h-2.5 w-2.5 rounded-full ${on ? "bg-amber" : "bg-ink-950"}`} />
      </div>
      <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-medium text-mist-300">
        {on ? "বাজছে" : "বাজার"}
      </span>
    </div>
  );
}

function ArduinoBody({ part }: { part: Part }) {
  const pins: { id: string; high: boolean }[] = [
    { id: "D13", high: part.props.d13 },
    { id: "D9", high: part.props.d9 },
  ];
  return (
    <div className="relative flex h-full w-full flex-col justify-between rounded-lg border border-aqua/25 bg-[#0e4a44] p-3 shadow-[inset_0_-8px_0_rgba(0,0,0,0.22)]">
      <div>
        <div className="text-[11px] font-semibold tracking-wide text-mist-50">Arduino UNO</div>
        <div className="mt-0.5 text-[9px] text-mist-300">মাইক্রোকন্ট্রোলার বোর্ড</div>
      </div>
      <div className="flex flex-col gap-1.5">
        {pins.map((pin) => (
          <div key={pin.id} className="flex items-center gap-2 text-[10px] text-mist-50">
            <span
              className={`h-2 w-2 rounded-full ${pin.high ? "bg-signal shadow-[0_0_8px_#c8f25a]" : "bg-mist-400/40"}`}
            />
            <span className="font-mono">{pin.id}</span>
            <span className="text-mist-300">{pin.high ? "HIGH" : "LOW"}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PartView({ part, selected, sim, onGrab, onMove, onRelease }: PartViewProps) {
  const spec = PART_SPECS[part.type];
  return (
    <div
      className="absolute"
      style={{
        left: part.x,
        top: part.y,
        width: spec.w,
        height: spec.h,
        transform: `rotate(${part.rot}deg)`,
      }}
    >
      <div
        role="group"
        aria-label={`${spec.name} — টেনে সরাও`}
        onPointerDown={(event) => onGrab(event, part)}
        onPointerMove={onMove}
        onPointerUp={onRelease}
        onPointerCancel={onRelease}
        className={`h-full w-full cursor-grab touch-none rounded-xl active:cursor-grabbing ${
          selected ? "ring-2 ring-signal/80 ring-offset-4 ring-offset-ink-900" : ""
        }`}
      >
        {part.type === "arduino" && <ArduinoBody part={part} />}
        {part.type === "led" && <LedBody part={part} sim={sim} />}
        {part.type === "resistor" && <ResistorBody part={part} />}
        {part.type === "button" && <ButtonBody part={part} />}
        {part.type === "servo" && <ServoBody part={part} sim={sim} />}
        {part.type === "buzzer" && <BuzzerBody part={part} sim={sim} />}
      </div>
    </div>
  );
}
