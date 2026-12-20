package com.example.ui.simulators

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.AddCircleOutline
import androidx.compose.material.icons.rounded.ClearAll
import androidx.compose.material.icons.rounded.Pause
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material3.Button
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Slider
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.ui.components.TelemetryMetricCard
import com.example.ui.theme.AmberCopper
import com.example.ui.theme.CoralAlert
import com.example.ui.theme.CyanElectric
import com.example.ui.theme.EmeraldSignal
import com.example.ui.theme.JetBrainsMono
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.hypot
import kotlin.math.sin

private data class Obstacle(val x: Float, val y: Float, val r: Float)

@Composable
fun RobotArenaSimulator(modifier: Modifier = Modifier) {
  var mode by remember { mutableIntStateOf(0) } // 0 = Obstacle Avoider, 1 = Line Follower
  var running by remember { mutableStateOf(true) }

  // Normalized coordinates (0..1) inside arena
  var robotX by remember { mutableFloatStateOf(0.25f) }
  var robotY by remember { mutableFloatStateOf(0.50f) }
  var robotAngle by remember { mutableFloatStateOf(0f) } // radians
  var sonarDistCm by remember { mutableFloatStateOf(180f) }
  var leftPwm by remember { mutableIntStateOf(165) }
  var rightPwm by remember { mutableIntStateOf(165) }
  var irLeft by remember { mutableStateOf(false) }
  var irCenter by remember { mutableStateOf(true) }
  var irRight by remember { mutableStateOf(false) }

  var lineT by remember { mutableFloatStateOf(0f) }
  var robotSpeed by remember { mutableFloatStateOf(1.0f) }
  var draggingObstacleIdx by remember { mutableIntStateOf(-1) }

  val obstacles = remember {
    mutableStateListOf(
      Obstacle(0.55f, 0.36f, 0.08f),
      Obstacle(0.68f, 0.68f, 0.07f),
      Obstacle(0.32f, 0.24f, 0.065f),
    )
  }
  val trail = remember { mutableStateListOf<Offset>() }

  fun resetArena() {
    trail.clear()
    if (mode == 0) {
      robotX = 0.22f
      robotY = 0.55f
      robotAngle = -0.25f
    } else {
      lineT = 0f
    }
  }

  LaunchedEffect(running, mode) {
    var last = withFrameNanos { it }
    var trailTimer = 0f
    while (true) {
      val now = withFrameNanos { it }
      val dt = ((now - last) / 1_000_000_000f).coerceAtMost(0.05f)
      last = now
      if (running) {
        if (mode == 0) {
          // Raycast ultrasonic sensor forward in normalized space
          var hitDist = 0.45f
          val steps = 28
          for (s in 1..steps) {
            val d = s * (0.45f / steps)
            val rx = robotX + cos(robotAngle) * d
            val ry = robotY + sin(robotAngle) * d
            val outOfBounds = rx < 0.06f || rx > 0.94f || ry < 0.06f || ry > 0.94f
            val hitObs = obstacles.any { hypot(rx - it.x, ry - it.y) < it.r + 0.03f }
            if (outOfBounds || hitObs) {
              hitDist = d
              break
            }
          }
          sonarDistCm = (hitDist / 0.45f) * 200f

          // Steering decision based on ultrasonic distance
          if (sonarDistCm < 55f) {
            // Check left vs right open clearance
            val leftX = robotX + cos(robotAngle - 0.8f) * 0.22f
            val leftY = robotY + sin(robotAngle - 0.8f) * 0.22f
            val leftClear =
              leftX in 0.08f..0.92f &&
                leftY in 0.08f..0.92f &&
                obstacles.none { hypot(leftX - it.x, leftY - it.y) < it.r + 0.05f }
            val turnDir = if (leftClear) -1f else 1f
            robotAngle += turnDir * 2.5f * dt
            leftPwm = if (turnDir < 0) -120 else 170
            rightPwm = if (turnDir < 0) 170 else -120
          } else {
            val speed = 0.20f * robotSpeed
            robotX = (robotX + cos(robotAngle) * speed * dt).coerceIn(0.08f, 0.92f)
            robotY = (robotY + sin(robotAngle) * speed * dt).coerceIn(0.08f, 0.92f)
            leftPwm = (185 * robotSpeed).toInt().coerceIn(60, 255)
            rightPwm = (185 * robotSpeed).toInt().coerceIn(60, 255)
          }
        } else {
          // Oval Line Follower Track simulation
          lineT = (lineT + dt * 0.65f * robotSpeed) % (2f * Math.PI.toFloat())
          val cx = 0.5f
          val cy = 0.5f
          val rx = 0.34f
          val ry = 0.28f
          val x = cx + cos(lineT) * rx
          val y = cy + sin(lineT) * ry + sin(lineT * 2f) * 0.055f
          val dx = -sin(lineT) * rx
          val dy = cos(lineT) * ry + cos(lineT * 2f) * 0.11f
          robotAngle = atan2(dy, dx)
          robotX = x
          robotY = y
          val curvature = cos(lineT * 2f)
          irCenter = true
          irLeft = curvature > 0.35f
          irRight = curvature < -0.35f
          leftPwm = (165 - curvature * 55).toInt().coerceIn(80, 230)
          rightPwm = (165 + curvature * 55).toInt().coerceIn(80, 230)
          sonarDistCm = 140f
        }

        trailTimer += dt
        if (trailTimer > 0.06f) {
          trailTimer = 0f
          trail.add(Offset(robotX, robotY))
          if (trail.size > 48) trail.removeAt(0)
        }
      }
    }
  }

  Column(modifier = modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
    // Mode selector
    Row(
      modifier = Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()),
      horizontalArrangement = Arrangement.spacedBy(8.dp),
    ) {
      FilterChip(
        selected = mode == 0,
        onClick = {
          mode = 0
          resetArena()
        },
        label = { Text("অবস্ট্যাকল অ্যাভয়ডার (HC-SR04)") },
        modifier = Modifier.testTag("arena_mode_obstacle"),
      )
      FilterChip(
        selected = mode == 1,
        onClick = {
          mode = 1
          resetArena()
        },
        label = { Text("লাইন ফলোয়ার (3-IR)") },
        modifier = Modifier.testTag("arena_mode_line"),
      )
    }

    // Arena Canvas
    Surface(
      modifier = Modifier.fillMaxWidth(),
      color = Color(0xFF0A1018),
      shape = RoundedCornerShape(20.dp),
      border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
    ) {
      Canvas(
        modifier =
          Modifier.fillMaxWidth()
            .height(270.dp)
            .pointerInput(mode) {
              if (mode == 0) {
                detectDragGestures(
                  onDragStart = { start ->
                    val nx = start.x / size.width
                    val ny = start.y / size.height
                    draggingObstacleIdx =
                      obstacles.indexOfFirst { hypot(nx - it.x, ny - it.y) < it.r + 0.05f }
                  },
                  onDragEnd = { draggingObstacleIdx = -1 },
                  onDragCancel = { draggingObstacleIdx = -1 },
                  onDrag = { change, _ ->
                    if (draggingObstacleIdx >= 0) {
                      change.consume()
                      val nx = (change.position.x / size.width).coerceIn(0.12f, 0.88f)
                      val ny = (change.position.y / size.height).coerceIn(0.12f, 0.88f)
                      val old = obstacles[draggingObstacleIdx]
                      obstacles[draggingObstacleIdx] = old.copy(x = nx, y = ny)
                    }
                  },
                )
              }
            }
      ) {
        val w = size.width
        val h = size.height
        val step = 30.dp.toPx()
        var gx = 0f
        while (gx < w) {
          drawLine(Color(0xFF142131), Offset(gx, 0f), Offset(gx, h), 1f)
          gx += step
        }
        var gy = 0f
        while (gy < h) {
          drawLine(Color(0xFF142131), Offset(0f, gy), Offset(w, gy), 1f)
          gy += step
        }

        // Line track in Line Follower mode
        if (mode == 1) {
          val trackPath = Path()
          val samples = 100
          for (i in 0..samples) {
            val t = i.toFloat() / samples * 2f * Math.PI.toFloat()
            val tx = (0.5f + cos(t) * 0.34f) * w
            val ty = (0.5f + sin(t) * 0.28f + sin(t * 2f) * 0.055f) * h
            if (i == 0) trackPath.moveTo(tx, ty) else trackPath.lineTo(tx, ty)
          }
          trackPath.close()
          drawPath(trackPath, Color(0xFF243448), style = Stroke(width = 24.dp.toPx()))
          drawPath(trackPath, Color(0xFF04070B), style = Stroke(width = 14.dp.toPx()))
        }

        // Trail
        if (trail.size > 1) {
          val path = Path()
          trail.forEachIndexed { idx, pt ->
            val p = Offset(pt.x * w, pt.y * h)
            if (idx == 0) path.moveTo(p.x, p.y) else path.lineTo(p.x, p.y)
          }
          drawPath(path, CyanElectric.copy(alpha = 0.45f), style = Stroke(width = 3.dp.toPx()))
        }

        // Draggable obstacles
        if (mode == 0) {
          obstacles.forEach { obs ->
            val c = Offset(obs.x * w, obs.y * h)
            val rad = obs.r * minOf(w, h)
            drawCircle(CoralAlert.copy(alpha = 0.25f), rad, c)
            drawCircle(CoralAlert, rad, c, style = Stroke(width = 2.dp.toPx()))
          }
        }

        // Robot position & ultrasonic cone
        val rp = Offset(robotX * w, robotY * h)
        val deg = Math.toDegrees(robotAngle.toDouble()).toFloat()

        rotate(degrees = deg, pivot = rp) {
          if (mode == 0) {
            val coneLen = (sonarDistCm / 200f) * 0.42f * minOf(w, h)
            val conePath =
              Path().apply {
                moveTo(rp.x + 12.dp.toPx(), rp.y)
                lineTo(rp.x + 12.dp.toPx() + coneLen, rp.y - coneLen * 0.34f)
                lineTo(rp.x + 12.dp.toPx() + coneLen, rp.y + coneLen * 0.34f)
                close()
              }
            val coneColor = if (sonarDistCm < 55f) CoralAlert else CyanElectric
            drawPath(conePath, coneColor.copy(alpha = 0.22f))
            drawPath(conePath, coneColor.copy(alpha = 0.7f), style = Stroke(width = 1.5.dp.toPx()))
          }

          // Chassis
          drawRoundRect(
            color = EmeraldSignal,
            topLeft = Offset(rp.x - 16.dp.toPx(), rp.y - 12.dp.toPx()),
            size = androidx.compose.ui.geometry.Size(32.dp.toPx(), 24.dp.toPx()),
            cornerRadius = androidx.compose.ui.geometry.CornerRadius(6.dp.toPx(), 6.dp.toPx()),
          )
          // Wheels
          drawRect(Color(0xFF1F2D3D), Offset(rp.x - 10.dp.toPx(), rp.y - 16.dp.toPx()), androidx.compose.ui.geometry.Size(16.dp.toPx(), 5.dp.toPx()))
          drawRect(Color(0xFF1F2D3D), Offset(rp.x - 10.dp.toPx(), rp.y + 11.dp.toPx()), androidx.compose.ui.geometry.Size(16.dp.toPx(), 5.dp.toPx()))
          // Front indicator
          drawCircle(AmberCopper, 4.dp.toPx(), Offset(rp.x + 11.dp.toPx(), rp.y))
        }
      }
    }

    Text(
      text =
        if (mode == 0) "ইঙ্গিত: লাল বাধাগুলো আঙুল দিয়ে ড্র্যাগ করে সরান এবং রোবটের আল্ট্রাসনিক রিঅ্যাকশন দেখুন।"
        else "ইঙ্গিত: ৩টি IR সেন্সর (L / C / R) কালো লাইন শনাক্ত করে মোটর PWM পরিবর্তন করছে।",
      style = MaterialTheme.typography.bodySmall,
      color = MaterialTheme.colorScheme.onSurfaceVariant,
    )

    // Telemetry readouts
    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
      if (mode == 0) {
        TelemetryMetricCard(
          "আল্ট্রাসনিক",
          "${sonarDistCm.toInt()} cm",
          if (sonarDistCm < 55f) CoralAlert else CyanElectric,
          Modifier.weight(1f),
        )
      } else {
        TelemetryMetricCard(
          "IR (L/C/R)",
          "${if (irLeft) 1 else 0} | ${if (irCenter) 1 else 0} | ${if (irRight) 1 else 0}",
          AmberCopper,
          Modifier.weight(1f),
        )
      }
      TelemetryMetricCard("বাম PWM", "$leftPwm", EmeraldSignal, Modifier.weight(1f))
      TelemetryMetricCard("ডান PWM", "$rightPwm", EmeraldSignal, Modifier.weight(1f))
    }

    Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
      Button(
        onClick = { running = !running },
        modifier = Modifier.weight(1f).testTag("arena_toggle_run"),
      ) {
        Icon(if (running) Icons.Rounded.Pause else Icons.Rounded.PlayArrow, null)
        Spacer(modifier = Modifier.width(6.dp))
        Text(if (running) "বিরতি" else "চালু করুন")
      }
      OutlinedButton(
        onClick = { resetArena() },
        modifier = Modifier.weight(1f).testTag("arena_reset_button"),
      ) {
        Icon(Icons.Rounded.Refresh, null)
        Spacer(modifier = Modifier.width(6.dp))
        Text("রিসেট")
      }
    }

    // Robot Speed & Obstacle Builder Controls
    Surface(
      color = MaterialTheme.colorScheme.surfaceContainer,
      shape = RoundedCornerShape(16.dp),
      border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
      modifier = Modifier.fillMaxWidth(),
    ) {
      Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
          Text("রোবটের গতি (Speed)", style = MaterialTheme.typography.labelLarge)
          Text("${String.format(java.util.Locale.US, "%.1f", robotSpeed)}×", fontFamily = JetBrainsMono, color = CyanElectric)
        }
        Slider(value = robotSpeed, onValueChange = { robotSpeed = it }, valueRange = 0.4f..2.0f)
        if (mode == 0) {
          Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
            OutlinedButton(
              onClick = {
                val ox = 0.25f + (obstacles.size * 0.19f) % 0.58f
                val oy = 0.22f + (obstacles.size * 0.23f) % 0.58f
                obstacles.add(Obstacle(ox, oy, 0.065f))
              },
              modifier = Modifier.weight(1f).testTag("arena_add_obstacle"),
            ) {
              Icon(Icons.Rounded.AddCircleOutline, null)
              Spacer(modifier = Modifier.width(4.dp))
              Text("বাধা যোগ")
            }
            OutlinedButton(
              onClick = { obstacles.clear() },
              modifier = Modifier.weight(1f).testTag("arena_clear_obstacles"),
            ) {
              Icon(Icons.Rounded.ClearAll, null)
              Spacer(modifier = Modifier.width(4.dp))
              Text("বাধা মুছুন")
            }
          }
        }
      }
    }
  }
}
