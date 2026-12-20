package com.example.ui.simulators

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Bolt
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.PowerSettingsNew
import androidx.compose.material.icons.rounded.Warning
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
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
import kotlin.math.PI
import kotlin.math.min
import kotlin.math.sin

private data class LedPreset(val nameBn: String, val vf: Float, val color: Color)

private val ledPresets =
  listOf(
    LedPreset("লাল", 1.8f, Color(0xFFFF3D57)),
    LedPreset("সবুজ", 2.1f, Color(0xFF00E676)),
    LedPreset("হলুদ", 2.0f, Color(0xFFFFD740)),
    LedPreset("নীল", 3.0f, Color(0xFF29B6F6)),
  )

@Composable
fun CircuitSimulator(modifier: Modifier = Modifier) {
  var voltage by remember { mutableFloatStateOf(5.0f) }
  var resistance by remember { mutableFloatStateOf(220f) }
  var selectedLedIdx by remember { mutableIntStateOf(0) }
  var powerOn by remember { mutableStateOf(true) }
  var phase by remember { mutableFloatStateOf(0f) }

  val led = ledPresets[selectedLedIdx]
  val currentMa =
    if (powerOn && voltage > led.vf) ((voltage - led.vf) / resistance) * 1000f else 0f
  val resistorDropV = if (powerOn && voltage > led.vf) voltage - led.vf else 0f
  val powerMw = currentMa * voltage
  val recommendedOhm = if (voltage > led.vf) ((voltage - led.vf) / 0.015f).toInt() else 0

  val statusInfo =
    when {
      !powerOn -> Triple("সুইচ বন্ধ", Color(0xFF6B809A), Icons.Rounded.PowerSettingsNew)
      voltage <= led.vf ->
        Triple("ভোল্টেজ কম (LED চালু হতে ${led.vf}V দরকার)", AmberCopper, Icons.Rounded.Warning)
      currentMa > 28f ->
        Triple("সতর্কতা! অতিরিক্ত কারেন্ট (${fmt(currentMa)} mA) — LED পুড়ে যাবে!", CoralAlert, Icons.Rounded.Warning)
      currentMa < 5f ->
        Triple("খুব কম আলো (${fmt(currentMa)} mA) — রেজিস্ট্যান্স কমান", AmberCopper, Icons.Rounded.Bolt)
      else ->
        Triple("নিরাপদ ও উজ্জ্বল (${fmt(currentMa)} mA)", EmeraldSignal, Icons.Rounded.CheckCircle)
    }

  LaunchedEffect(powerOn, currentMa) {
    var lastTime = withFrameNanos { it }
    while (true) {
      val now = withFrameNanos { it }
      val dt = (now - lastTime) / 1_000_000_000f
      lastTime = now
      if (powerOn && currentMa > 0f) {
        val speed = (0.25f + (currentMa / 35f) * 1.4f).coerceAtMost(2.5f)
        phase = (phase + dt * speed) % 1f
      }
    }
  }

  Column(modifier = modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
    // Live Interactive Circuit Canvas
    Surface(
      modifier = Modifier.fillMaxWidth(),
      color = Color(0xFF0A1018),
      shape = RoundedCornerShape(20.dp),
      border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
    ) {
      Column {
        Canvas(modifier = Modifier.fillMaxWidth().height(220.dp)) {
          val w = size.width
          val h = size.height
          val gridStep = 28.dp.toPx()
          var gx = 0f
          while (gx < w) {
            drawLine(Color(0xFF152233), Offset(gx, 0f), Offset(gx, h), 1f)
            gx += gridStep
          }
          var gy = 0f
          while (gy < h) {
            drawLine(Color(0xFF152233), Offset(0f, gy), Offset(w, gy), 1f)
            gy += gridStep
          }

          val left = w * 0.14f
          val right = w * 0.86f
          val top = h * 0.24f
          val bottom = h * 0.78f
          val wireColor =
            when {
              !powerOn -> Color(0xFF435368)
              currentMa > 28f -> CoralAlert
              currentMa > 0f -> CyanElectric
              else -> Color(0xFF5D7089)
            }

          // Rectangular circuit loop
          val loopPath =
            Path().apply {
              moveTo(left, top)
              lineTo(right, top)
              lineTo(right, bottom)
              lineTo(left, bottom)
              close()
            }
          drawPath(loopPath, wireColor.copy(alpha = 0.7f), style = Stroke(width = 4.dp.toPx()))

          // Animated electron current dots along loop
          if (powerOn && currentMa > 0.2f) {
            val topLen = right - left
            val sideLen = bottom - top
            val totalLen = 2 * (topLen + sideLen)
            val dotCount = 14
            for (i in 0 until dotCount) {
              val dist = ((i.toFloat() / dotCount + phase) % 1f) * totalLen
              val p =
                when {
                  dist < topLen -> Offset(left + dist, top)
                  dist < topLen + sideLen -> Offset(right, top + (dist - topLen))
                  dist < 2 * topLen + sideLen ->
                    Offset(right - (dist - topLen - sideLen), bottom)
                  else -> Offset(left, bottom - (dist - 2 * topLen - sideLen))
                }
              drawCircle(
                color = if (currentMa > 28f) Color(0xFFFF8A80) else AmberCopper,
                radius = 4.dp.toPx(),
                center = p,
              )
            }
          }

          // Battery on left side
          val batY = (top + bottom) / 2f
          drawRect(Color(0xFF0A1018), Offset(left - 22.dp.toPx(), batY - 22.dp.toPx()), Size(44.dp.toPx(), 44.dp.toPx()))
          drawLine(EmeraldSignal, Offset(left - 18.dp.toPx(), batY - 8.dp.toPx()), Offset(left + 18.dp.toPx(), batY - 8.dp.toPx()), 4.dp.toPx(), StrokeCap.Round)
          drawLine(CoralAlert, Offset(left - 10.dp.toPx(), batY + 8.dp.toPx()), Offset(left + 10.dp.toPx(), batY + 8.dp.toPx()), 5.dp.toPx(), StrokeCap.Round)

          // Resistor zigzag on top side
          val resCenterX = (left + right) * 0.5f
          val resHalfW = 40.dp.toPx()
          drawRect(Color(0xFF0A1018), Offset(resCenterX - resHalfW - 4.dp.toPx(), top - 16.dp.toPx()), Size(resHalfW * 2 + 8.dp.toPx(), 32.dp.toPx()))
          val zigzag =
            Path().apply {
              moveTo(resCenterX - resHalfW, top)
              val segs = 6
              val segW = (resHalfW * 2) / segs
              for (i in 0 until segs) {
                val xMid = resCenterX - resHalfW + segW * (i + 0.5f)
                val yMid = top + if (i % 2 == 0) -12.dp.toPx() else 12.dp.toPx()
                lineTo(xMid, yMid)
                lineTo(resCenterX - resHalfW + segW * (i + 1), top)
              }
            }
          drawPath(zigzag, AmberCopper, style = Stroke(width = 3.5.dp.toPx(), cap = StrokeCap.Round))

          // Glowing LED on right side
          val ledY = (top + bottom) / 2f
          val brightness = min(currentMa / 20f, 1.3f).coerceAtLeast(0f)
          if (powerOn && brightness > 0.05f) {
            val pulse = if (currentMa > 28f) 0.7f + 0.3f * sin(phase * 12f * PI.toFloat()) else 1f
            val glowRadius = (24.dp.toPx() + 36.dp.toPx() * brightness) * pulse
            drawCircle(
              brush =
                Brush.radialGradient(
                  colors =
                    listOf(
                      (if (currentMa > 28f) CoralAlert else led.color).copy(alpha = (0.75f * brightness).coerceAtMost(0.95f)),
                      Color.Transparent,
                    ),
                  center = Offset(right, ledY),
                  radius = glowRadius,
                ),
              radius = glowRadius,
              center = Offset(right, ledY),
            )
          }
          // LED dome body
          drawRoundRect(
            color = if (powerOn && brightness > 0.05f) led.color else led.color.copy(alpha = 0.25f),
            topLeft = Offset(right - 14.dp.toPx(), ledY - 16.dp.toPx()),
            size = Size(28.dp.toPx(), 32.dp.toPx()),
            cornerRadius = CornerRadius(14.dp.toPx(), 14.dp.toPx()),
          )
          drawRoundRect(
            color = Color.White.copy(alpha = 0.35f),
            topLeft = Offset(right - 14.dp.toPx(), ledY - 16.dp.toPx()),
            size = Size(28.dp.toPx(), 32.dp.toPx()),
            cornerRadius = CornerRadius(14.dp.toPx(), 14.dp.toPx()),
            style = Stroke(width = 2.dp.toPx()),
          )
        }

        // Status banner strip
        Surface(
          color = statusInfo.second.copy(alpha = 0.14f),
          modifier = Modifier.fillMaxWidth(),
        ) {
          Row(
            modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically,
          ) {
            Icon(statusInfo.third, null, tint = statusInfo.second, modifier = Modifier.size(18.dp))
            Spacer(modifier = Modifier.width(8.dp))
            Text(
              text = statusInfo.first,
              style = MaterialTheme.typography.labelLarge,
              color = statusInfo.second,
            )
          }
        }
      }
    }

    // Live Telemetry Readouts
    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
      TelemetryMetricCard("কারেন্ট (I)", "${fmt(currentMa)} mA", if (currentMa > 28f) CoralAlert else CyanElectric, Modifier.weight(1f))
      TelemetryMetricCard("রেজিস্টর ড্রপ", "${fmt(resistorDropV)} V", AmberCopper, Modifier.weight(1f))
      TelemetryMetricCard("পাওয়ার (P)", "${powerMw.toInt()} mW", EmeraldSignal, Modifier.weight(1f))
    }

    // Controls Card
    Surface(
      modifier = Modifier.fillMaxWidth(),
      color = MaterialTheme.colorScheme.surfaceContainer,
      shape = RoundedCornerShape(18.dp),
      border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
    ) {
      Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Row(
          modifier = Modifier.fillMaxWidth(),
          horizontalArrangement = Arrangement.SpaceBetween,
          verticalAlignment = Alignment.CenterVertically,
        ) {
          Text("পাওয়ার সুইচ", style = MaterialTheme.typography.titleMedium)
          Switch(
            checked = powerOn,
            onCheckedChange = { powerOn = it },
            modifier = Modifier.testTag("circuit_power_switch"),
          )
        }

        // LED Color Selection
        Text("LED রঙ (Forward Voltage)", style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.onSurfaceVariant)
        Row(
          modifier = Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()),
          horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
          ledPresets.forEachIndexed { idx, preset ->
            FilterChip(
              selected = selectedLedIdx == idx,
              onClick = { selectedLedIdx = idx },
              label = { Text("${preset.nameBn} ${preset.vf}V", fontSize = 12.sp) },
              modifier = Modifier.testTag("led_chip_$idx"),
            )
          }
        }

        // Voltage Slider
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
          Text("সাপ্লাই ভোল্টেজ (V)", style = MaterialTheme.typography.labelLarge)
          Text("${fmt(voltage)} V", fontFamily = JetBrainsMono, color = CyanElectric, fontWeight = FontWeight.Bold)
        }
        Slider(
          value = voltage,
          onValueChange = { voltage = it },
          valueRange = 1.5f..12.0f,
          colors = SliderDefaults.colors(thumbColor = CyanElectric, activeTrackColor = CyanElectric),
          modifier = Modifier.testTag("circuit_voltage_slider"),
        )

        // Resistor Slider
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
          Text("রেজিস্ট্যান্স (R)", style = MaterialTheme.typography.labelLarge)
          Text("${resistance.toInt()} Ω", fontFamily = JetBrainsMono, color = AmberCopper, fontWeight = FontWeight.Bold)
        }
        Slider(
          value = resistance,
          onValueChange = { resistance = it },
          valueRange = 10f..1000f,
          colors = SliderDefaults.colors(thumbColor = AmberCopper, activeTrackColor = AmberCopper),
          modifier = Modifier.testTag("circuit_resistance_slider"),
        )

        if (recommendedOhm > 0) {
          Text(
            text = "টিপস: 15mA নিরাপদ আলোর জন্য প্রায় ${recommendedOhm} Ω রেজিস্টর ব্যবহার করুন।",
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
          )
        }
      }
    }
  }
}

private fun fmt(v: Float): String = String.format(Locale.US, "%.1f", v)
