package com.example.ui.simulators

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.ui.theme.AmberCopper
import com.example.ui.theme.CyanElectric
import com.example.ui.theme.EmeraldSignal
import com.example.ui.theme.JetBrainsMono

private enum class GateType(val label: String, val expr: String, val isUnary: Boolean = false) {
  AND("AND", "Y = A · B"),
  OR("OR", "Y = A + B"),
  NOT("NOT", "Y = Ā", true),
  NAND("NAND", "Y = (A · B)′"),
  NOR("NOR", "Y = (A + B)′"),
  XOR("XOR", "Y = A ⊕ B"),
}

private fun evalGate(type: GateType, a: Boolean, b: Boolean): Boolean =
  when (type) {
    GateType.AND -> a && b
    GateType.OR -> a || b
    GateType.NOT -> !a
    GateType.NAND -> !(a && b)
    GateType.NOR -> !(a || b)
    GateType.XOR -> a xor b
  }

@Composable
fun LogicGateSimulator(modifier: Modifier = Modifier) {
  var gate by remember { mutableStateOf(GateType.AND) }
  var inputA by remember { mutableStateOf(true) }
  var inputB by remember { mutableStateOf(false) }

  val output = evalGate(gate, inputA, inputB)

  Column(modifier = modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
    Row(
      modifier = Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()),
      horizontalArrangement = Arrangement.spacedBy(8.dp),
    ) {
      GateType.entries.forEach { g ->
        FilterChip(
          selected = gate == g,
          onClick = { gate = g },
          label = { Text(g.label, fontFamily = JetBrainsMono, fontWeight = FontWeight.Bold) },
          modifier = Modifier.testTag("logic_gate_${g.label}"),
        )
      }
    }

    // Schematic Canvas
    Surface(
      modifier = Modifier.fillMaxWidth(),
      color = Color(0xFF0A1018),
      shape = RoundedCornerShape(20.dp),
      border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
    ) {
      Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Canvas(modifier = Modifier.fillMaxWidth().height(190.dp)) {
          val w = size.width
          val h = size.height
          val cy = h / 2f
          val gateLeft = w * 0.36f
          val gateRight = w * 0.64f
          val gateTop = cy - 42.dp.toPx()
          val gateBottom = cy + 42.dp.toPx()

          val wireA = if (inputA) EmeraldSignal else Color(0xFF42546A)
          val wireB = if (inputB) EmeraldSignal else Color(0xFF42546A)
          val wireOut = if (output) CyanElectric else Color(0xFF42546A)

          // Input wires
          if (gate.isUnary) {
            drawLine(wireA, Offset(w * 0.14f, cy), Offset(gateLeft, cy), 5.dp.toPx())
          } else {
            drawLine(wireA, Offset(w * 0.14f, cy - 22.dp.toPx()), Offset(gateLeft + 10.dp.toPx(), cy - 22.dp.toPx()), 5.dp.toPx())
            drawLine(wireB, Offset(w * 0.14f, cy + 22.dp.toPx()), Offset(gateLeft + 10.dp.toPx(), cy + 22.dp.toPx()), 5.dp.toPx())
          }

          // Output wire
          val outStart = if (gate in listOf(GateType.NOT, GateType.NAND, GateType.NOR)) gateRight + 14.dp.toPx() else gateRight
          drawLine(wireOut, Offset(outStart, cy), Offset(w * 0.84f, cy), 5.dp.toPx())

          // Gate shape
          val bodyPath =
            Path().apply {
              when (gate) {
                GateType.NOT -> {
                  moveTo(gateLeft, gateTop + 6.dp.toPx())
                  lineTo(gateRight, cy)
                  lineTo(gateLeft, gateBottom - 6.dp.toPx())
                  close()
                }
                GateType.AND, GateType.NAND -> {
                  moveTo(gateLeft, gateTop)
                  lineTo(w * 0.52f, gateTop)
                  quadraticTo(gateRight + 18.dp.toPx(), cy, w * 0.52f, gateBottom)
                  lineTo(gateLeft, gateBottom)
                  close()
                }
                GateType.OR, GateType.NOR, GateType.XOR -> {
                  moveTo(gateLeft, gateTop)
                  quadraticTo(gateLeft + 18.dp.toPx(), cy, gateLeft, gateBottom)
                  lineTo(w * 0.48f, gateBottom)
                  quadraticTo(gateRight + 12.dp.toPx(), cy, w * 0.48f, gateTop)
                  close()
                }
              }
            }
          drawPath(bodyPath, Color(0xFF172538))
          drawPath(bodyPath, AmberCopper, style = Stroke(width = 3.dp.toPx()))
          if (gate == GateType.XOR) {
            val arc =
              Path().apply {
                moveTo(gateLeft - 10.dp.toPx(), gateTop)
                quadraticTo(gateLeft + 8.dp.toPx(), cy, gateLeft - 10.dp.toPx(), gateBottom)
              }
            drawPath(arc, AmberCopper, style = Stroke(width = 3.dp.toPx()))
          }
          if (gate in listOf(GateType.NOT, GateType.NAND, GateType.NOR)) {
            drawCircle(Color(0xFF0A1018), 7.dp.toPx(), Offset(gateRight + 7.dp.toPx(), cy))
            drawCircle(AmberCopper, 7.dp.toPx(), Offset(gateRight + 7.dp.toPx(), cy), style = Stroke(width = 3.dp.toPx()))
          }

          // Input dots
          if (gate.isUnary) {
            drawCircle(wireA, 11.dp.toPx(), Offset(w * 0.14f, cy))
          } else {
            drawCircle(wireA, 11.dp.toPx(), Offset(w * 0.14f, cy - 22.dp.toPx()))
            drawCircle(wireB, 11.dp.toPx(), Offset(w * 0.14f, cy + 22.dp.toPx()))
          }

          // Output LED
          val ledPos = Offset(w * 0.86f, cy)
          if (output) {
            drawCircle(
              brush = Brush.radialGradient(listOf(CyanElectric.copy(alpha = 0.7f), Color.Transparent), ledPos, 40.dp.toPx()),
              radius = 40.dp.toPx(),
              center = ledPos,
            )
          }
          drawCircle(wireOut, 14.dp.toPx(), ledPos)
          drawRect(Color.Transparent, Offset.Zero, Size.Zero)
        }
        Text(
          text = "${gate.label}  •  ${gate.expr}  •  আউটপুট = ${if (output) "1 (HIGH)" else "0 (LOW)"}",
          fontFamily = JetBrainsMono,
          fontSize = 13.sp,
          fontWeight = FontWeight.Bold,
          color = if (output) CyanElectric else MaterialTheme.colorScheme.onSurfaceVariant,
          modifier = Modifier.padding(bottom = 12.dp),
        )
      }
    }

    // Input Toggles
    Surface(
      modifier = Modifier.fillMaxWidth(),
      color = MaterialTheme.colorScheme.surfaceContainer,
      shape = RoundedCornerShape(18.dp),
      border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
    ) {
      Row(
        modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 10.dp),
        horizontalArrangement = Arrangement.SpaceEvenly,
        verticalAlignment = Alignment.CenterVertically,
      ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
          Text("ইনপুট A: ${if (inputA) 1 else 0}", fontFamily = JetBrainsMono, fontWeight = FontWeight.Bold)
          Spacer(modifier = Modifier.width(8.dp))
          Switch(
            checked = inputA,
            onCheckedChange = { inputA = it },
            modifier = Modifier.testTag("logic_input_a"),
          )
        }
        if (!gate.isUnary) {
          Row(verticalAlignment = Alignment.CenterVertically) {
            Text("ইনপুট B: ${if (inputB) 1 else 0}", fontFamily = JetBrainsMono, fontWeight = FontWeight.Bold)
            Spacer(modifier = Modifier.width(8.dp))
            Switch(
              checked = inputB,
              onCheckedChange = { inputB = it },
              modifier = Modifier.testTag("logic_input_b"),
            )
          }
        }
      }
    }

    // Truth Table
    Surface(
      modifier = Modifier.fillMaxWidth(),
      color = MaterialTheme.colorScheme.surfaceContainer,
      shape = RoundedCornerShape(18.dp),
      border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
    ) {
      Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
        Text("ট্রুথ টেবিল (Truth Table)", style = MaterialTheme.typography.titleSmall, modifier = Modifier.padding(bottom = 4.dp))
        Row(modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp)) {
          Text("A", Modifier.weight(1f), fontFamily = JetBrainsMono, textAlign = TextAlign.Center, color = MaterialTheme.colorScheme.onSurfaceVariant)
          if (!gate.isUnary) {
            Text("B", Modifier.weight(1f), fontFamily = JetBrainsMono, textAlign = TextAlign.Center, color = MaterialTheme.colorScheme.onSurfaceVariant)
          }
          Text("Output Y", Modifier.weight(1.2f), fontFamily = JetBrainsMono, textAlign = TextAlign.Center, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
        val rows =
          if (gate.isUnary) listOf(false to false, true to false)
          else listOf(false to false, false to true, true to false, true to true)
        rows.forEach { (a, b) ->
          val active = if (gate.isUnary) a == inputA else a == inputA && b == inputB
          val y = evalGate(gate, a, b)
          Row(
            modifier =
              Modifier.fillMaxWidth()
                .background(
                  if (active) CyanElectric.copy(alpha = 0.16f) else Color.Transparent,
                  RoundedCornerShape(8.dp),
                )
                .padding(vertical = 6.dp)
          ) {
            Text(if (a) "1" else "0", Modifier.weight(1f), fontFamily = JetBrainsMono, textAlign = TextAlign.Center, fontWeight = if (active) FontWeight.Bold else FontWeight.Normal)
            if (!gate.isUnary) {
              Text(if (b) "1" else "0", Modifier.weight(1f), fontFamily = JetBrainsMono, textAlign = TextAlign.Center, fontWeight = if (active) FontWeight.Bold else FontWeight.Normal)
            }
            Text(
              if (y) "1" else "0",
              Modifier.weight(1.2f),
              fontFamily = JetBrainsMono,
              textAlign = TextAlign.Center,
              fontWeight = FontWeight.Bold,
              color = if (y) EmeraldSignal else MaterialTheme.colorScheme.onSurfaceVariant,
            )
          }
        }
      }
    }
  }
}
