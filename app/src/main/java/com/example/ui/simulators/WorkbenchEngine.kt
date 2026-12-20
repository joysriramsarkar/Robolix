package com.example.ui.simulators

import androidx.compose.ui.graphics.Color
import com.example.ui.theme.AmberCopper
import com.example.ui.theme.CoralAlert
import com.example.ui.theme.CyanElectric
import com.example.ui.theme.EmeraldSignal
import com.example.ui.theme.VioletLogic
import java.util.Locale

enum class WbPartType(
  val labelBn: String,
  val shortTag: String,
  val color: Color,
  val isPower: Boolean = false,
  val isInput: Boolean = false,
  val isOutput: Boolean = false,
) {
  ARDUINO("Arduino Uno", "MCU", CyanElectric, isPower = true),
  BATTERY("ব্যাটারি 9V", "9V", CoralAlert, isPower = true),
  LED("LED বাল্ব", "LED", EmeraldSignal, isOutput = true),
  RESISTOR("রেজিস্টর", "Ω", AmberCopper),
  BUTTON("পুশ বাটন", "BTN", VioletLogic, isInput = true),
  POTENTIOMETER("পটেনশিওমিটার", "POT", AmberCopper, isInput = true),
  ULTRASONIC("HC-SR04", "SONAR", CyanElectric, isInput = true),
  SERVO("SG90 সার্ভো", "SERVO", CyanElectric, isOutput = true),
  DC_MOTOR("DC মোটর", "MOTOR", EmeraldSignal, isOutput = true),
  BUZZER("বাজার (Buzzer)", "BUZZ", CoralAlert, isOutput = true),
}

data class WbNode(
  val id: Int,
  val type: WbPartType,
  val x: Float, // normalized 0..1
  val y: Float, // normalized 0..1
  val value: Float =
    when (type) {
      WbPartType.RESISTOR -> 220f
      WbPartType.BATTERY -> 9.0f
      WbPartType.ARDUINO -> 5.0f
      WbPartType.ULTRASONIC -> 38f // cm
      WbPartType.POTENTIOMETER -> 0.65f // 0..1
      WbPartType.BUTTON -> 1f // 1 = pressed
      else -> 0f
    },
)

data class WbWire(val fromId: Int, val toId: Int)

data class WbNodeState(
  val energized: Boolean = false,
  val powerVoltage: Float = 0f,
  val currentMa: Float = 0f,
  val signalLevel: Float = 0f, // 0..1
  val servoAngleDeg: Float = 90f,
  val motorRpm: Float = 0f,
  val isOvercurrent: Boolean = false,
  val statusTextBn: String = "সংযোগহীন",
)

data class WbSimulationResult(
  val nodeStates: Map<Int, WbNodeState>,
  val energizedWires: Set<Pair<Int, Int>>,
  val warnings: List<String>,
  val serialLogs: List<String>,
  val generatedCode: String,
)

/** Real BFS graph propagation solver across placed nodes and wires. */
fun solveWorkbench(nodes: List<WbNode>, wires: List<WbWire>): WbSimulationResult {
  val nodeMap = nodes.associateBy { it.id }
  val adj = mutableMapOf<Int, MutableSet<Int>>()
  nodes.forEach { adj[it.id] = mutableSetOf() }
  wires.forEach { w ->
    if (w.fromId in nodeMap && w.toId in nodeMap && w.fromId != w.toId) {
      adj[w.fromId]?.add(w.toId)
      adj[w.toId]?.add(w.fromId)
    }
  }

  // BFS helper: find reachable nodes without passing through an open push-button
  fun reachableFrom(startIds: List<Int>): Map<Int, Set<Int>> {
    val result = mutableMapOf<Int, Set<Int>>() // nodeId -> set of part types on path? simple visited
    for (start in startIds) {
      val visited = mutableSetOf<Int>()
      val queue = ArrayDeque<Int>()
      val startNode = nodeMap[start] ?: continue
      visited.add(start)
      queue.add(start)
      while (queue.isNotEmpty()) {
        val curr = queue.removeFirst()
        val cn = nodeMap[curr] ?: continue
        // Open button blocks power propagation past it
        if (cn.type == WbPartType.BUTTON && cn.value < 0.5f && curr != start) continue
        for (nxt in adj[curr].orEmpty()) {
          if (visited.add(nxt)) queue.add(nxt)
        }
      }
      result[start] = visited
    }
    return result
  }

  val powerSources = nodes.filter { it.type.isPower }
  val powerReach = reachableFrom(powerSources.map { it.id })

  // Check if any connected input modulates signal
  fun connectedSensorSignal(targetId: Int, visitedPool: Set<Int>): Float? {
    val inputs = nodes.filter { it.id in visitedPool && it.type.isInput }
    if (inputs.isEmpty()) return null
    val ultrasonic = inputs.firstOrNull { it.type == WbPartType.ULTRASONIC }
    if (ultrasonic != null) {
      return (1f - (ultrasonic.value / 100f)).coerceIn(0f, 1f)
    }
    val pot = inputs.firstOrNull { it.type == WbPartType.POTENTIOMETER }
    if (pot != null) {
      return pot.value.coerceIn(0f, 1f)
    }
    val btn = inputs.firstOrNull { it.type == WbPartType.BUTTON }
    if (btn != null) {
      return if (btn.value >= 0.5f) 1f else 0f
    }
    return null
  }

  // Does a component share a resistor with power?
  fun hasResistorInComponent(pool: Set<Int>): Float? {
    val resistors = nodes.filter { it.id in pool && it.type == WbPartType.RESISTOR }
    return if (resistors.isEmpty()) null else resistors.sumOf { it.value.toDouble() }.toFloat()
  }

  val states = mutableMapOf<Int, WbNodeState>()
  val warnings = mutableListOf<String>()
  val serialLogs = mutableListOf<String>()
  val energizedWires = mutableSetOf<Pair<Int, Int>>()

  nodes.forEach { n ->
    // Collect power sources reaching n
    val reachingPowers = powerReach.filter { (_, pool) -> n.id in pool }.keys.mapNotNull { nodeMap[it] }
    val bestSource = reachingPowers.maxByOrNull { it.value }
    val pool =
      if (bestSource != null) powerReach[bestSource.id].orEmpty()
      else adj[n.id].orEmpty() + n.id

    val isPowered = bestSource != null
    val supplyV = bestSource?.value ?: 0f
    val totalR = hasResistorInComponent(pool)
    val sensorSig = connectedSensorSignal(n.id, pool)

    when (n.type) {
      WbPartType.ARDUINO -> {
        states[n.id] = WbNodeState(energized = true, powerVoltage = 5f, statusTextBn = "চালু (5.0V)")
      }
      WbPartType.BATTERY -> {
        states[n.id] =
          WbNodeState(
            energized = true,
            powerVoltage = n.value,
            statusTextBn = "পাওয়ার ${fmt1(n.value)}V",
          )
      }
      WbPartType.RESISTOR -> {
        states[n.id] =
          WbNodeState(
            energized = isPowered,
            powerVoltage = supplyV,
            statusTextBn = "${n.value.toInt()} Ω",
          )
      }
      WbPartType.BUTTON -> {
        val pressed = n.value >= 0.5f
        states[n.id] =
          WbNodeState(
            energized = isPowered && pressed,
            signalLevel = if (pressed) 1f else 0f,
            statusTextBn = if (pressed) "চাপা (HIGH)" else "খোলা (LOW)",
          )
      }
      WbPartType.POTENTIOMETER -> {
        val pct = (n.value * 100).toInt()
        states[n.id] =
          WbNodeState(
            energized = isPowered,
            signalLevel = n.value,
            statusTextBn = "$pct% (${(n.value * 1023).toInt()})",
          )
        if (isPowered) serialLogs.add("POT A0 = ${(n.value * 1023).toInt()} ($pct%)")
      }
      WbPartType.ULTRASONIC -> {
        states[n.id] =
          WbNodeState(
            energized = isPowered,
            signalLevel = (1f - n.value / 100f).coerceIn(0f, 1f),
            statusTextBn = "${n.value.toInt()} cm",
          )
        if (isPowered) serialLogs.add("HC-SR04 = ${n.value.toInt()} cm")
      }
      WbPartType.LED -> {
        if (!isPowered) {
          states[n.id] = WbNodeState(statusTextBn = "পাওয়ার নেই")
        } else {
          val effR = (totalR ?: 30f).coerceAtLeast(15f)
          val vf = 2.0f
          val rawCurrentMa = ((supplyV - vf).coerceAtLeast(0f) / effR) * 1000f
          val modulated = if (sensorSig != null) rawCurrentMa * sensorSig else rawCurrentMa
          val over = modulated > 30f && totalR == null
          if (over) {
            warnings.add("LED #${n.id}-এ রেজিস্টর নেই! অতিরিক্ত কারেন্ট (${fmt1(modulated)} mA) — একটি 220Ω রেজিস্টর যুক্ত করুন!")
          }
          states[n.id] =
            WbNodeState(
              energized = modulated > 0.5f,
              powerVoltage = supplyV,
              currentMa = modulated,
              signalLevel = (modulated / 20f).coerceIn(0f, 1.2f),
              isOvercurrent = over,
              statusTextBn =
                when {
                  over -> "ওভার-কারেন্ট!"
                  modulated > 0.5f -> "${fmt1(modulated)} mA"
                  else -> "বন্ধ (0 mA)"
                },
            )
        }
      }
      WbPartType.SERVO -> {
        if (!isPowered) {
          states[n.id] = WbNodeState(statusTextBn = "পাওয়ার নেই")
        } else {
          val sig = sensorSig ?: 0.5f
          val angle = sig * 180f
          val pwm = (500 + sig * 2000).toInt()
          states[n.id] =
            WbNodeState(
              energized = true,
              signalLevel = sig,
              servoAngleDeg = angle,
              statusTextBn = "${angle.toInt()}° (${pwm}µs)",
            )
          serialLogs.add("Servo = ${angle.toInt()}° ($pwm µs)")
        }
      }
      WbPartType.DC_MOTOR -> {
        if (!isPowered) {
          states[n.id] = WbNodeState(statusTextBn = "পাওয়ার নেই")
        } else {
          val sig = sensorSig ?: 1f
          val rpm = sig * 240f
          states[n.id] =
            WbNodeState(
              energized = rpm > 5f,
              signalLevel = sig,
              motorRpm = rpm,
              statusTextBn = "${rpm.toInt()} RPM",
            )
          serialLogs.add("Motor = ${rpm.toInt()} RPM")
        }
      }
      WbPartType.BUZZER -> {
        val ultrasonicNode = nodes.firstOrNull { it.id in pool && it.type == WbPartType.ULTRASONIC }
        val triggered =
          when {
            !isPowered -> false
            ultrasonicNode != null -> ultrasonicNode.value < 30f
            sensorSig != null -> sensorSig > 0.2f
            else -> true
          }
        states[n.id] =
          WbNodeState(
            energized = triggered,
            signalLevel = if (triggered) 1f else 0f,
            statusTextBn = if (triggered) "BEEP! চালু" else "নীরব",
          )
        if (triggered) serialLogs.add("Buzzer: ALERT ON")
      }
    }
  }

  wires.forEach { w ->
    val a = states[w.fromId]?.energized == true
    val b = states[w.toId]?.energized == true
    if (a && b) energizedWires.add(w.fromId to w.toId)
  }

  val code = generateArduinoCode(nodes)
  return WbSimulationResult(
    nodeStates = states,
    energizedWires = energizedWires,
    warnings = warnings,
    serialLogs = serialLogs.take(5),
    generatedCode = code,
  )
}

private fun generateArduinoCode(nodes: List<WbNode>): String {
  val hasLed = nodes.any { it.type == WbPartType.LED }
  val hasServo = nodes.any { it.type == WbPartType.SERVO }
  val hasMotor = nodes.any { it.type == WbPartType.DC_MOTOR }
  val hasBuzzer = nodes.any { it.type == WbPartType.BUZZER }
  val hasSonar = nodes.any { it.type == WbPartType.ULTRASONIC }
  val hasPot = nodes.any { it.type == WbPartType.POTENTIOMETER }
  val hasBtn = nodes.any { it.type == WbPartType.BUTTON }

  val sb = StringBuilder()
  if (hasServo) sb.appendLine("#include <Servo.h>\nServo servo1;")
  if (hasLed) sb.appendLine("const int LED_PIN = 6;")
  if (hasMotor) sb.appendLine("const int MOTOR_PWM = 5;")
  if (hasBuzzer) sb.appendLine("const int BUZZER_PIN = 8;")
  if (hasBtn) sb.appendLine("const int BTN_PIN = 2;")
  if (hasSonar) sb.appendLine("const int TRIG = 9, ECHO = 10;")
  if (hasPot) sb.appendLine("const int POT_PIN = A0;")

  sb.appendLine("\nvoid setup() {")
  sb.appendLine("  Serial.begin(115200);")
  if (hasLed) sb.appendLine("  pinMode(LED_PIN, OUTPUT);")
  if (hasMotor) sb.appendLine("  pinMode(MOTOR_PWM, OUTPUT);")
  if (hasBuzzer) sb.appendLine("  pinMode(BUZZER_PIN, OUTPUT);")
  if (hasBtn) sb.appendLine("  pinMode(BTN_PIN, INPUT_PULLUP);")
  if (hasSonar) sb.appendLine("  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT);")
  if (hasServo) sb.appendLine("  servo1.attach(3);")
  sb.appendLine("}\n\nvoid loop() {")
  if (hasSonar) {
    sb.appendLine("  digitalWrite(TRIG, LOW); delayMicroseconds(2);")
    sb.appendLine("  digitalWrite(TRIG, HIGH); delayMicroseconds(10);")
    sb.appendLine("  digitalWrite(TRIG, LOW);")
    sb.appendLine("  float cm = pulseIn(ECHO, HIGH, 25000) * 0.0343 / 2.0;")
    sb.appendLine("  int val = map(constrain((int)cm, 2, 100), 100, 2, 0, 255);")
  } else if (hasPot) {
    sb.appendLine("  int val = map(analogRead(POT_PIN), 0, 1023, 0, 255);")
  } else if (hasBtn) {
    sb.appendLine("  int val = (digitalRead(BTN_PIN) == LOW) ? 255 : 0;")
  } else {
    sb.appendLine("  int val = 200;")
  }
  if (hasLed) sb.appendLine("  analogWrite(LED_PIN, val);")
  if (hasMotor) sb.appendLine("  analogWrite(MOTOR_PWM, val);")
  if (hasServo) sb.appendLine("  servo1.write(map(val, 0, 255, 0, 180));")
  if (hasBuzzer) sb.appendLine("  digitalWrite(BUZZER_PIN, val > 180 ? HIGH : LOW);")
  sb.appendLine("  delay(50);\n}")
  return sb.toString()
}

fun wbPreset(index: Int): Pair<List<WbNode>, List<WbWire>> =
  when (index) {
    0 -> { // Safe LED + Resistor
      val nodes =
        listOf(
          WbNode(1, WbPartType.ARDUINO, 0.22f, 0.50f),
          WbNode(2, WbPartType.RESISTOR, 0.52f, 0.30f, 220f),
          WbNode(3, WbPartType.LED, 0.80f, 0.50f),
        )
      nodes to listOf(WbWire(1, 2), WbWire(2, 3))
    }
    1 -> { // Smart Ultrasonic Radar + Servo + Buzzer
      val nodes =
        listOf(
          WbNode(1, WbPartType.ARDUINO, 0.48f, 0.54f),
          WbNode(2, WbPartType.ULTRASONIC, 0.18f, 0.26f, 24f),
          WbNode(3, WbPartType.SERVO, 0.80f, 0.28f),
          WbNode(4, WbPartType.BUZZER, 0.80f, 0.78f),
        )
      nodes to listOf(WbWire(2, 1), WbWire(1, 3), WbWire(1, 4))
    }
    2 -> { // Variable Speed Motor + Potentiometer
      val nodes =
        listOf(
          WbNode(1, WbPartType.ARDUINO, 0.48f, 0.52f),
          WbNode(2, WbPartType.POTENTIOMETER, 0.18f, 0.52f, 0.72f),
          WbNode(3, WbPartType.DC_MOTOR, 0.80f, 0.34f),
          WbNode(4, WbPartType.RESISTOR, 0.52f, 0.82f, 220f),
          WbNode(5, WbPartType.LED, 0.82f, 0.76f),
        )
      nodes to listOf(WbWire(2, 1), WbWire(1, 3), WbWire(1, 4), WbWire(4, 5))
    }
    else -> { // Push Button Alarm
      val nodes =
        listOf(
          WbNode(1, WbPartType.BATTERY, 0.18f, 0.50f, 9f),
          WbNode(2, WbPartType.BUTTON, 0.45f, 0.50f, 1f),
          WbNode(3, WbPartType.BUZZER, 0.78f, 0.30f),
          WbNode(4, WbPartType.RESISTOR, 0.62f, 0.74f, 330f),
          WbNode(5, WbPartType.LED, 0.84f, 0.74f),
        )
      nodes to listOf(WbWire(1, 2), WbWire(2, 3), WbWire(2, 4), WbWire(4, 5))
    }
  }

private fun fmt1(v: Float): String = String.format(Locale.US, "%.1f", v)
