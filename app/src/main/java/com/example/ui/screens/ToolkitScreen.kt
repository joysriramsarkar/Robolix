package com.example.ui.screens

import android.content.Intent
import android.net.Uri
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.BatteryChargingFull
import androidx.compose.material.icons.rounded.Bolt
import androidx.compose.material.icons.rounded.ExpandLess
import androidx.compose.material.icons.rounded.ExpandMore
import androidx.compose.material.icons.rounded.OpenInNew
import androidx.compose.material.icons.rounded.Settings
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Tab
import androidx.compose.material3.ScrollableTabRow
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.model.CodeSnippetItem
import com.example.model.ComponentInfo
import com.example.model.OpenSourceResource
import com.example.ui.components.CodeBlockCard
import com.example.ui.components.DifficultyBadge
import com.example.ui.components.TelemetryMetricCard
import com.example.ui.theme.AmberCopper
import com.example.ui.theme.CyanElectric
import com.example.ui.theme.EmeraldSignal
import com.example.ui.theme.JetBrainsMono
import java.util.Locale
import kotlin.math.pow

private data class BandColor(val nameBn: String, val digit: Int, val color: Color)

private val resistorColors =
  listOf(
    BandColor("কালো", 0, Color(0xFF1A1A1A)),
    BandColor("বাদামী", 1, Color(0xFF795548)),
    BandColor("লাল", 2, Color(0xFFE53935)),
    BandColor("কমলা", 3, Color(0xFFFB8C00)),
    BandColor("হলুদ", 4, Color(0xFFFDD835)),
    BandColor("সবুজ", 5, Color(0xFF43A047)),
    BandColor("নীল", 6, Color(0xFF1E88E5)),
    BandColor("বেগুনি", 7, Color(0xFF8E24AA)),
    BandColor("ধূসর", 8, Color(0xFF757575)),
    BandColor("সাদা", 9, Color(0xFFEEEEEE)),
  )

private val e12Standards = listOf(10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82, 100, 120, 150, 180, 220, 270, 330, 390, 470, 560, 680, 820, 1000, 1200, 1500, 2200, 3300, 4700, 10000)

@Composable
fun ToolkitScreen(
  components: List<ComponentInfo>,
  snippets: List<CodeSnippetItem>,
  openSources: List<OpenSourceResource>,
  bookmarkedIds: Set<String>,
  onToggleBookmark: (String) -> Unit,
  modifier: Modifier = Modifier,
) {
  var selectedTab by remember { mutableIntStateOf(0) }
  val tabs = listOf("ক্যালকুলেটর", "পিনআউট", "কোড ল্যাব", "ওপেন সোর্স")

  Column(modifier = modifier.fillMaxSize()) {
    Column(modifier = Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 12.dp)) {
      Text("ইঞ্জিনিয়ারিং টুলকিট", style = MaterialTheme.typography.headlineMedium)
      Spacer(modifier = Modifier.height(8.dp))
    }
    ScrollableTabRow(selectedTabIndex = selectedTab, edgePadding = 12.dp) {
      tabs.forEachIndexed { idx, title ->
        Tab(
          selected = selectedTab == idx,
          onClick = { selectedTab = idx },
          text = { Text(title, maxLines = 1) },
          modifier = Modifier.testTag("toolkit_tab_$idx"),
        )
      }
    }

    when (selectedTab) {
      0 -> CalculatorsTabContent()
      1 -> PinoutsTabContent(components)
      2 -> CodeLabTabContent(snippets, bookmarkedIds, onToggleBookmark)
      3 -> OpenSourceTabContent(openSources)
    }
  }
}

@Composable
private fun CalculatorsTabContent() {
  var band1 by remember { mutableIntStateOf(2) } // Red
  var band2 by remember { mutableIntStateOf(2) } // Red
  var mult by remember { mutableIntStateOf(1) } // Brown (×10) -> 220 Ω

  val rawOhm = ((band1 * 10) + band2) * 10.0.pow(mult.toDouble())
  val ohmText =
    when {
      rawOhm >= 1_000_000 -> "${String.format(Locale.US, "%.2f", rawOhm / 1_000_000)} MΩ"
      rawOhm >= 1_000 -> "${String.format(Locale.US, "%.2f", rawOhm / 1_000)} kΩ"
      else -> "${rawOhm.toInt()} Ω"
    }

  var vsText by remember { mutableStateOf("5") }
  var vfText by remember { mutableStateOf("2.0") }
  var maText by remember { mutableStateOf("15") }
  val vs = vsText.toFloatOrNull() ?: 5f
  val vf = vfText.toFloatOrNull() ?: 2f
  val ma = (maText.toFloatOrNull() ?: 15f).coerceAtLeast(1f)
  val exactLedR = if (vs > vf) ((vs - vf) / (ma / 1000f)).toInt() else 0
  val nearestE12 = e12Standards.firstOrNull { it >= exactLedR } ?: exactLedR

  var batMahText by remember { mutableStateOf("2200") }
  var loadMaText by remember { mutableStateOf("450") }
  val batMah = batMahText.toFloatOrNull() ?: 0f
  val loadMa = (loadMaText.toFloatOrNull() ?: 1f).coerceAtLeast(1f)
  val runtimeHours = (batMah / loadMa) * 0.85f // 85% practical efficiency

  LazyColumn(
    modifier = Modifier.fillMaxSize(),
    contentPadding = PaddingValues(16.dp),
    verticalArrangement = Arrangement.spacedBy(14.dp),
  ) {
    // 4-Band Resistor Decoder
    item {
      Surface(
        modifier = Modifier.fillMaxWidth(),
        color = MaterialTheme.colorScheme.surfaceContainer,
        shape = RoundedCornerShape(20.dp),
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
      ) {
        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
          Text("৪-ব্যান্ড রেজিস্টর কালার কোড ডিকোডার", style = MaterialTheme.typography.titleMedium)
          Canvas(modifier = Modifier.fillMaxWidth().height(72.dp)) {
            val cy = size.height / 2f
            val bodyW = size.width * 0.62f
            val bodyH = 44.dp.toPx()
            val bodyLeft = (size.width - bodyW) / 2f
            // Leads
            drawLine(Color(0xFFB0BEC5), Offset(size.width * 0.06f, cy), Offset(size.width * 0.94f, cy), 5.dp.toPx())
            // Ceramic body
            drawRoundRect(
              color = Color(0xFFD7B892),
              topLeft = Offset(bodyLeft, cy - bodyH / 2f),
              size = Size(bodyW, bodyH),
              cornerRadius = CornerRadius(14.dp.toPx(), 14.dp.toPx()),
            )
            val bands = listOf(
              0.16f to resistorColors[band1].color,
              0.34f to resistorColors[band2].color,
              0.52f to resistorColors[mult].color,
              0.80f to Color(0xFFD4AF37), // Gold ±5%
            )
            bands.forEach { (frac, color) ->
              drawRect(color, Offset(bodyLeft + bodyW * frac, cy - bodyH / 2f), Size(14.dp.toPx(), bodyH))
            }
          }
          Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
          ) {
            Text("মান:", style = MaterialTheme.typography.labelLarge)
            Text(
              "$ohmText ±5%",
              fontFamily = JetBrainsMono,
              fontSize = 20.sp,
              fontWeight = FontWeight.Bold,
              color = CyanElectric,
            )
          }
          BandSelectorRow("ব্যান্ড ১", band1) { band1 = it }
          BandSelectorRow("ব্যান্ড ২", band2) { band2 = it }
          BandSelectorRow("গুণিতক (×10ⁿ)", mult, maxIdx = 6) { mult = it }
        }
      }
    }

    // LED Resistor Calculator
    item {
      Surface(
        modifier = Modifier.fillMaxWidth(),
        color = MaterialTheme.colorScheme.surfaceContainer,
        shape = RoundedCornerShape(20.dp),
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
      ) {
        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
          Row(verticalAlignment = Alignment.CenterVertically) {
            Icon(Icons.Rounded.Bolt, null, tint = AmberCopper, modifier = Modifier.size(20.dp))
            Spacer(modifier = Modifier.width(6.dp))
            Text("LED রেজিস্টর ক্যালকুলেটর", style = MaterialTheme.typography.titleMedium)
          }
          Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            NumField("Supply (V)", vsText, Modifier.weight(1f)) { vsText = it }
            NumField("LED (Vf)", vfText, Modifier.weight(1f)) { vfText = it }
            NumField("Current (mA)", maText, Modifier.weight(1f)) { maText = it }
          }
          Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            TelemetryMetricCard("সঠিক হিসাব", "$exactLedR Ω", AmberCopper, Modifier.weight(1f))
            TelemetryMetricCard("প্রস্তাবিত (E12)", "$nearestE12 Ω", EmeraldSignal, Modifier.weight(1f))
          }
        }
      }
    }

    // Battery Runtime Calculator
    item {
      Surface(
        modifier = Modifier.fillMaxWidth(),
        color = MaterialTheme.colorScheme.surfaceContainer,
        shape = RoundedCornerShape(20.dp),
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
      ) {
        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
          Row(verticalAlignment = Alignment.CenterVertically) {
            Icon(Icons.Rounded.BatteryChargingFull, null, tint = EmeraldSignal, modifier = Modifier.size(20.dp))
            Spacer(modifier = Modifier.width(6.dp))
            Text("ব্যাটারি ব্যাকআপ হিসাব", style = MaterialTheme.typography.titleMedium)
          }
          Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            NumField("ব্যাটারি (mAh)", batMahText, Modifier.weight(1f)) { batMahText = it }
            NumField("রোবট লোড (mA)", loadMaText, Modifier.weight(1f)) { loadMaText = it }
          }
          TelemetryMetricCard(
            "আনুমানিক চলবে (৮৫% দক্ষতায়)",
            "${String.format(Locale.US, "%.1f", runtimeHours)} ঘণ্টা",
            CyanElectric,
            Modifier.fillMaxWidth(),
          )
        }
      }
    }

    // Motor Torque & Gear Ratio Calculator
    item {
      var motorRpmText by remember { mutableStateOf("300") }
      var motorTorqueText by remember { mutableStateOf("1.5") }
      var gearRatioText by remember { mutableStateOf("3") }
      val mRpm = motorRpmText.toFloatOrNull() ?: 300f
      val mTorque = motorTorqueText.toFloatOrNull() ?: 1.5f
      val ratio = (gearRatioText.toFloatOrNull() ?: 1f).coerceAtLeast(0.1f)
      val outRpm = mRpm / ratio
      val outTorque = mTorque * ratio * 0.85f // 85% gearbox efficiency

      Surface(
        modifier = Modifier.fillMaxWidth(),
        color = MaterialTheme.colorScheme.surfaceContainer,
        shape = RoundedCornerShape(20.dp),
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
      ) {
        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
          Row(verticalAlignment = Alignment.CenterVertically) {
            Icon(Icons.Rounded.Settings, null, tint = CyanElectric, modifier = Modifier.size(20.dp))
            Spacer(modifier = Modifier.width(6.dp))
            Text("মোটর টর্ক ও গিয়ার রেশিও", style = MaterialTheme.typography.titleMedium)
          }
          Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            NumField("মোটর RPM", motorRpmText, Modifier.weight(1f)) { motorRpmText = it }
            NumField("টর্ক (kg·cm)", motorTorqueText, Modifier.weight(1f)) { motorTorqueText = it }
            NumField("গিয়ার রেশিও", gearRatioText, Modifier.weight(1f)) { gearRatioText = it }
          }
          Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            TelemetryMetricCard("আউটপুট গতি", "${outRpm.toInt()} RPM", AmberCopper, Modifier.weight(1f))
            TelemetryMetricCard("আউটপুট টর্ক", "${String.format(Locale.US, "%.2f", outTorque)} kg·cm", EmeraldSignal, Modifier.weight(1f))
          }
        }
      }
    }

    // Ultrasonic Pulse-to-Distance Converter
    item {
      var pulseUsText by remember { mutableStateOf("1450") }
      val us = pulseUsText.toFloatOrNull() ?: 0f
      val distCm = (us * 0.0343f) / 2f
      val distIn = distCm / 2.54f

      Surface(
        modifier = Modifier.fillMaxWidth(),
        color = MaterialTheme.colorScheme.surfaceContainer,
        shape = RoundedCornerShape(20.dp),
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
      ) {
        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
          Text("আল্ট্রাসনিক পালস → দূরত্ব কনভার্টার", style = MaterialTheme.typography.titleMedium)
          NumField("Echo পালস সময় (µs)", pulseUsText, Modifier.fillMaxWidth()) { pulseUsText = it }
          Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            TelemetryMetricCard("সেন্টিমিটার", "${String.format(Locale.US, "%.1f", distCm)} cm", CyanElectric, Modifier.weight(1f))
            TelemetryMetricCard("ইঞ্চি", "${String.format(Locale.US, "%.1f", distIn)} in", AmberCopper, Modifier.weight(1f))
          }
        }
      }
    }
  }
}

@Composable
private fun BandSelectorRow(label: String, selected: Int, maxIdx: Int = 9, onSelect: (Int) -> Unit) {
  Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
    Text("$label: ${resistorColors[selected].nameBn} (${resistorColors[selected].digit})", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
    Row(
      modifier = Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()),
      horizontalArrangement = Arrangement.spacedBy(6.dp),
    ) {
      for (i in 0..maxIdx) {
        val bc = resistorColors[i]
        FilterChip(
          selected = selected == i,
          onClick = { onSelect(i) },
          label = { Text(bc.nameBn, fontSize = 11.sp) },
          leadingIcon = {
            Surface(
              modifier = Modifier.size(12.dp),
              color = bc.color,
              shape = RoundedCornerShape(4.dp),
              border = BorderStroke(1.dp, Color.White.copy(alpha = 0.5f)),
            ) {}
          },
        )
      }
    }
  }
}

@Composable
private fun NumField(label: String, value: String, modifier: Modifier, onChange: (String) -> Unit) {
  OutlinedTextField(
    value = value,
    onValueChange = { s -> if (s.all { it.isDigit() || it == '.' }) onChange(s) },
    label = { Text(label, fontSize = 11.sp, maxLines = 1) },
    singleLine = true,
    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
    modifier = modifier,
    shape = RoundedCornerShape(12.dp),
  )
}

@Composable
private fun PinoutsTabContent(components: List<ComponentInfo>) {
  var expandedId by remember { mutableStateOf<String?>(components.firstOrNull()?.id) }

  LazyColumn(
    modifier = Modifier.fillMaxSize(),
    contentPadding = PaddingValues(16.dp),
    verticalArrangement = Arrangement.spacedBy(12.dp),
  ) {
    items(components, key = { it.id }) { comp ->
      val expanded = expandedId == comp.id
      Surface(
        onClick = { expandedId = if (expanded) null else comp.id },
        color = MaterialTheme.colorScheme.surfaceContainer,
        shape = RoundedCornerShape(18.dp),
        border = BorderStroke(1.dp, if (expanded) CyanElectric.copy(alpha = 0.5f) else MaterialTheme.colorScheme.outline),
        modifier = Modifier.fillMaxWidth().testTag("component_${comp.id}"),
      ) {
        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
          Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
          ) {
            Column(modifier = Modifier.weight(1f)) {
              Text(comp.name, fontFamily = JetBrainsMono, fontWeight = FontWeight.Bold, color = CyanElectric, fontSize = 14.sp)
              Text(comp.nameBn, style = MaterialTheme.typography.titleMedium)
              Text("${comp.categoryBn} • ${comp.voltage} • ${comp.interfaceType}", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
            Icon(
              imageVector = if (expanded) Icons.Rounded.ExpandLess else Icons.Rounded.ExpandMore,
              contentDescription = null,
            )
          }

          AnimatedVisibility(visible = expanded) {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
              Text(comp.descriptionBn, style = MaterialTheme.typography.bodyMedium)
              Surface(
                color = MaterialTheme.colorScheme.surfaceContainerLowest,
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.fillMaxWidth(),
              ) {
                Column(modifier = Modifier.padding(10.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                  Text("পিনআউট গাইড", style = MaterialTheme.typography.labelLarge, color = AmberCopper)
                  comp.pinouts.forEach { (pin, desc) ->
                    Row(modifier = Modifier.fillMaxWidth()) {
                      Text(pin, fontFamily = JetBrainsMono, fontSize = 12.sp, color = EmeraldSignal, modifier = Modifier.width(126.dp))
                      Text(desc, style = MaterialTheme.typography.bodySmall, modifier = Modifier.weight(1f))
                    }
                  }
                }
              }
              Text("টিপস: ${comp.wiringTipBn}", style = MaterialTheme.typography.bodySmall, color = AmberCopper)
              CodeBlockCard(titleBn = "স্যাম্পল কোড", language = "Arduino / C++", code = comp.sampleCode)
            }
          }
        }
      }
    }
  }
}

@Composable
private fun CodeLabTabContent(
  snippets: List<CodeSnippetItem>,
  bookmarkedIds: Set<String>,
  onToggleBookmark: (String) -> Unit,
) {
  var onlySaved by remember { mutableStateOf(false) }
  val shown = if (onlySaved) snippets.filter { bookmarkedIds.contains(it.id) } else snippets

  LazyColumn(
    modifier = Modifier.fillMaxSize(),
    contentPadding = PaddingValues(16.dp),
    verticalArrangement = Arrangement.spacedBy(12.dp),
  ) {
    item {
      Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        FilterChip(
          selected = !onlySaved,
          onClick = { onlySaved = false },
          label = { Text("সব স্নিপেট (${snippets.size})") },
        )
        FilterChip(
          selected = onlySaved,
          onClick = { onlySaved = true },
          label = { Text("বুকমার্ক (${bookmarkedIds.size})") },
        )
      }
    }

    if (shown.isEmpty()) {
      item {
        Surface(
          modifier = Modifier.fillMaxWidth().padding(vertical = 24.dp),
          color = MaterialTheme.colorScheme.surfaceContainer,
          shape = RoundedCornerShape(16.dp),
        ) {
          Text(
            "কোনো বুকমার্ক করা কোড নেই। প্রয়োজনীয় স্নিপেটে বুকমার্ক আইকনে ট্যাপ করে সেভ করুন!",
            style = MaterialTheme.typography.bodyMedium,
            modifier = Modifier.padding(20.dp),
          )
        }
      }
    }

    items(shown, key = { it.id }) { sn ->
      Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
        Text(sn.descriptionBn, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
        CodeBlockCard(
          titleBn = sn.titleBn,
          language = sn.language,
          code = sn.code,
          isBookmarked = bookmarkedIds.contains(sn.id),
          onToggleBookmark = { onToggleBookmark(sn.id) },
        )
      }
    }
  }
}

@Composable
private fun OpenSourceTabContent(resources: List<OpenSourceResource>) {
  val context = LocalContext.current
  var selectedCategory by remember { mutableStateOf<String?>(null) }
  val categories = remember(resources) { resources.map { it.categoryBn }.distinct() }
  val shown =
    remember(resources, selectedCategory) {
      if (selectedCategory == null) resources else resources.filter { it.categoryBn == selectedCategory }
    }

  LazyColumn(
    modifier = Modifier.fillMaxSize(),
    contentPadding = PaddingValues(16.dp),
    verticalArrangement = Arrangement.spacedBy(12.dp),
  ) {
    item {
      Text(
        "বিশ্বের সেরা ওপেন-সোর্স রোবোটিক্স টুল, ফ্রেমওয়ার্ক, সিমুলেটর ও বিনামূল্যের বই:",
        style = MaterialTheme.typography.bodySmall,
        color = MaterialTheme.colorScheme.onSurfaceVariant,
      )
      Spacer(modifier = Modifier.height(8.dp))
      Row(
        modifier = Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()),
        horizontalArrangement = Arrangement.spacedBy(8.dp),
      ) {
        FilterChip(
          selected = selectedCategory == null,
          onClick = { selectedCategory = null },
          label = { Text("সব (${resources.size})") },
        )
        categories.forEach { cat ->
          FilterChip(
            selected = selectedCategory == cat,
            onClick = { selectedCategory = cat },
            label = { Text(cat) },
          )
        }
      }
    }

    items(shown, key = { it.id }) { res ->
      Surface(
        color = MaterialTheme.colorScheme.surfaceContainer,
        shape = RoundedCornerShape(18.dp),
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
        modifier = Modifier.fillMaxWidth().testTag("os_res_${res.id}"),
      ) {
        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
          Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
          ) {
            DifficultyBadge(res.level)
            Text(res.license, fontFamily = JetBrainsMono, fontSize = 11.sp, color = EmeraldSignal)
          }
          Text(res.name, style = MaterialTheme.typography.titleMedium, color = CyanElectric)
          Text(res.categoryBn, style = MaterialTheme.typography.labelMedium, color = AmberCopper)
          Text(res.descriptionBn, style = MaterialTheme.typography.bodyMedium)
          Text(
            "কখন ব্যবহার করবেন: ${res.whenToUseBn}",
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
          )
          Spacer(modifier = Modifier.height(2.dp))
          OutlinedButton(
            onClick = {
              runCatching {
                context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(res.url)))
              }
            },
            modifier = Modifier.fillMaxWidth().testTag("os_open_${res.id}"),
          ) {
            Icon(Icons.Rounded.OpenInNew, null, modifier = Modifier.size(18.dp))
            Spacer(modifier = Modifier.width(6.dp))
            Text("অফিসিয়াল ওপেন-সোর্স পেজ খুলুন")
          }
        }
      }
    }
  }
}
