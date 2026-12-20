import test from "node:test";
import assert from "node:assert/strict";
import { createPart, type PinRef, type Wire } from "../lib/circuit/parts.ts";
import { simulateCircuit } from "../lib/circuit/simulate.ts";
import {
  TEMPLATES,
  checkGoal,
  getTemplate,
  hasTemplate,
  instantiateTemplate,
} from "../lib/circuit/templates.ts";

function wire(id: string, a: PinRef, b: PinRef): Wire {
  return { id, a, b };
}

test("template registry recognises known ids and rejects unknown ones", () => {
  for (const template of TEMPLATES) {
    assert.equal(hasTemplate(template.id), true, template.id);
  }
  assert.equal(hasTemplate("no-such-template"), false);
  assert.equal(hasTemplate(""), false);
  assert.equal(getTemplate("no-such-template").id, "blank");
});

test("every circuit template solution lights or drives its part with no errors", () => {
  for (const template of TEMPLATES) {
    if (!template.goalKind) continue;
    for (const [w, h] of [
      [900, 560],
      [358, 520],
    ]) {
      const built = instantiateTemplate(template, w, h);
      // solutions that use a push button are complete once the button is pressed
      const parts = built.parts.map((part) =>
        part.type === "button" ? { ...part, props: { ...part.props, pressed: true } } : part,
      );
      const result = simulateCircuit(parts, built.wires);
      const errors = result.issues.filter((issue) => issue.severity === "error");
      assert.deepEqual(errors, [], `${template.id} at ${w}×${h}`);
      assert.equal(checkGoal(template, result), true, `${template.id} at ${w}×${h}`);
    }
  }
});

test("LED through a 220Ω resistor is lit and safe", () => {
  const template = getTemplate("led-basic");
  const { parts, wires } = instantiateTemplate(template, 900, 560);
  const result = simulateCircuit(parts, wires);
  const ledId = `${template.id}-led1`;
  assert.equal(result.leds[ledId].state, "lit");
  assert.ok(result.leds[ledId].brightness > 0.5);
  assert.equal(result.status, "working");
  assert.equal(result.wireRoles[`${template.id}-w1`], "signal");
  assert.equal(result.wireRoles[`${template.id}-w3`], "ground");
});

test("LED without a resistor is reported as burnt", () => {
  const uno = createPart("arduino", 0, 0, "uno");
  const led = createPart("led", 0, 0, "led");
  const result = simulateCircuit(
    [uno, led],
    [
      wire("w1", { partId: "uno", pinId: "D13" }, { partId: "led", pinId: "A" }),
      wire("w2", { partId: "led", pinId: "K" }, { partId: "uno", pinId: "GND" }),
    ],
  );
  assert.equal(result.leds.led.state, "burned");
  assert.equal(result.status, "problem");
  assert.ok(result.issues.some((issue) => issue.severity === "error"));
});

test("reversed LED is flagged and does not light", () => {
  const uno = createPart("arduino", 0, 0, "uno");
  const led = createPart("led", 0, 0, "led");
  const r = createPart("resistor", 0, 0, "r");
  const result = simulateCircuit(
    [uno, led, r],
    [
      wire("w1", { partId: "uno", pinId: "D13" }, { partId: "r", pinId: "1" }),
      wire("w2", { partId: "r", pinId: "2" }, { partId: "led", pinId: "K" }),
      wire("w3", { partId: "led", pinId: "A" }, { partId: "uno", pinId: "GND" }),
    ],
  );
  assert.equal(result.leds.led.state, "reversed");
  assert.ok(result.issues.some((issue) => issue.severity === "warn"));
});

test("a 10kΩ resistor makes the LED dim", () => {
  const template = getTemplate("led-basic");
  const built = instantiateTemplate(template, 900, 560);
  const parts = built.parts.map((part) =>
    part.id.endsWith("-r1") ? { ...part, props: { ...part.props, ohms: 10000 } } : part,
  );
  const result = simulateCircuit(parts, built.wires);
  assert.equal(result.leds[`${template.id}-led1`].state, "dim");
});

test("wiring 5V straight to GND is a short circuit", () => {
  const uno = createPart("arduino", 0, 0, "uno");
  const result = simulateCircuit(
    [uno],
    [wire("w1", { partId: "uno", pinId: "5V" }, { partId: "uno", pinId: "GND" })],
  );
  assert.equal(result.status, "problem");
  assert.ok(
    result.issues.some((issue) => issue.severity === "error" && issue.message.includes("শর্ট")),
  );
});

test("button circuit lights the LED only while pressed", () => {
  const template = getTemplate("button-led");
  const built = instantiateTemplate(template, 900, 560);
  const ledId = `${template.id}-led1`;
  const buttonId = `${template.id}-btn1`;

  const released = simulateCircuit(built.parts, built.wires);
  assert.equal(released.leds[ledId].state, "off");

  const pressedParts = built.parts.map((part) =>
    part.id === buttonId ? { ...part, props: { ...part.props, pressed: true } } : part,
  );
  const pressed = simulateCircuit(pressedParts, built.wires);
  assert.equal(pressed.leds[ledId].state, "lit");
  assert.equal(checkGoal(template, pressed), true);
});

test("servo needs 5V, GND and a signal pin", () => {
  const template = getTemplate("servo-sweep");
  const built = instantiateTemplate(template, 900, 560);
  const servoId = `${template.id}-sv1`;

  assert.equal(simulateCircuit(built.parts, built.wires).servos[servoId].state, "running");

  const noSignal = built.wires.filter((w) => w.b.partId !== servoId || w.b.pinId !== "SIG");
  const idle = simulateCircuit(built.parts, noSignal);
  assert.equal(idle.servos[servoId].state, "idle");
  assert.equal(checkGoal(template, idle), false);

  const noPower = built.wires.filter((w) => w.a.pinId !== "5V");
  assert.equal(simulateCircuit(built.parts, noPower).servos[servoId].state, "unpowered");
});

test("buzzer sounds when + has a HIGH pin and − reaches GND", () => {
  const template = getTemplate("buzzer");
  const built = instantiateTemplate(template, 900, 560);
  const buzzerId = `${template.id}-bz1`;
  assert.equal(simulateCircuit(built.parts, built.wires).buzzers[buzzerId].state, "on");

  const d13Low = built.parts.map((part) =>
    part.type === "arduino" ? { ...part, props: { ...part.props, d13: false } } : part,
  );
  const quiet = simulateCircuit(d13Low, built.wires);
  assert.equal(quiet.buzzers[buzzerId].state, "off");
  assert.equal(checkGoal(template, quiet), false);
});

test("Arduino pins are off until a GPIO is switched HIGH", () => {
  const template = getTemplate("led-basic");
  const built = instantiateTemplate(template, 900, 560);
  const d13Low = built.parts.map((part) =>
    part.type === "arduino" ? { ...part, props: { ...part.props, d13: false } } : part,
  );
  const result = simulateCircuit(d13Low, built.wires);
  assert.equal(result.leds[`${template.id}-led1`].state, "off");
  assert.ok(result.issues.some((issue) => issue.message.includes("D13 এখন LOW")));
});

test("template layouts stay inside the board on a phone-sized canvas", () => {
  for (const template of TEMPLATES) {
    const { parts } = instantiateTemplate(template, 358, 520);
    for (const part of parts) {
      assert.ok(part.x >= 0 && part.y >= 0, `${template.id}/${part.id}`);
    }
  }
});
