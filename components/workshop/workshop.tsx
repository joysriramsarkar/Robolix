"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  PART_ORDER,
  PART_SPECS,
  clampPartToBounds,
  createPart,
  pinKey,
  pinPos,
  type Part,
  type PartProps,
  type PartType,
  type PinRef,
  type Rotation,
  type Wire,
} from "@/lib/circuit/parts";
import { simulateCircuit, type WireRole } from "@/lib/circuit/simulate";
import { TEMPLATES, checkGoal, getTemplate, hasTemplate, instantiateTemplate } from "@/lib/circuit/templates";
import { PartView } from "@/components/workshop/part-view";
import { Inspector, StatusPanel, type Selection } from "@/components/workshop/panels";

const STORAGE_KEY = "robopath.workshop.v1";

const WIRE_COLORS: Record<WireRole, string> = {
  power: "#ff8a7a",
  ground: "#a9b7c9",
  signal: "#c8f25a",
  plain: "#5fd4ea",
};

interface SavedState {
  templateId: string;
  parts: Part[];
  wires: Wire[];
}

function samePin(a: PinRef, b: PinRef): boolean {
  return a.partId === b.partId && a.pinId === b.pinId;
}

function sanitize(raw: unknown): SavedState | null {
  if (!raw || typeof raw !== "object") return null;
  const data = raw as Partial<SavedState>;
  if (typeof data.templateId !== "string" || !hasTemplate(data.templateId)) return null;
  if (!Array.isArray(data.parts) || !Array.isArray(data.wires)) return null;
  const parts: Part[] = [];
  for (const item of data.parts) {
    if (!item || typeof item !== "object") return null;
    const p = item as Partial<Part>;
    if (typeof p.id !== "string" || typeof p.type !== "string" || !(p.type in PART_SPECS)) return null;
    if (typeof p.x !== "number" || typeof p.y !== "number" || !Number.isFinite(p.x) || !Number.isFinite(p.y)) return null;
    const rot = p.rot === 90 || p.rot === 180 || p.rot === 270 ? p.rot : 0;
    const props = (p.props && typeof p.props === "object" ? p.props : {}) as Partial<PartProps>;
    parts.push({
      id: p.id,
      type: p.type as PartType,
      x: p.x,
      y: p.y,
      rot: rot as Rotation,
      props: {
        color: typeof props.color === "string" ? props.color : "#ff5d4d",
        ohms: typeof props.ohms === "number" && props.ohms >= 1 ? props.ohms : 220,
        pressed: Boolean(props.pressed),
        angle: typeof props.angle === "number" ? Math.min(180, Math.max(0, props.angle)) : 90,
        d13: props.d13 !== false,
        d9: props.d9 !== false,
      },
    });
  }
  const partIds = new Set(parts.map((p) => p.id));
  const wires: Wire[] = [];
  for (const item of data.wires) {
    if (!item || typeof item !== "object") continue;
    const w = item as Partial<Wire>;
    if (typeof w.id !== "string" || !w.a || !w.b) continue;
    if (!partIds.has(w.a.partId) || !partIds.has(w.b.partId)) continue;
    wires.push({ id: w.id, a: { ...w.a }, b: { ...w.b } });
  }
  return { templateId: data.templateId, parts, wires };
}

function wirePath(a: { x: number; y: number }, b: { x: number; y: number }): string {
  const dist = Math.hypot(b.x - a.x, b.y - a.y);
  const sag = Math.min(64, 16 + dist * 0.22);
  return `M ${a.x} ${a.y} C ${a.x} ${a.y + sag}, ${b.x} ${b.y + sag}, ${b.x} ${b.y}`;
}

function findFreeSpot(type: PartType, parts: Part[], board: { w: number; h: number }) {
  const spec = PART_SPECS[type];
  const maxX = Math.max(8, board.w - spec.w - 8);
  const maxY = Math.max(8, board.h - spec.h - 8);
  const overlaps = (x: number, y: number) =>
    parts.some((p) => {
      const s = PART_SPECS[p.type];
      return x < p.x + s.w + 10 && x + spec.w + 10 > p.x && y < p.y + s.h + 10 && y + spec.h + 10 > p.y;
    });
  for (let i = 0; i < 96; i++) {
    const x = Math.min(maxX, 16 + (i % 8) * 36);
    const y = Math.min(maxY, 16 + Math.floor(i / 8) * 36);
    if (!overlaps(x, y)) return { x, y };
  }
  return { x: Math.min(maxX, Math.round(board.w / 2 - spec.w / 2)), y: Math.min(maxY, Math.round(board.h / 2 - spec.h / 2)) };
}

export function Workshop() {
  const [templateId, setTemplateId] = useState("led-basic");
  const [parts, setParts] = useState<Part[]>([]);
  const [wires, setWires] = useState<Wire[]>([]);
  const [selection, setSelection] = useState<Selection>(null);
  const [armedPin, setArmedPin] = useState<PinRef | null>(null);
  const [wireDrag, setWireDrag] = useState<{ from: PinRef; cursor: { x: number; y: number } } | null>(null);
  const [board, setBoard] = useState({ w: 0, h: 0 });
  const [ready, setReady] = useState(false);

  const boardRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    id: string;
    pointerId: number;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    moved: boolean;
  } | null>(null);
  const wireDragRef = useRef<{
    from: PinRef;
    pointerId: number;
    startX: number;
    startY: number;
    moved: boolean;
  } | null>(null);
  const idRef = useRef(1);

  const nextId = useCallback((prefix: string) => `${prefix}-${Date.now().toString(36)}-${idRef.current++}`, []);

  const toWorld = useCallback((clientX: number, clientY: number) => {
    const rect = boardRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return { x: clientX - rect.left, y: clientY - rect.top };
  }, []);

  useLayoutEffect(() => {
    const el = boardRef.current;
    if (!el) return;
    const measure = () => setBoard({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const applyTemplate = useCallback((id: string, size?: { w: number; h: number }) => {
    const template = getTemplate(id);
    const dims =
      size && size.w > 0
        ? size
        : { w: boardRef.current?.clientWidth || 800, h: boardRef.current?.clientHeight || 520 };
    const built = instantiateTemplate(template, dims.w, dims.h);
    setTemplateId(template.id);
    setParts(built.parts);
    setWires([]);
    setSelection(null);
    setArmedPin(null);
    setWireDrag(null);
    wireDragRef.current = null;
  }, []);

  useEffect(() => {
    if (ready || board.w === 0) return;
    let saved: SavedState | null = null;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) saved = sanitize(JSON.parse(raw));
    } catch {
      saved = null;
    }
    if (saved) {
      setTemplateId(saved.templateId);
      setParts(saved.parts.map((part) => clampPartToBounds(part, board.w, board.h)));
      setWires(saved.wires);
    } else {
      applyTemplate("led-basic", board);
    }
    setReady(true);
  }, [ready, board, applyTemplate]);

  useEffect(() => {
    if (!ready || board.w === 0) return;
    setParts((prev) => prev.map((part) => clampPartToBounds(part, board.w, board.h)));
  }, [board.w, board.h, ready]);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ templateId, parts, wires } satisfies SavedState));
    } catch {
      // storage unavailable — the workshop still works for this visit
    }
  }, [ready, templateId, parts, wires]);

  const sim = useMemo(() => simulateCircuit(parts, wires), [parts, wires]);
  const template = getTemplate(templateId);
  const solved = checkGoal(template, sim);

  const updateProps = useCallback((partId: string, patch: Partial<PartProps>) => {
    setParts((prev) =>
      prev.map((part) => (part.id === partId ? { ...part, props: { ...part.props, ...patch } } : part)),
    );
  }, []);

  const rotatePart = useCallback(
    (partId: string) => {
      setParts((prev) =>
        prev.map((part) =>
          part.id === partId
            ? clampPartToBounds({ ...part, rot: (((part.rot + 90) % 360) as Rotation) }, board.w, board.h)
            : part,
        ),
      );
    },
    [board.w, board.h],
  );

  const removePart = useCallback((partId: string) => {
    setParts((prev) => prev.filter((part) => part.id !== partId));
    setWires((prev) => prev.filter((wire) => wire.a.partId !== partId && wire.b.partId !== partId));
    setSelection((prev) => (prev?.kind === "part" && prev.id === partId ? null : prev));
    setArmedPin((prev) => (prev && prev.partId === partId ? null : prev));
  }, []);

  const removeWire = useCallback((wireId: string) => {
    setWires((prev) => prev.filter((wire) => wire.id !== wireId));
    setSelection((prev) => (prev?.kind === "wire" && prev.id === wireId ? null : prev));
  }, []);

  const addPart = useCallback(
    (type: PartType) => {
      const spot = findFreeSpot(type, parts, board);
      const part = createPart(type, spot.x, spot.y, nextId(type));
      setParts((prev) => [...prev, part]);
      setSelection({ kind: "part", id: part.id });
      setArmedPin(null);
    },
    [parts, board, nextId],
  );

  const connect = useCallback(
    (from: PinRef, to: PinRef) => {
      if (samePin(from, to)) return;
      const existing = wires.find(
        (w) => (samePin(w.a, from) && samePin(w.b, to)) || (samePin(w.a, to) && samePin(w.b, from)),
      );
      if (existing) {
        setSelection({ kind: "wire", id: existing.id });
        return;
      }
      const wire: Wire = { id: nextId("w"), a: { ...from }, b: { ...to } };
      setWires((prev) => [...prev, wire]);
      setSelection({ kind: "wire", id: wire.id });
    },
    [wires, nextId],
  );

  const pinAtPoint = useCallback(
    (clientX: number, clientY: number): PinRef | null => {
      const point = toWorld(clientX, clientY);
      let best: PinRef | null = null;
      let bestDistance = 26;
      for (const part of parts) {
        for (const pin of PART_SPECS[part.type].pins) {
          const pos = pinPos(part, pin.id);
          const distance = Math.hypot(pos.x - point.x, pos.y - point.y);
          if (distance < bestDistance) {
            bestDistance = distance;
            best = { partId: part.id, pinId: pin.id };
          }
        }
      }
      return best;
    },
    [parts, toWorld],
  );

  const onGrab = useCallback((event: ReactPointerEvent<HTMLDivElement>, part: Part) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.stopPropagation();
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // capture unsupported — dragging still works while the pointer stays over the part
    }
    dragRef.current = {
      id: part.id,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      origX: part.x,
      origY: part.y,
      moved: false,
    };
    setSelection({ kind: "part", id: part.id });
    setArmedPin(null);
  }, []);

  const onGrabMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== event.pointerId) return;
      const dx = event.clientX - drag.startX;
      const dy = event.clientY - drag.startY;
      if (!drag.moved && Math.hypot(dx, dy) > 4) drag.moved = true;
      if (!drag.moved) return;
      const x = drag.origX + dx;
      const y = drag.origY + dy;
      setParts((prev) =>
        prev.map((part) =>
          part.id === drag.id ? clampPartToBounds({ ...part, x, y }, board.w, board.h) : part,
        ),
      );
    },
    [board.w, board.h],
  );

  const onGrabRelease = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // already released
    }
  }, []);

  const onPinPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLButtonElement>, pin: PinRef) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      event.stopPropagation();
      event.preventDefault();
      if (armedPin) {
        if (!samePin(armedPin, pin)) connect(armedPin, pin);
        setArmedPin(null);
        return;
      }
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // capture unsupported
      }
      wireDragRef.current = {
        from: pin,
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        moved: false,
      };
      setSelection(null);
      setWireDrag({ from: pin, cursor: toWorld(event.clientX, event.clientY) });
    },
    [armedPin, connect, toWorld],
  );

  const onPinPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLButtonElement>) => {
      const drag = wireDragRef.current;
      if (!drag || drag.pointerId !== event.pointerId) return;
      if (Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) > 8) drag.moved = true;
      setWireDrag({ from: drag.from, cursor: toWorld(event.clientX, event.clientY) });
    },
    [toWorld],
  );

  const onPinPointerUp = useCallback(
    (event: ReactPointerEvent<HTMLButtonElement>) => {
      const drag = wireDragRef.current;
      if (!drag || drag.pointerId !== event.pointerId) return;
      wireDragRef.current = null;
      try {
        event.currentTarget.releasePointerCapture(event.pointerId);
      } catch {
        // already released
      }
      setWireDrag(null);
      const target = pinAtPoint(event.clientX, event.clientY);
      if (target && !samePin(target, drag.from)) {
        connect(drag.from, target);
        setArmedPin(null);
      } else if (!drag.moved) {
        setArmedPin(drag.from);
      }
    },
    [pinAtPoint, connect],
  );

  const onPinPointerCancel = useCallback((event: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = wireDragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    wireDragRef.current = null;
    setWireDrag(null);
  }, []);

  const onPinClick = useCallback(
    (event: ReactMouseEvent<HTMLButtonElement>, pin: PinRef) => {
      if (event.detail !== 0) return; // keyboard activation only
      if (armedPin) {
        if (!samePin(armedPin, pin)) connect(armedPin, pin);
        setArmedPin(null);
      } else {
        setArmedPin(pin);
      }
    },
    [armedPin, connect],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.key === "Escape") {
        setArmedPin(null);
        setSelection(null);
        setWireDrag(null);
        wireDragRef.current = null;
        return;
      }
      if (event.key === "Delete" || event.key === "Backspace") {
        if (selection?.kind === "part") {
          event.preventDefault();
          removePart(selection.id);
        } else if (selection?.kind === "wire") {
          event.preventDefault();
          removeWire(selection.id);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selection, removePart, removeWire]);

  const connectedPins = useMemo(() => {
    const set = new Set<string>();
    for (const wire of wires) {
      set.add(pinKey(wire.a));
      set.add(pinKey(wire.b));
    }
    return set;
  }, [wires]);

  const applySolution = useCallback(() => {
    if (board.w === 0) return;
    const built = instantiateTemplate(getTemplate(templateId), board.w, board.h);
    setParts(built.parts);
    setWires(built.wires);
    setSelection(null);
    setArmedPin(null);
  }, [templateId, board.w, board.h]);

  const resetTemplate = useCallback(() => applyTemplate(templateId), [applyTemplate, templateId]);

  const dragFromPart = wireDrag ? parts.find((p) => p.id === wireDrag.from.partId) : undefined;
  const previewStart = wireDrag && dragFromPart ? pinPos(dragFromPart, wireDrag.from.pinId) : null;

  return (
    <div className="space-y-4">
      <div role="tablist" aria-label="অনুশীলনের ধরন" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {TEMPLATES.map((item) => {
          const active = item.id === templateId;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => applyTemplate(item.id)}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                active
                  ? "border-signal/70 bg-signal/15 text-signal"
                  : "border-edge-strong bg-ink-850 text-mist-200 hover:border-mist-500"
              }`}
            >
              {item.title}
            </button>
          );
        })}
      </div>

      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-mist-400">যন্ত্রাংশ যোগ করো</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {PART_ORDER.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => addPart(type)}
              className="rounded-xl border border-edge-strong bg-ink-850 px-3 py-2 text-sm font-medium text-mist-100 hover:border-signal/60 hover:text-signal"
            >
              + {PART_SPECS[type].name}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0">
          <div
            ref={boardRef}
            onPointerDown={() => {
              setSelection(null);
              setArmedPin(null);
            }}
            className="relative h-[520px] w-full touch-pan-y select-none overflow-hidden rounded-2xl border border-edge bg-ink-900 sm:h-[560px]"
            style={{
              backgroundImage: "radial-gradient(circle, rgba(148,163,184,0.18) 1px, transparent 1px)",
              backgroundSize: "22px 22px",
            }}
          >
            {parts.length === 0 && (
              <p className="pointer-events-none absolute inset-0 flex items-center justify-center px-6 text-center text-sm text-mist-400">
                উপরের যন্ত্রাংশে চাপ দিলে এখানে যোগ হবে
              </p>
            )}

            {parts.map((part) => (
              <PartView
                key={part.id}
                part={part}
                selected={selection?.kind === "part" && selection.id === part.id}
                sim={sim}
                onGrab={onGrab}
                onMove={onGrabMove}
                onRelease={onGrabRelease}
              />
            ))}

            <svg
              className="pointer-events-none absolute inset-0 h-full w-full"
              viewBox={`0 0 ${board.w || 1} ${board.h || 1}`}
              aria-hidden
            >
              {wires.map((wire) => {
                const partA = parts.find((p) => p.id === wire.a.partId);
                const partB = parts.find((p) => p.id === wire.b.partId);
                if (!partA || !partB) return null;
                const a = pinPos(partA, wire.a.pinId);
                const b = pinPos(partB, wire.b.pinId);
                const selected = selection?.kind === "wire" && selection.id === wire.id;
                const color = selected ? "#f4f8fd" : WIRE_COLORS[sim.wireRoles[wire.id] ?? "plain"];
                const d = wirePath(a, b);
                return (
                  <g key={wire.id}>
                    <path d={d} fill="none" stroke={color} strokeWidth={selected ? 4.5 : 3.2} strokeLinecap="round" opacity={selected ? 1 : 0.95} />
                    <path
                      d={d}
                      fill="none"
                      stroke="transparent"
                      strokeWidth={18}
                      strokeLinecap="round"
                      style={{ pointerEvents: "stroke", cursor: "pointer", touchAction: "none" }}
                      onPointerDown={(event) => {
                        event.stopPropagation();
                        setSelection({ kind: "wire", id: wire.id });
                        setArmedPin(null);
                      }}
                    />
                  </g>
                );
              })}
            </svg>

            {parts.map((part) => {
              const spec = PART_SPECS[part.type];
              return spec.pins.map((pin) => {
                const ref: PinRef = { partId: part.id, pinId: pin.id };
                const pos = pinPos(part, pin.id);
                const armed = armedPin !== null && samePin(armedPin, ref);
                const connected = connectedPins.has(pinKey(ref));
                return (
                  <button
                    key={`${part.id}:${pin.id}`}
                    type="button"
                    aria-label={`${spec.name} ${pin.label} পিন${connected ? " (যুক্ত)" : ""}`}
                    aria-pressed={armed}
                    style={{ left: pos.x, top: pos.y }}
                    onPointerDown={(event) => onPinPointerDown(event, ref)}
                    onPointerMove={onPinPointerMove}
                    onPointerUp={onPinPointerUp}
                    onPointerCancel={onPinPointerCancel}
                    onClick={(event) => onPinClick(event, ref)}
                    className={`absolute z-20 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 touch-none items-center justify-center rounded-full border text-[9px] font-semibold leading-none transition-colors ${
                      armed
                        ? "border-signal bg-signal text-ink-950 ring-4 ring-signal/30"
                        : connected
                          ? "border-aqua/80 bg-ink-800 text-aqua"
                          : "border-mist-400/70 bg-ink-850 text-mist-100 hover:border-signal hover:text-signal"
                    }`}
                  >
                    {pin.label}
                  </button>
                );
              });
            })}

            {wireDrag && previewStart && (
              <svg
                className="pointer-events-none absolute inset-0 z-30 h-full w-full"
                viewBox={`0 0 ${board.w || 1} ${board.h || 1}`}
                aria-hidden
              >
                <path
                  d={wirePath(previewStart, wireDrag.cursor)}
                  fill="none"
                  stroke="#c8f25a"
                  strokeWidth={3}
                  strokeLinecap="round"
                  strokeDasharray="7 6"
                />
              </svg>
            )}
          </div>
          <p className="mt-2 text-xs leading-relaxed text-mist-400">
            যন্ত্রাংশ ধরে টেনে সরাও · এক পিন থেকে অন্য পিনে আঙুল টেনে তার লাগাও · তার বা যন্ত্রাংশে চাপ দিলে নিচে তার সেটিংস খুলবে
          </p>
        </div>

        <div className="space-y-4">
          <StatusPanel template={template} sim={sim} solved={solved} onApplySolution={applySolution} onReset={resetTemplate} />
          <Inspector
            selection={selection}
            parts={parts}
            wires={wires}
            sim={sim}
            armedPin={armedPin}
            onUpdateProps={updateProps}
            onRotate={rotatePart}
            onRemovePart={removePart}
            onRemoveWire={removeWire}
          />
        </div>
      </div>
    </div>
  );
}
