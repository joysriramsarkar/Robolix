import test from "node:test";
import assert from "node:assert/strict";
import { loadPyodide } from "pyodide";
import { LineFollowerSim } from "../lib/sim/robot.ts";
import { getLesson } from "../content/lessons.ts";
import { ROBOT_WRAPPER, wrapUserCode } from "../lib/python-runtime.ts";

type Pyodide = Awaited<ReturnType<typeof loadPyodide>>;

let runtime: Promise<Pyodide> | null = null;

function getRuntime(): Promise<Pyodide> {
  runtime ??= (async () => {
    const py = await loadPyodide();
    py.runPython(ROBOT_WRAPPER);
    return py;
  })();
  return runtime;
}

// Runs the real Python code a lesson ships against the real LineFollowerSim,
// using the same wrapper and robot bridge as the browser lab. The only
// difference is that `robot.wait` advances the simulation synchronously
// instead of waiting for animation frames.
async function runLabCode(code: string) {
  const py = await getRuntime();
  const sim = new LineFollowerSim();
  sim.start();

  const advance = (seconds: number) => {
    let remaining = Math.max(0, Number.isFinite(seconds) ? seconds : 0);
    while (remaining > 1e-9 && sim.state.status === "running") {
      const step = Math.min(remaining, 1 / 120);
      sim.step(step);
      remaining -= step;
    }
    if (sim.state.status !== "running") {
      throw new Error(`__SIM_END__:${sim.state.status}`);
    }
  };

  (globalThis as Record<string, unknown>).__robot = {
    read_line: () => {
      const s = sim.state.sensors;
      return [s[0], s[1], s[2]];
    },
    set_motors: (left: number, right: number) => sim.setMotors(left, right),
    wait: (seconds: number) => {
      try {
        advance(seconds);
        return Promise.resolve();
      } catch (error) {
        return Promise.reject(error);
      }
    },
    get_time: () => sim.state.time,
    get_pose: () => sim.getPose(),
  };

  try {
    await py.runPythonAsync(wrapUserCode(code));
  } catch (error) {
    const message = String((error as { message?: unknown } | null)?.message ?? error);
    // The simulation ending (done/lost/out/timeout) rejects the pending wait
    // and unwinds the student's `while True` loop, just like in the browser.
    if (!message.includes("__SIM_END__")) throw error;
  }
  return sim.state;
}

test("first-python lab: real Python starter and solution finish the lap, solution faster", async () => {
  const lab = getLesson("first-python")?.lab;
  assert.ok(lab, "first-python lab exists");

  const starter = await runLabCode(lab.starter);
  const solution = await runLabCode(lab.solution);

  assert.equal(starter.status, "done");
  assert.equal(solution.status, "done");
  assert.ok(starter.time <= 60, `starter lap took ${starter.time.toFixed(2)} s`);
  assert.ok(solution.time <= 60, `solution lap took ${solution.time.toFixed(2)} s`);
  assert.ok(
    solution.time < starter.time,
    `solution (${solution.time.toFixed(2)} s) should beat starter (${starter.time.toFixed(2)} s)`,
  );
});

test("control-pid-lab: real Python solution finishes the lap within the 14 s goal", async () => {
  const lab = getLesson("control-pid-lab")?.lab;
  assert.ok(lab, "control-pid-lab lab exists");

  const state = await runLabCode(lab.solution);
  assert.equal(state.status, "done");
  assert.ok(state.time <= 14, `PID lap took ${state.time.toFixed(2)} s`);
});

test("control-pid-lab: real Python starter (weak P) does not finish the lap", async () => {
  const lab = getLesson("control-pid-lab")?.lab;
  assert.ok(lab, "control-pid-lab lab exists");

  const state = await runLabCode(lab.starter);
  assert.notEqual(state.status, "done", `starter finished at ${state.time.toFixed(2)} s`);
});
