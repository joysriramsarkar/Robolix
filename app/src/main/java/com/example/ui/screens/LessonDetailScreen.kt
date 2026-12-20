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
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.Lightbulb
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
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
import com.example.model.Lesson
import com.example.model.SimulatorType
import com.example.ui.components.CodeBlockCard
import com.example.ui.components.DifficultyBadge
import com.example.ui.components.FormulaCard
import com.example.ui.theme.AmberCopper
import com.example.ui.theme.CyanElectric
import com.example.ui.theme.EmeraldSignal
import com.example.ui.theme.JetBrainsMono

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun LessonDetailScreen(
  lesson: Lesson,
  isCompleted: Boolean,
  onBack: () -> Unit,
  onToggleComplete: () -> Unit,
  onLaunchSimulator: (SimulatorType) -> Unit,
) {
  Scaffold(
    contentWindowInsets = WindowInsets(0, 0, 0, 0),
    topBar = {
      TopAppBar(
        windowInsets = WindowInsets(0, 0, 0, 0),
        title = {
          Text(
            text = lesson.track.titleBn,
            style = MaterialTheme.typography.titleMedium,
            maxLines = 1,
          )
        },
        navigationIcon = {
          IconButton(onClick = onBack, modifier = Modifier.testTag("lesson_back_button")) {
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
          Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(10.dp),
          ) {
            DifficultyBadge(lesson.track.level)
            Text(
              text = "${lesson.durationMinutes} মিনিট • +${lesson.xpReward} XP",
              fontFamily = JetBrainsMono,
              style = MaterialTheme.typography.labelSmall,
              color = AmberCopper,
            )
          }
          Text(lesson.titleBn, style = MaterialTheme.typography.headlineMedium)
          Text(
            lesson.englishTerm,
            fontFamily = JetBrainsMono,
            style = MaterialTheme.typography.labelMedium,
            color = CyanElectric,
          )
          Text(
            lesson.summaryBn,
            style = MaterialTheme.typography.bodyLarge,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
          )
        }
      }

      lesson.sections.forEach { sec ->
        item {
          Surface(
            modifier = Modifier.fillMaxWidth(),
            color = MaterialTheme.colorScheme.surfaceContainer,
            shape = RoundedCornerShape(18.dp),
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
          ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
              Text(sec.headingBn, style = MaterialTheme.typography.titleMedium, color = MaterialTheme.colorScheme.primary)
              Text(sec.bodyBn, style = MaterialTheme.typography.bodyLarge)
              sec.bulletPointsBn.forEach { point ->
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                  Text("▸", color = AmberCopper)
                  Text(point, style = MaterialTheme.typography.bodyMedium)
                }
              }
            }
          }
        }
      }

      if (lesson.formula != null && lesson.formulaTitle != null) {
        item {
          FormulaCard(
            titleBn = lesson.formulaTitle,
            formula = lesson.formula,
            explainBn = lesson.formulaExplainBn.orEmpty(),
          )
        }
      }

      if (lesson.codeSnippet != null) {
        item {
          CodeBlockCard(
            titleBn = lesson.codeTitle ?: "উদাহরণ কোড",
            language = lesson.codeLanguage,
            code = lesson.codeSnippet,
          )
        }
      }

      item {
        Surface(
          modifier = Modifier.fillMaxWidth(),
          color = AmberCopper.copy(alpha = 0.12f),
          shape = RoundedCornerShape(16.dp),
          border = BorderStroke(1.dp, AmberCopper.copy(alpha = 0.45f)),
        ) {
          Row(modifier = Modifier.padding(14.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            Icon(Icons.Rounded.Lightbulb, null, tint = AmberCopper, modifier = Modifier.size(22.dp))
            Text(lesson.keyTipBn, style = MaterialTheme.typography.bodyMedium)
          }
        }
      }

      if (lesson.linkedSimulator != null) {
        item {
          OutlinedButton(
            onClick = { onLaunchSimulator(lesson.linkedSimulator) },
            modifier = Modifier.fillMaxWidth().height(52.dp).testTag("lesson_open_simulator_button"),
            shape = RoundedCornerShape(14.dp),
          ) {
            Icon(Icons.Rounded.PlayArrow, null)
            Spacer(modifier = Modifier.width(8.dp))
            Text("সিমুলেটরে পরীক্ষা করুন: ${lesson.linkedSimulator.titleBn}")
          }
        }
      }

      item {
        Button(
          onClick = onToggleComplete,
          modifier = Modifier.fillMaxWidth().height(54.dp).testTag("lesson_complete_button"),
          shape = RoundedCornerShape(14.dp),
          colors =
            if (isCompleted)
              ButtonDefaults.buttonColors(
                containerColor = EmeraldSignal.copy(alpha = 0.2f),
                contentColor = EmeraldSignal,
              )
            else ButtonDefaults.buttonColors(),
        ) {
          Icon(Icons.Rounded.CheckCircle, null)
          Spacer(modifier = Modifier.width(8.dp))
          Text(
            if (isCompleted) "পাঠ সম্পন্ন হয়েছে ✓ (আবার পরিবর্তন করুন)"
            else "পাঠ সম্পন্ন করুন (+${lesson.xpReward} XP)"
          )
        }
        Spacer(modifier = Modifier.height(16.dp))
      }
    }
  }
}
