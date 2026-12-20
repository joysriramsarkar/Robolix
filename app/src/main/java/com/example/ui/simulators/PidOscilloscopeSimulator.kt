package com.example.ui.simulators

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.rememberScrollState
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
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.drawscope.Stroke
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
import java.util.Locale
import kotlin.math.abs

@Composable
fun PidOscilloscopeSimulator(modifier: Modifier = Modifier) {
  var kp by remember { mutableFloatStateOf(4.2f) }
  var ki by remember { mutableFloatStateOf(0.8f) }
  var kd by remember { mutableFloatStateOf(1.9f) }
  var target by remember { mutableFloatStateOf(1.0f) }

  // Compute real step-response physics simulation
  val (samples, overshootPct, riseTimeSec, steadyError) =
    remember(kp, ki, kd, target) {
      val dt = 0.02f
      val count = 200
      val data = ArrayList<Float>(count)
      var pos = 0f
      var vel = 0f
      var integral = 0f
      var prevErr = target
      var maxPos = 0f
      var riseIdx = -1

      for (i in 0 until count) {
        val err = target - pos
        integral = (integral + err * dt).coerceIn(-10f, 10f)
        val deriv = (err - prevErr) / dt
        prevErr = err
        val u = kp * err + ki * integral + kd * deriv
        // Second-order plant: accel = u - damping*vel
        val accel = (u - 0.6f * vel).coerceIn(-40f, 40f)
        vel += accel * dt
        pos += vel * dt
        data.add(pos)
        if (pos > maxPos) maxPos = pos
        if (riseIdx == -1 && pos >= target * 0.9f) riseIdx = i
      }
      val overshoot = if (target > 0.01f) ((maxPos - target) / target * 100f).coerceAtLeast(0f) else 0f
      val riseTime = if (riseIdx >= 0) riseIdx * dt else 4.0f
      val ssErr = abs(target - data.last())
      listOf(data, overshoot, riseTime, ssErr)
    }

  @Suppress("UNCHECKED_CAST")
  val response = samples as List<Float>
  val overshoot = overshootPct as Float
  val riseTime = riseTimeSec as Float
  val steadyErr = steadyError as Float

  Column(modifier = modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
    // Preset buttons
    Row(
      modifier = Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()),
      horizontalArrangement = Arrangement.spacedBy(6.dp),
    ) {
      FilterChip(
        selected = kp == 7.5f && ki == 0f && kd == 0f,
        onClick = { kp = 7.5f; ki = 0f; kd = 0f },
        label = { Text("P-Only", fontSize = 11.sp) },
        modifier = Modifier.testTag("pid_preset_p"),
      )
      FilterChip(
        selected = kp == 4.5f && ki == 1.6f && kd == 0.4f,
        onClick = { kp = 4.5f; ki = 1.6f; kd = 0.4f },
        label = { Text("PI", fontSize = 11.sp) },
        modifier = Modifier.testTag("pid_preset_pi"),
      )
      FilterChip(
        selected = kp == 4.2f && ki == 0.8f && kd == 1.9f,
        onClick = { kp = 4.2f; ki = 0.8f; kd = 1.9f },
        label = { Text("PID (সেরা)", fontSize = 11.sp) },
        modifier = Modifier.testTag("pid_preset_pid"),
      )
      FilterChip(
        selected = kp == 1.8f && ki == 0.1f && kd == 3.2f,
        onClick = { kp = 1.8f; ki = 0.1f; kd = 3.2f },
        label = { Text("ধীর", fontSize = 11.sp) },
        modifier = Modifier.testTag("pid_preset_slow"),
      )
    }

    // Oscilloscope Canvas
    Surface(
      modifier = Modifier.fillMaxWidth(),
      color = Color(0xFF0A1018),
      shape = RoundedCornerShape(20.dp),
      border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
    ) {
      Canvas(modifier = Modifier.fillMaxWidth().height(220.dp).padding(12.dp)) {
        val w = size.width
        val h = size.height
        val maxY = 1.8f

        // Grid
        for (i in 0..4) {
          val y = h * (i / 4f)
          drawLine(Color(0xFF162436), Offset(0f, y), Offset(w, y), 1f)
        }
        for (i in 0..6) {
          val x = w * (i / 6f)
          drawLine(Color(0xFF162436), Offset(x, 0f), Offset(x, h), 1f)
        }

        // Target setpoint dashed line
        val targetY = h - (target / maxY).coerceIn(0.05f, 0.95f) * h
        drawLine(
          color = AmberCopper,
          start = Offset(0f, targetY),
          end = Offset(w, targetY),
          strokeWidth = 2.dp.toPx(),
          pathEffect = PathEffect.dashPathEffect(floatArrayOf(12f, 8f)),
        )

        // Response curve
        val path = Path()
        response.forEachIndexed { idx, value ->
          val x = (idx.toFloat() / (response.size - 1)) * w
          val y = (h - (value / maxY) * h).coerceIn(4f, h - 4f)
          if (idx == 0) path.moveTo(x, y) else path.lineTo(x, y)
        }
        drawPath(path, CyanElectric, style = Stroke(width = 3.dp.toPx()))
      }
    }

    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
      TelemetryMetricCard("ওভারশুট", "${overshoot.toInt()}%", if (overshoot > 20f) CoralAlert else EmeraldSignal, Modifier.weight(1f))
      TelemetryMetricCard("রাইজ টাইম", "${String.format(Locale.US, "%.2f", riseTime)}s", CyanElectric, Modifier.weight(1f))
      TelemetryMetricCard("স্থায়ী ত্রুটি", String.format(Locale.US, "%.2f", steadyErr), AmberCopper, Modifier.weight(1f))
    }

    // Sliders
    Surface(
      modifier = Modifier.fillMaxWidth(),
      color = MaterialTheme.colorScheme.surfaceContainer,
      shape = RoundedCornerShape(18.dp),
      border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
    ) {
      Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
        PidSliderRow("Kp (Proportional)", kp, CyanElectric, 0f..12f, "pid_kp_slider") { kp = it }
        PidSliderRow("Ki (Integral)", ki, AmberCopper, 0f..4f, "pid_ki_slider") { ki = it }
        PidSliderRow("Kd (Derivative)", kd, EmeraldSignal, 0f..5f, "pid_kd_slider") { kd = it }
      }
    }
  }
}

@Composable
private fun PidSliderRow(
  label: String,
  value: Float,
  accent: Color,
  range: ClosedFloatingPointRange<Float>,
  tag: String,
  onChange: (Float) -> Unit,
) {
  Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
    Text(label, style = MaterialTheme.typography.labelLarge)
    Text(String.format(Locale.US, "%.2f", value), fontFamily = JetBrainsMono, color = accent, fontWeight = FontWeight.Bold)
  }
  Slider(
    value = value,
    onValueChange = onChange,
    valueRange = range,
    colors = SliderDefaults.colors(thumbColor = accent, activeTrackColor = accent),
    modifier = Modifier.testTag(tag),
  )
}
