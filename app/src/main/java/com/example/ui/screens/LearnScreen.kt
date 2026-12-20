package com.example.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowForward
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.PlayCircle
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material.icons.rounded.Timer
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.example.model.Lesson
import com.example.model.RoboticsTrack
import com.example.ui.components.DifficultyBadge
import com.example.ui.theme.AmberCopper
import com.example.ui.theme.CyanElectric
import com.example.ui.theme.EmeraldSignal
import com.example.ui.theme.JetBrainsMono

@Composable
fun LearnScreen(
  lessons: List<Lesson>,
  completedIds: Set<String>,
  selectedTrack: RoboticsTrack?,
  onSelectTrack: (RoboticsTrack?) -> Unit,
  onOpenLesson: (String) -> Unit,
  modifier: Modifier = Modifier,
) {
  var query by remember { mutableStateOf("") }

  val filtered =
    remember(lessons, selectedTrack, query) {
      lessons.filter { lesson ->
        val matchesTrack = selectedTrack == null || lesson.track == selectedTrack
        val matchesQuery =
          query.isBlank() ||
            lesson.titleBn.contains(query, ignoreCase = true) ||
            lesson.englishTerm.contains(query, ignoreCase = true) ||
            lesson.summaryBn.contains(query, ignoreCase = true)
        matchesTrack && matchesQuery
      }
    }

  Column(modifier = modifier.fillMaxSize()) {
    Column(
      modifier = Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 12.dp),
      verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
      Text("রোবোটিক্স কোর্স কারিকুলাম", style = MaterialTheme.typography.headlineMedium)
      OutlinedTextField(
        value = query,
        onValueChange = { query = it },
        leadingIcon = { Icon(Icons.Rounded.Search, null) },
        placeholder = { Text("পাঠ খুঁজুন (যেমন: PID, Servo, I2C)") },
        singleLine = true,
        shape = RoundedCornerShape(14.dp),
        modifier = Modifier.fillMaxWidth().testTag("learn_search_input"),
      )
      Row(
        modifier = Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()),
        horizontalArrangement = Arrangement.spacedBy(8.dp),
      ) {
        FilterChip(
          selected = selectedTrack == null,
          onClick = { onSelectTrack(null) },
          label = { Text("সব (${lessons.size})") },
          modifier = Modifier.testTag("filter_track_all"),
        )
        RoboticsTrack.entries.forEach { track ->
          FilterChip(
            selected = selectedTrack == track,
            onClick = { onSelectTrack(track) },
            label = { Text(track.badgeBn + ": " + track.level.labelBn) },
            modifier = Modifier.testTag("filter_track_${track.id}"),
          )
        }
      }
    }

    LazyColumn(
      modifier = Modifier.fillMaxSize(),
      contentPadding = PaddingValues(16.dp),
      verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
      items(filtered, key = { it.id }) { lesson ->
        val isDone = completedIds.contains(lesson.id)
        Surface(
          onClick = { onOpenLesson(lesson.id) },
          color = MaterialTheme.colorScheme.surfaceContainer,
          shape = RoundedCornerShape(18.dp),
          border =
            BorderStroke(
              1.dp,
              if (isDone) EmeraldSignal.copy(alpha = 0.5f) else MaterialTheme.colorScheme.outline,
            ),
          modifier = Modifier.fillMaxWidth().testTag("lesson_card_${lesson.id}"),
        ) {
          Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Row(
              modifier = Modifier.fillMaxWidth(),
              verticalAlignment = Alignment.CenterVertically,
              horizontalArrangement = Arrangement.SpaceBetween,
            ) {
              Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp),
              ) {
                DifficultyBadge(lesson.track.level)
                Text(
                  text = "+${lesson.xpReward} XP",
                  fontFamily = JetBrainsMono,
                  style = MaterialTheme.typography.labelSmall,
                  color = AmberCopper,
                )
              }
              if (isDone) {
                Icon(
                  imageVector = Icons.Rounded.CheckCircle,
                  contentDescription = "সম্পন্ন",
                  tint = EmeraldSignal,
                  modifier = Modifier.size(22.dp),
                )
              }
            }

            Text(
              text = lesson.titleBn,
              style = MaterialTheme.typography.titleMedium,
              color = MaterialTheme.colorScheme.onSurface,
            )
            Text(
              text = lesson.englishTerm,
              fontFamily = JetBrainsMono,
              style = MaterialTheme.typography.bodySmall,
              color = CyanElectric,
            )
            Text(
              text = lesson.summaryBn,
              style = MaterialTheme.typography.bodySmall,
              color = MaterialTheme.colorScheme.onSurfaceVariant,
              maxLines = 2,
            )

            Row(
              modifier = Modifier.fillMaxWidth(),
              horizontalArrangement = Arrangement.SpaceBetween,
              verticalAlignment = Alignment.CenterVertically,
            ) {
              Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(Icons.Rounded.Timer, null, modifier = Modifier.size(16.dp), tint = MaterialTheme.colorScheme.onSurfaceVariant)
                Spacer(modifier = Modifier.width(4.dp))
                Text(
                  text = "${lesson.durationMinutes} মিনিট",
                  style = MaterialTheme.typography.bodySmall,
                  color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                if (lesson.linkedSimulator != null) {
                  Spacer(modifier = Modifier.width(12.dp))
                  Icon(Icons.Rounded.PlayCircle, null, modifier = Modifier.size(16.dp), tint = CyanElectric)
                  Spacer(modifier = Modifier.width(4.dp))
                  Text(
                    text = "সিমুলেটর যুক্ত",
                    style = MaterialTheme.typography.bodySmall,
                    color = CyanElectric,
                    fontWeight = FontWeight.Medium,
                  )
                }
              }
              Icon(
                imageVector = Icons.AutoMirrored.Rounded.ArrowForward,
                contentDescription = null,
                tint = MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier.size(20.dp),
              )
            }
          }
        }
      }
    }
  }
}
