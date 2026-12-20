package com.example.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material3.Checkbox
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.model.ProjectBlueprint
import com.example.model.SimulatorType
import com.example.ui.components.CodeBlockCard
import com.example.ui.components.DifficultyBadge
import com.example.ui.theme.AmberCopper
import com.example.ui.theme.CyanElectric
import com.example.ui.theme.EmeraldSignal
import com.example.ui.theme.JetBrainsMono

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ProjectDetailScreen(
  project: ProjectBlueprint,
  checkedSteps: Set<String>,
  onBack: () -> Unit,
  onToggleStep: (Int) -> Unit,
  onLaunchSimulator: (SimulatorType) -> Unit,
) {
  Scaffold(
    contentWindowInsets = WindowInsets(0, 0, 0, 0),
    topBar = {
      TopAppBar(
        windowInsets = WindowInsets(0, 0, 0, 0),
        title = { Text("প্রোজেক্ট ব্লুপ্রিন্ট", style = MaterialTheme.typography.titleMedium) },
        navigationIcon = {
          IconButton(onClick = onBack, modifier = Modifier.testTag("project_back_button")) {
            Icon(Icons.AutoMirrored.Rounded.ArrowBack, contentDescription = "পেছনে যান")
          }
        },
      )
    }
  ) { innerPadding ->
    LazyColumn(
      modifier = Modifier.fillMaxSize().padding(innerPadding),
      contentPadding = PaddingValues(16.dp),
      verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
      item {
        Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
          Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
            DifficultyBadge(project.level)
            Text(
              "${project.estimatedTimeBn} • ${project.estimatedCostBn}",
              fontFamily = JetBrainsMono,
              style = MaterialTheme.typography.labelSmall,
              color = EmeraldSignal,
            )
          }
          Text(project.titleBn, style = MaterialTheme.typography.headlineMedium)
          Text(project.summaryBn, style = MaterialTheme.typography.bodyLarge, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
      }

      // Bill of Materials
      item {
        Surface(
          modifier = Modifier.fillMaxWidth(),
          color = MaterialTheme.colorScheme.surfaceContainer,
          shape = RoundedCornerShape(18.dp),
          border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
        ) {
          Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Text("প্রয়োজনীয় যন্ত্রাংশ (BOM)", style = MaterialTheme.typography.titleMedium, color = CyanElectric)
            project.components.forEach { item ->
              Text("• $item", style = MaterialTheme.typography.bodyMedium)
            }
          }
        }
      }

      // Wiring Table
      item {
        Surface(
          modifier = Modifier.fillMaxWidth(),
          color = MaterialTheme.colorScheme.surfaceContainer,
          shape = RoundedCornerShape(18.dp),
          border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
        ) {
          Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Text("ওয়্যারিং টেবিল (Pin Connection)", style = MaterialTheme.typography.titleMedium, color = AmberCopper)
            project.wiringRows.forEach { (part, pin) ->
              Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                Text(part, style = MaterialTheme.typography.bodyMedium, modifier = Modifier.weight(1f))
                Text(pin, fontFamily = JetBrainsMono, fontSize = 12.sp, color = EmeraldSignal)
              }
            }
          }
        }
      }

      // Checkable Build Steps
      item {
        Surface(
          modifier = Modifier.fillMaxWidth(),
          color = MaterialTheme.colorScheme.surfaceContainer,
          shape = RoundedCornerShape(18.dp),
          border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
        ) {
          Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text("তৈরির ধাপসমূহ (+10 XP প্রতি ধাপ)", style = MaterialTheme.typography.titleMedium)
            project.buildSteps.forEachIndexed { idx, step ->
              val checked = checkedSteps.contains("${project.id}_$idx")
              Surface(
                onClick = { onToggleStep(idx) },
                color = MaterialTheme.colorScheme.surfaceContainer.copy(alpha = 0f),
                shape = RoundedCornerShape(10.dp),
                modifier = Modifier.fillMaxWidth().testTag("project_step_${project.id}_$idx"),
              ) {
                Row(
                  verticalAlignment = Alignment.CenterVertically,
                  modifier = Modifier.padding(vertical = 4.dp),
                ) {
                  Checkbox(checked = checked, onCheckedChange = { onToggleStep(idx) })
                  Text("${idx + 1}. $step", style = MaterialTheme.typography.bodyMedium)
                }
              }
            }
          }
        }
      }

      item {
        CodeBlockCard(
          titleBn = "প্রোজেক্ট Arduino কোড",
          language = "Arduino C++",
          code = project.codeSnippet,
        )
      }

      if (project.linkedSimulator != null) {
        item {
          OutlinedButton(
            onClick = { onLaunchSimulator(project.linkedSimulator) },
            modifier = Modifier.fillMaxWidth().height(52.dp).testTag("project_open_sim_button"),
            shape = RoundedCornerShape(14.dp),
          ) {
            Icon(Icons.Rounded.PlayArrow, null)
            Spacer(modifier = Modifier.width(8.dp))
            Text("সংশ্লিষ্ট সিমুলেটর চালান: ${project.linkedSimulator.shortBn}")
          }
        }
      }
    }
  }
}
