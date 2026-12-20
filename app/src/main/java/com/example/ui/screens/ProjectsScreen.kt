package com.example.ui.screens

import androidx.compose.foundation.BorderStroke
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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowForward
import androidx.compose.material.icons.rounded.Build
import androidx.compose.material.icons.rounded.EmojiEvents
import androidx.compose.material.icons.rounded.Schedule
import androidx.compose.material3.Icon
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp
import com.example.model.ProjectBlueprint
import com.example.ui.components.DifficultyBadge
import com.example.ui.theme.AmberCopper
import com.example.ui.theme.CyanElectric
import com.example.ui.theme.EmeraldSignal
import com.example.ui.theme.JetBrainsMono

@Composable
fun ProjectsScreen(
  projects: List<ProjectBlueprint>,
  checkedSteps: Set<String>,
  quizBestTotal: Int,
  onOpenProject: (String) -> Unit,
  onOpenQuiz: () -> Unit,
  modifier: Modifier = Modifier,
) {
  LazyColumn(
    modifier = modifier.fillMaxSize(),
    contentPadding = PaddingValues(16.dp),
    verticalArrangement = Arrangement.spacedBy(12.dp),
  ) {
    item {
      Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
        Text("হাতে-কলমে প্রোজেক্ট ও কুইজ", style = MaterialTheme.typography.headlineMedium)
        Text(
          "যন্ত্রাংশের তালিকা, ওয়্যারিং টেবিল, চেকলিস্ট ও সম্পূর্ণ Arduino কোডসহ",
          style = MaterialTheme.typography.bodySmall,
          color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
      }
    }

    item {
      Surface(
        onClick = onOpenQuiz,
        color = AmberCopper.copy(alpha = 0.14f),
        shape = RoundedCornerShape(20.dp),
        border = BorderStroke(1.dp, AmberCopper.copy(alpha = 0.5f)),
        modifier = Modifier.fillMaxWidth().testTag("projects_open_quiz_button"),
      ) {
        Row(
          modifier = Modifier.padding(16.dp),
          verticalAlignment = Alignment.CenterVertically,
          horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
          Icon(Icons.Rounded.EmojiEvents, null, tint = AmberCopper, modifier = Modifier.size(34.dp))
          Column(modifier = Modifier.weight(1f)) {
            Text("রোবোটিক্স মাস্টার কুইজ", style = MaterialTheme.typography.titleMedium)
            Text(
              "সেরা স্কোর: $quizBestTotal / 16 • ৪টি স্তরে ব্যাখ্যাসহ পরীক্ষা",
              style = MaterialTheme.typography.bodySmall,
              color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
          }
          Icon(Icons.AutoMirrored.Rounded.ArrowForward, null, tint = AmberCopper)
        }
      }
    }

    items(projects, key = { it.id }) { p ->
      val doneSteps = p.buildSteps.indices.count { checkedSteps.contains("${p.id}_$it") }
      val totalSteps = p.buildSteps.size
      val prog = if (totalSteps > 0) doneSteps.toFloat() / totalSteps else 0f

      Surface(
        onClick = { onOpenProject(p.id) },
        color = MaterialTheme.colorScheme.surfaceContainer,
        shape = RoundedCornerShape(18.dp),
        border = BorderStroke(1.dp, if (doneSteps == totalSteps && totalSteps > 0) EmeraldSignal.copy(alpha = 0.5f) else MaterialTheme.colorScheme.outline),
        modifier = Modifier.fillMaxWidth().testTag("project_card_${p.id}"),
      ) {
        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
          Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
          ) {
            DifficultyBadge(p.level)
            Text(
              text = p.estimatedCostBn,
              fontFamily = JetBrainsMono,
              style = MaterialTheme.typography.labelSmall,
              color = EmeraldSignal,
            )
          }
          Text(p.titleBn, style = MaterialTheme.typography.titleMedium)
          Text(p.summaryBn, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant, maxLines = 2)
          LinearProgressIndicator(
            progress = { prog },
            modifier = Modifier.fillMaxWidth().height(6.dp).clip(RoundedCornerShape(3.dp)),
            color = CyanElectric,
            trackColor = MaterialTheme.colorScheme.outline.copy(alpha = 0.4f),
          )
          Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
          ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
              Icon(Icons.Rounded.Schedule, null, modifier = Modifier.size(16.dp), tint = MaterialTheme.colorScheme.onSurfaceVariant)
              Spacer(modifier = Modifier.width(4.dp))
              Text(p.estimatedTimeBn, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
              Spacer(modifier = Modifier.width(12.dp))
              Icon(Icons.Rounded.Build, null, modifier = Modifier.size(16.dp), tint = AmberCopper)
              Spacer(modifier = Modifier.width(4.dp))
              Text("$doneSteps/$totalSteps ধাপ", style = MaterialTheme.typography.bodySmall, color = AmberCopper)
            }
            Icon(Icons.AutoMirrored.Rounded.ArrowForward, null, modifier = Modifier.size(18.dp))
          }
        }
      }
    }
  }
}
