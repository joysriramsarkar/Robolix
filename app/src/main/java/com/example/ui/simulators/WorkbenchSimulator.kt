package com.example.ui.simulators

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.Cable
import androidx.compose.material.icons.rounded.Delete
import androidx.compose.material.icons.rounded.DeleteSweep
import androidx.compose.material.icons.rounded.LinkOff
import androidx.compose.material.icons.rounded.Terminal
import androidx.compose.material.icons.rounded.Warning
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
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
import androidx.compose.runtime.mutableStateListOf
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
import androidx.compose.ui.graphics.drawscope.drawIntoCanvas
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.ui.components.CodeBlockCard
import com.example.ui.theme.AmberCopper
import com.example.ui.theme.CoralAlert
import com.example.ui.theme.CyanElectric
import com.example.ui.theme.EmeraldSignal
import com.example.ui.theme.JetBrainsMono
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.hypot
import kotlin.math.sin

@Composable
fun WorkbenchSimulator(modifier: Modifier = Modifier) {
  val initial = remember { wbPreset(1) } // Start with Smart Ultrasonic + Servo + Buzzer!
  val nodes = remember { mutableStateListOf<WbNode>().apply { addAll(initial.first) } }
  val wires = remember { mutableStateListOf<WbWire>().apply { addAll(initial.second) } }
  var nextId by remember { mutableIntStateOf(10) }

  var selectedNodeId by remember { mutableStateOf<Int?>(initial.first.getOrNull(1)?.id) }
  var wireMode by remember { mutableStateOf(false) }
  var wireSourceId by remember { mutableStateOf<Int?>(null) }
  var draggingId by remember { mutableStateOf<Int?>(null) }
  var animTime by remember { mutableFloatStateOf(0f) }
  var showCode by remember { mutableStateOf(false) }

  val simResult =
    remember(nodes.toList(), wires.toList()) { solveWorkbench(nodes.toList(), wires.toList()) }

  LaunchedEffect(Unit) {
    var last = withFrameNanos { it }
    while (true) {
      val now = withFrameNanos { it }
      val dt = ((now - last) / 1_000_000_000f).coerceAtMost(0.05f)
      last = now
      animTime += dt
    }
  }

  fun loadPreset(idx: Int) {
    val (pNodes, pWires) = wbPreset(idx)
    nodes.clear()
    wires.clear()
    nodes.addAll(pNodes)
    wires.addAll(pWires)
    nextId = (pNodes.maxOfOrNull { it.id } ?: 0) + 1
    selectedNodeId = pNodes.firstOrNull()?.id
    wireSourceId = null
  }

  fun addPart(type: WbPartType) {
    val col = (nodes.size % 4) * 0.18f + 0.22f
    val row = ((nodes.size / 4) % 3) * 0.24f + 0.26f
    val node = WbNode(id = nextId++, type = type, x = col.coerceIn(0.14f, 0.86f), y = row.coerceIn(0.18f, 0.82f))
    nodes.add(node)
    selectedNodeId = node.id
  }

  Column(modifier = modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
    // Starter Presets
    Text("প্রিসেট সার্কিট (এক ট্যাপে লোড)", style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.onSurfaceVariant)
    Row(
      modifier = Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()),
      horizontalArrangement = Arrangement.spacedBy(8.dp),
    ) {
      listOf("LED+রেজিস্টর", "আল্ট্রাসনিক রাডার", "মোটর স্পিড", "বাটন অ্যালার্ম").forEachIndexed { idx, name ->
        FilterChip(
          selected = false,
          onClick = { loadPreset(idx) },
          label = { Text(name, fontSize = 12.sp) },
          modifier = Modifier.testTag("wb_preset_$idx"),
        )
      }
    }

    // Add Component Palette
    Text("কম্পোনেন্ট যোগ করুন (ট্যাপ করে বোর্ডে বসান)", style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.onSurfaceVariant)
    Row(
      modifier = Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()),
      horizontalArrangement = Arrangement.spacedBy(6.dp),
    ) {
      WbPartType.entries.forEach { part ->
        FilterChip(
          selected = false,
          onClick = { addPart(part) },
          leadingIcon = { Icon(Icons.Rounded.Add, null, tint = part.color, modifier = Modifier.size(16.dp)) },
          label = { Text(part.labelBn, fontSize = 11.5.sp) },
          modifier = Modifier.testTag("wb_add_${part.name}"),
        )
      }
    }

    // Mode Bar (Wire / Clear)
    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
      Button(
        onClick = {
          wireMode = !wireMode
          wireSourceId = null
        },
        colors =
          if (wireMode) ButtonDefaults.buttonColors(containerColor = AmberCopper, contentColor = Color(0xFF2B1700))
          else ButtonDefaults.buttonColors(),
        modifier = Modifier.weight(1.3f).testTag("wb_wire_mode_btn"),
      ) {
        Icon(Icons.Rounded.Cable, null, modifier = Modifier.size(18.dp))
        Spacer(modifier = Modifier.width(6.dp))
        Text(if (wireMode) (if (wireSourceId == null) "১ম পার্ট ট্যাপ করুন" else "২য় পার্ট ট্যাপ করুন") else "তার যুক্ত করুন")
      }
      OutlinedButton(
        onClick = {
          nodes.clear()
          wires.clear()
          selectedNodeId = null
          wireSourceId = null
        },
        modifier = Modifier.weight(0.7f).testTag("wb_clear_btn"),
      ) {
        Icon(Icons.Rounded.DeleteSweep, null, modifier = Modifier.size(18.dp))
        Spacer(modifier = Modifier.width(4.dp))
        Text("ক্লিয়ার")
      }
    }

    // Interactive PCB Workbench Canvas
    Surface(
      modifier = Modifier.fillMaxWidth(),
      color = Color(0xFF0A1018),
      shape = RoundedCornerShape(20.dp),
      border = BorderStroke(1.5.dp, if (wireMode) AmberCopper else MaterialTheme.colorScheme.outline),
    ) {
      Canvas(
        modifier =
          Modifier.fillMaxWidth()
            .height(310.dp)
            .pointerInput(wireMode, wireSourceId, nodes.size) {
              detectTapGestures { pos ->
                val nx = pos.x / size.width
                val ny = pos.y / size.height
                val hit = nodes.lastOrNull { hypot(nx - it.x, ny - it.y) < 0.11f }
                if (hit != null) {
                  if (wireMode) {
                    val src = wireSourceId
                    if (src == null) {
                      wireSourceId = hit.id
                    } else if (src != hit.id) {
                      val exists = wires.any { (it.fromId == src && it.toId == hit.id) || (it.fromId == hit.id && it.toId == src) }
                      if (!exists) wires.add(WbWire(src, hit.id))
                      wireSourceId = null
                    }
                  } else {
                    selectedNodeId = hit.id
                    // Quick toggle push button directly on tap!
                    if (hit.type == WbPartType.BUTTON) {
                      val idx = nodes.indexOfFirst { it.id == hit.id }
                      if (idx >= 0) {
                        nodes[idx] = hit.copy(value = if (hit.value >= 0.5f) 0f else 1f)
                      }
                    }
                  }
                } else {
                  wireSourceId = null
                }
              }
            }
            .pointerInput(wireMode) {
              if (!wireMode) {
                detectDragGestures(
                  onDragStart = { start ->
                    val nx = start.x / size.width
                    val ny = start.y / size.height
                    draggingId = nodes.lastOrNull { hypot(nx - it.x, ny - it.y) < 0.11f }?.id
                    if (draggingId != null) selectedNodeId = draggingId
                  },
                  onDragEnd = { draggingId = null },
                  onDragCancel = { draggingId = null },
                  onDrag = { change, _ ->
                    val id = draggingId ?: return@detectDragGestures
                    change.consume()
                    val idx = nodes.indexOfFirst { it.id == id }
                    if (idx >= 0) {
                      val nx = (change.position.x / size.width).coerceIn(0.10f, 0.90f)
                      val ny = (change.position.y / size.height).coerceIn(0.12f, 0.88f)
                      nodes[idx] = nodes[idx].copy(x = nx, y = ny)
                    }
                  },
                )
              }
            }
      ) {
        val w = size.width
        val h = size.height
        val step = 26.dp.toPx()
        var gx = 0f
        while (gx < w) {
          drawLine(Color(0xFF132030), Offset(gx, 0f), Offset(gx, h), 1f)
          gx += step
        }
        var gy = 0f
        while (gy < h) {
          drawLine(Color(0xFF132030), Offset(0f, gy), Offset(w, gy), 1f)
          gy += step
        }

        // Draw wires
        wires.forEach { wire ->
          val a = nodes.firstOrNull { it.id == wire.fromId } ?: return@forEach
          val b = nodes.firstOrNull { it.id == wire.toId } ?: return@forEach
          val pa = Offset(a.x * w, a.y * h)
          val pb = Offset(b.x * w, b.y * h)
          val active = (wire.fromId to wire.toId) in simResult.energizedWires
          val wireColor =
            when {
              !active -> Color(0xFF475C76)
              a.type == WbPartType.BATTERY || b.type == WbPartType.BATTERY -> CoralAlert
              else -> CyanElectric
            }
          val mid = Offset((pa.x + pb.x) / 2f, (pa.y + pb.y) / 2f - 18.dp.toPx())
          val path = Path().apply { moveTo(pa.x, pa.y); quadraticTo(mid.x, mid.y, pb.x, pb.y) }
          drawPath(path, wireColor, style = Stroke(width = (if (active) 4.dp else 2.5.dp).toPx(), cap = StrokeCap.Round))

          if (active) {
            val t = (animTime * 0.9f) % 1f
            val u = 1f - t
            val px = u * u * pa.x + 2 * u * t * mid.x + t * t * pb.x
            val py = u * u * pa.y + 2 * u * t * mid.y + t * t * pb.y
            drawCircle(AmberCopper, 4.dp.toPx(), Offset(px, py))
          }
        }

        // Draw nodes
        nodes.forEach { node ->
          val c = Offset(node.x * w, node.y * h)
          val st = simResult.nodeStates[node.id] ?: WbNodeState()
          val isSelected = node.id == selectedNodeId || node.id == wireSourceId
          val r = 24.dp.toPx()

          // Active glow halos
          if (node.type == WbPartType.LED && st.energized) {
            val glowColor = if (st.isOvercurrent) CoralAlert else EmeraldSignal
            drawCircle(
              brush = Brush.radialGradient(listOf(glowColor.copy(alpha = 0.7f), Color.Transparent), c, 46.dp.toPx()),
              radius = 46.dp.toPx(),
              center = c,
            )
          }
          if (node.type == WbPartType.BUZZER && st.energized) {
            val waveR = 26.dp.toPx() + ((animTime * 42f) % 28f).dp.toPx()
            drawCircle(CoralAlert.copy(alpha = 0.45f), waveR, c, style = Stroke(width = 2.dp.toPx()))
          }

          // Node base chip body
          drawRoundRect(
            color = if (isSelected) Color(0xFF1F3248) else Color(0xFF142130),
            topLeft = Offset(c.x - r, c.y - r),
            size = Size(r * 2, r * 2),
            cornerRadius = CornerRadius(12.dp.toPx(), 12.dp.toPx()),
          )
          drawRoundRect(
            color =
              when {
                node.id == wireSourceId -> AmberCopper
                st.isOvercurrent -> CoralAlert
                isSelected -> CyanElectric
                st.energized -> node.type.color
                else -> Color(0xFF39506B)
              },
            topLeft = Offset(c.x - r, c.y - r),
            size = Size(r * 2, r * 2),
            cornerRadius = CornerRadius(12.dp.toPx(), 12.dp.toPx()),
            style = Stroke(width = if (isSelected) 3.dp.toPx() else 1.8.dp.toPx()),
          )

          // Custom inner symbol for live feedback
          when (node.type) {
            WbPartType.SERVO -> {
              rotate(degrees = st.servoAngleDeg - 90f, pivot = c) {
                drawLine(CyanElectric, c, Offset(c.x, c.y - 19.dp.toPx()), 5.dp.toPx(), StrokeCap.Round)
              }
              drawCircle(AmberCopper, 5.dp.toPx(), c)
            }
            WbPartType.DC_MOTOR -> {
              val spin = if (st.energized) animTime * st.motorRpm * 2.2f else 0f
              rotate(degrees = spin, pivot = c) {
                drawLine(EmeraldSignal, Offset(c.x - 14.dp.toPx(), c.y), Offset(c.x + 14.dp.toPx(), c.y), 4.dp.toPx(), StrokeCap.Round)
                drawLine(EmeraldSignal, Offset(c.x, c.y - 14.dp.toPx()), Offset(c.x, c.y + 14.dp.toPx()), 4.dp.toPx(), StrokeCap.Round)
              }
              drawCircle(Color.White, 3.5.dp.toPx(), c)
            }
            WbPartType.LED -> {
              drawCircle(
                if (st.energized) (if (st.isOvercurrent) CoralAlert else EmeraldSignal) else EmeraldSignal.copy(alpha = 0.25f),
                11.dp.toPx(),
                c,
              )
            }
            WbPartType.BUTTON -> {
              val pressed = node.value >= 0.5f
              drawCircle(if (pressed) EmeraldSignal else Color(0xFF455A73), 12.dp.toPx(), c)
            }
            WbPartType.ULTRASONIC -> {
              drawCircle(CyanElectric.copy(alpha = 0.7f), 7.dp.toPx(), Offset(c.x - 8.dp.toPx(), c.y))
              drawCircle(CyanElectric.copy(alpha = 0.7f), 7.dp.toPx(), Offset(c.x + 8.dp.toPx(), c.y))
            }
            WbPartType.POTENTIOMETER -> {
              val ang = (-135f + node.value * 270f) * (PI / 180f).toFloat()
              drawCircle(AmberCopper.copy(alpha = 0.25f), 13.dp.toPx(), c)
              drawLine(AmberCopper, c, Offset(c.x + cos(ang) * 12.dp.toPx(), c.y + sin(ang) * 12.dp.toPx()), 3.5.dp.toPx(), StrokeCap.Round)
            }
            else -> {
              drawCircle(node.type.color, 9.dp.toPx(), c)
            }
          }

          // Crisp PCB label + live value under each component node
          drawIntoCanvas { canvas ->
            val labelPaint =
              android.graphics.Paint().apply {
                color = android.graphics.Color.parseColor("#EBF2FA")
                textSize = 11.sp.toPx()
                textAlign = android.graphics.Paint.Align.CENTER
                isFakeBoldText = true
                isAntiAlias = true
              }
            val subPaint =
              android.graphics.Paint().apply {
                color =
                  if (st.isOvercurrent) android.graphics.Color.parseColor("#FF5252")
                  else if (st.energized) android.graphics.Color.parseColor("#00E5FF")
                  else android.graphics.Color.parseColor("#9EB1C7")
                textSize = 9.5.sp.toPx()
                textAlign = android.graphics.Paint.Align.CENTER
                isAntiAlias = true
              }
            canvas.nativeCanvas.drawText(node.type.shortTag, c.x, c.y + r + 13.dp.toPx(), labelPaint)
            canvas.nativeCanvas.drawText(st.statusTextBn, c.x, c.y + r + 25.dp.toPx(), subPaint)
          }
        }
      }
    }

    // Warnings
    simResult.warnings.forEach { warn ->
      Surface(
        color = CoralAlert.copy(alpha = 0.14f),
        shape = RoundedCornerShape(14.dp),
        border = BorderStroke(1.dp, CoralAlert.copy(alpha = 0.5f)),
        modifier = Modifier.fillMaxWidth(),
      ) {
        Row(modifier = Modifier.padding(12.dp), verticalAlignment = Alignment.CenterVertically) {
          Icon(Icons.Rounded.Warning, null, tint = CoralAlert, modifier = Modifier.size(20.dp))
          Spacer(modifier = Modifier.width(8.dp))
          Text(warn, style = MaterialTheme.typography.bodySmall, color = CoralAlert)
        }
      }
    }

    // Selected Component Inspector
    val selNode = nodes.firstOrNull { it.id == selectedNodeId }
    if (selNode != null) {
      val idx = nodes.indexOfFirst { it.id == selNode.id }
      val st = simResult.nodeStates[selNode.id] ?: WbNodeState()
      Surface(
        color = MaterialTheme.colorScheme.surfaceContainer,
        shape = RoundedCornerShape(18.dp),
        border = BorderStroke(1.dp, selNode.type.color.copy(alpha = 0.45f)),
        modifier = Modifier.fillMaxWidth(),
      ) {
        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
          Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
          ) {
            Column(modifier = Modifier.weight(1f)) {
              Text("${selNode.type.labelBn} (#${selNode.id})", style = MaterialTheme.typography.titleMedium, color = selNode.type.color)
              Text("অবস্থা: ${st.statusTextBn}", fontFamily = JetBrainsMono, fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
            Row {
              IconButton(onClick = { wires.removeAll { it.fromId == selNode.id || it.toId == selNode.id } }) {
                Icon(Icons.Rounded.LinkOff, "তার বিচ্ছিন্ন করুন", tint = AmberCopper)
              }
              IconButton(
                onClick = {
                  wires.removeAll { it.fromId == selNode.id || it.toId == selNode.id }
                  nodes.removeAt(idx)
                  selectedNodeId = nodes.firstOrNull()?.id
                }
              ) {
                Icon(Icons.Rounded.Delete, "কম্পোনেন্ট মুছুন", tint = CoralAlert)
              }
            }
          }

          when (selNode.type) {
            WbPartType.BUTTON -> {
              Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
              ) {
                Text("বাটন চাপুন (ON / OFF)", style = MaterialTheme.typography.labelLarge)
                Switch(
                  checked = selNode.value >= 0.5f,
                  onCheckedChange = { nodes[idx] = selNode.copy(value = if (it) 1f else 0f) },
                )
              }
            }
            WbPartType.RESISTOR -> {
              Text("রেজিস্ট্যান্স: ${selNode.value.toInt()} Ω", fontFamily = JetBrainsMono, color = AmberCopper)
              Slider(
                value = selNode.value,
                onValueChange = { nodes[idx] = selNode.copy(value = it) },
                valueRange = 47f..1000f,
                colors = SliderDefaults.colors(thumbColor = AmberCopper, activeTrackColor = AmberCopper),
              )
            }
            WbPartType.POTENTIOMETER -> {
              Text("ডায়াল ঘোরান: ${(selNode.value * 100).toInt()}%", fontFamily = JetBrainsMono, color = AmberCopper)
              Slider(
                value = selNode.value,
                onValueChange = { nodes[idx] = selNode.copy(value = it) },
                valueRange = 0f..1f,
              )
            }
            WbPartType.ULTRASONIC -> {
              Text("বস্তুর দূরত্ব: ${selNode.value.toInt()} cm", fontFamily = JetBrainsMono, color = CyanElectric)
              Slider(
                value = selNode.value,
                onValueChange = { nodes[idx] = selNode.copy(value = it) },
                valueRange = 2f..100f,
              )
            }
            WbPartType.BATTERY -> {
              Text("ভোল্টেজ: ${selNode.value.toInt()} V", fontFamily = JetBrainsMono, color = CoralAlert)
              Slider(
                value = selNode.value,
                onValueChange = { nodes[idx] = selNode.copy(value = it) },
                valueRange = 3f..12f,
              )
            }
            else -> {}
          }
        }
      }
    }

    // Live Serial Monitor
    Surface(
      color = Color(0xFF070C12),
      shape = RoundedCornerShape(14.dp),
      border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
      modifier = Modifier.fillMaxWidth(),
    ) {
      Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(3.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically) {
          Icon(Icons.Rounded.Terminal, null, tint = EmeraldSignal, modifier = Modifier.size(16.dp))
          Spacer(modifier = Modifier.width(6.dp))
          Text("সিরিয়াল মনিটর (115200 baud)", fontFamily = JetBrainsMono, fontSize = 11.sp, color = EmeraldSignal, fontWeight = FontWeight.Bold)
        }
        if (simResult.serialLogs.isEmpty()) {
          Text("কম্পোনেন্ট যুক্ত করে পাওয়ার দিন...", fontFamily = JetBrainsMono, fontSize = 11.sp, color = Color(0xFF6B809A))
        } else {
          simResult.serialLogs.forEach { log ->
            Text("> $log", fontFamily = JetBrainsMono, fontSize = 11.5.sp, color = Color(0xFFD5E6F7))
          }
        }
      }
    }

    // Toggle Generated Arduino Code
    OutlinedButton(
      onClick = { showCode = !showCode },
      modifier = Modifier.fillMaxWidth().testTag("wb_toggle_code"),
    ) {
      Text(if (showCode) "অটো-জেনারেটেড Arduino কোড লুকান" else "এই সার্কিটের Arduino C++ কোড দেখুন")
    }
    if (showCode) {
      CodeBlockCard(
        titleBn = "অটো-জেনারেটেড Arduino কোড",
        language = "Arduino C++",
        code = simResult.generatedCode,
      )
    }
  }
}
