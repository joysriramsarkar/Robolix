package com.example.ui.simulators

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.example.ui.components.TelemetryMetricCard
import com.example.ui.theme.AmberCopper
import com.example.ui.theme.CoralAlert
import com.example.ui.theme.CyanElectric
import com.example.ui.theme.EmeraldSignal
import com.example.ui.theme.JetBrainsMono
import java.util.Locale
import kotlin.math.PI
import kotlin.math.acos
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.hypot
import kotlin.math.sin

@Composable
fun RobotArmSimulator(modifier: Modifier = Modifier) {
  val l1 = 100f // cm equivalent visual units
  val l2 = 85f

  var ikMode by remember { mutableStateOf(true) }
  var theta1Deg by remember { mutableFloatStateOf(42f) }
  var theta2Deg by remember { mutableFloatStateOf(65f) }
  var outOfReach by remember { mutableStateOf(false) }

  fun solveIk(tx: Float, ty: Float) {
    val dist = hypot(tx, ty)
    val maxReach = l1 + l2
    val minReach = kotlin.math.abs(l1 - l2)
    outOfReach = dist > maxReach || dist < minReach
    val clampedD = dist.coerceIn(minReach + 1f, maxReach - 1f)
    val scale = if (dist > 0.01f) clampedD / dist else 1f
    val x = tx * scale
    val y = ty * scale
    val cosT2 = ((x * x + y * y - l1 * l1 - l2 * l2) / (2f * l1 * l2)).coerceIn(-1f, 1f)
    val t2 = acos(cosT2)
    val t1 = atan2(y, x) - atan2(l2 * sin(t2), l1 + l2 * cos(t2))
    theta1Deg = Math.toDegrees(t1.toDouble()).toFloat().coerceIn(0f, 180f)
    theta2Deg = Math.toDegrees(t2.toDouble()).toFloat().coerceIn(0f, 160f)
  }

  val t1Rad = (theta1Deg * PI / 180.0).toFloat()
  val t2Rad = (theta2Deg * PI / 180.0).toFloat()
  val elbowX = l1 * cos(t1Rad)
  val elbowY = l1 * sin(t1Rad)
  val endX = elbowX + l2 * cos(t1Rad + t2Rad)
  val endY = elbowY + l2 * sin(t1Rad + t2Rad)

  val pwm1 = (500 + (theta1Deg / 180f) * 2000f).toInt()
  val pwm2 = (500 + (theta2Deg / 180f) * 2000f).toInt()

  Column(modifier = modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
      FilterChip(
        selected = ikMode,
        onClick = { ikMode = true },
        label = { Text("IK (টার্গেট ড্র্যাগ)") },
        modifier = Modifier.testTag("arm_mode_ik"),
      )
      FilterChip(
        selected = !ikMode,
        onClick = { ikMode = false },
        label = { Text("FK (জয়েন্ট স্লাইডার)") },
        modifier = Modifier.testTag("arm_mode_fk"),
      )
    }

    Surface(
      modifier = Modifier.fillMaxWidth(),
      color = Color(0xFF0A1018),
      shape = RoundedCornerShape(20.dp),
      border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
    ) {
      Canvas(
        modifier =
          Modifier.fillMaxWidth()
            .height(260.dp)
            .pointerInput(ikMode) {
              if (ikMode) {
                detectTapGestures { offset ->
                  val originX = size.width * 0.5f
                  val originY = size.height * 0.84f
                  val pxScale = minOf(size.width * 0.42f, size.height * 0.72f) / (l1 + l2)
                  solveIk((offset.x - originX) / pxScale, (originY - offset.y) / pxScale)
                }
              }
            }
            .pointerInput(ikMode) {
              if (ikMode) {
                detectDragGestures { change, _ ->
                  change.consume()
                  val originX = size.width * 0.5f
                  val originY = size.height * 0.84f
                  val pxScale = minOf(size.width * 0.42f, size.height * 0.72f) / (l1 + l2)
                  solveIk((change.position.x - originX) / pxScale, (originY - change.position.y) / pxScale)
                }
              }
            }
      ) {
        val origin = Offset(size.width * 0.5f, size.height * 0.84f)
        val pxScale = minOf(size.width * 0.42f, size.height * 0.72f) / (l1 + l2)

        // Grid
        val step = 28.dp.toPx()
        var gx = 0f
        while (gx < size.width) {
          drawLine(Color(0xFF142131), Offset(gx, 0f), Offset(gx, size.height), 1f)
          gx += step
        }
        var gy = 0f
        while (gy < size.height) {
          drawLine(Color(0xFF142131), Offset(0f, gy), Offset(size.width, gy), 1f)
          gy += step
        }

        // Reachable workspace dashed circle
        drawCircle(
          color = CyanElectric.copy(alpha = 0.25f),
          radius = (l1 + l2) * pxScale,
          center = origin,
          style = Stroke(width = 1.5.dp.toPx(), pathEffect = PathEffect.dashPathEffect(floatArrayOf(12f, 10f))),
        )

        val elbow = Offset(origin.x + elbowX * pxScale, origin.y - elbowY * pxScale)
        val end = Offset(origin.x + endX * pxScale, origin.y - endY * pxScale)

        // Ground base line
        drawLine(Color(0xFF3E536E), Offset(origin.x - 90.dp.toPx(), origin.y), Offset(origin.x + 90.dp.toPx(), origin.y), 4.dp.toPx(), StrokeCap.Round)

        // Link 1 & Link 2
        drawLine(CyanElectric, origin, elbow, 14.dp.toPx(), StrokeCap.Round)
        drawLine(AmberCopper, elbow, end, 11.dp.toPx(), StrokeCap.Round)

        // Joints
        drawCircle(Color(0xFF0A1018), 11.dp.toPx(), origin)
        drawCircle(CyanElectric, 7.dp.toPx(), origin)
        drawCircle(Color(0xFF0A1018), 9.dp.toPx(), elbow)
        drawCircle(AmberCopper, 5.5.dp.toPx(), elbow)

        // End-effector gripper target
        drawCircle(if (outOfReach) CoralAlert else EmeraldSignal, 9.dp.toPx(), end)
        drawCircle(Color.White.copy(alpha = 0.8f), 14.dp.toPx(), end, style = Stroke(width = 2.dp.toPx()))
      }
    }

    Text(
      text =
        if (ikMode) "ইঙ্গিত: গ্রিডের যেকোনো জায়গায় ট্যাপ বা ড্র্যাগ করুন — রোবটের কোণ স্বয়ংক্রিয়ভাবে হিসাব হবে।"
        else "ইঙ্গিত: নিচের θ1 ও θ2 স্লাইডার ঘুরিয়ে Forward Kinematics পর্যবেক্ষণ করুন।",
      style = MaterialTheme.typography.bodySmall,
      color = if (outOfReach) CoralAlert else MaterialTheme.colorScheme.onSurfaceVariant,
    )

    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
      TelemetryMetricCard("টার্গেট X, Y", "${endX.toInt()}, ${endY.toInt()}", EmeraldSignal, Modifier.weight(1.2f))
      TelemetryMetricCard("Servo 1", "$pwm1 µs", CyanElectric, Modifier.weight(1f))
      TelemetryMetricCard("Servo 2", "$pwm2 µs", AmberCopper, Modifier.weight(1f))
    }

    Surface(
      modifier = Modifier.fillMaxWidth(),
      color = MaterialTheme.colorScheme.surfaceContainer,
      shape = RoundedCornerShape(18.dp),
      border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
    ) {
      Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
          Text("শোল্ডার কোণ (θ1)", style = MaterialTheme.typography.labelLarge)
          Text("${String.format(Locale.US, "%.1f", theta1Deg)}°", fontFamily = JetBrainsMono, color = CyanElectric, fontWeight = FontWeight.Bold)
        }
        Slider(
          value = theta1Deg,
          onValueChange = { theta1Deg = it },
          valueRange = 0f..180f,
          enabled = !ikMode,
          colors = SliderDefaults.colors(thumbColor = CyanElectric, activeTrackColor = CyanElectric),
          modifier = Modifier.testTag("arm_theta1_slider"),
        )
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
          Text("এলবো কোণ (θ2)", style = MaterialTheme.typography.labelLarge)
          Text("${String.format(Locale.US, "%.1f", theta2Deg)}°", fontFamily = JetBrainsMono, color = AmberCopper, fontWeight = FontWeight.Bold)
        }
        Slider(
          value = theta2Deg,
          onValueChange = { theta2Deg = it },
          valueRange = 0f..160f,
          enabled = !ikMode,
          colors = SliderDefaults.colors(thumbColor = AmberCopper, activeTrackColor = AmberCopper),
          modifier = Modifier.testTag("arm_theta2_slider"),
        )
      }
    }
  }
}
