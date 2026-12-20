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
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.Cancel
import androidx.compose.material.icons.rounded.EmojiEvents
import androidx.compose.material3.Button
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.example.model.QuizQuestion
import com.example.model.RoboticsTrack
import com.example.ui.theme.AmberCopper
import com.example.ui.theme.CoralAlert
import com.example.ui.theme.CyanElectric
import com.example.ui.theme.EmeraldSignal
import com.example.ui.theme.JetBrainsMono

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun QuizScreen(
  questions: List<QuizQuestion>,
  highScores: Map<String, Int>,
  onFinishTrack: (RoboticsTrack, Int, Int) -> Unit,
  onBack: () -> Unit,
) {
  var activeTrack by remember { mutableStateOf<RoboticsTrack?>(null) }
  var qIndex by remember { mutableIntStateOf(0) }
  var selectedOption by remember { mutableStateOf<Int?>(null) }
  var score by remember { mutableIntStateOf(0) }
  var finished by remember { mutableStateOf(false) }

  Scaffold(
    contentWindowInsets = WindowInsets(0, 0, 0, 0),
    topBar = {
      TopAppBar(
        windowInsets = WindowInsets(0, 0, 0, 0),
        title = { Text(activeTrack?.titleBn ?: "রোবোটিক্স কুইজ চ্যালেঞ্জ", style = MaterialTheme.typography.titleMedium) },
        navigationIcon = {
          IconButton(
            onClick = {
              if (activeTrack != null) {
                activeTrack = null
              } else {
                onBack()
              }
            },
            modifier = Modifier.testTag("quiz_back_button"),
          ) {
            Icon(Icons.AutoMirrored.Rounded.ArrowBack, contentDescription = "পেছনে যান")
          }
        },
      )
    }
  ) { innerPadding ->
    if (activeTrack == null) {
      LazyColumn(
        modifier = Modifier.fillMaxSize().padding(innerPadding),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
      ) {
        item {
          Text(
            "একটি স্তর বেছে নিয়ে কুইজ শুরু করুন (প্রতি সঠিক উত্তরে +20 XP)",
            style = MaterialTheme.typography.bodyMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
          )
        }
        items(RoboticsTrack.entries) { track ->
          val total = questions.count { it.track == track }
          val best = highScores[track.id] ?: 0
          Surface(
            onClick = {
              activeTrack = track
              qIndex = 0
              selectedOption = null
              score = 0
              finished = false
            },
            color = MaterialTheme.colorScheme.surfaceContainer,
            shape = RoundedCornerShape(18.dp),
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
            modifier = Modifier.fillMaxWidth().testTag("quiz_track_${track.id}"),
          ) {
            Row(
              modifier = Modifier.padding(16.dp),
              verticalAlignment = Alignment.CenterVertically,
              horizontalArrangement = Arrangement.SpaceBetween,
            ) {
              Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text("${track.badgeBn} • ${track.titleBn}", style = MaterialTheme.typography.titleMedium)
                Text("$total টি প্রশ্ন • ${track.level.labelBn}", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
              }
              Text(
                text = "সেরা: $best/$total",
                fontFamily = JetBrainsMono,
                fontWeight = FontWeight.Bold,
                color = if (best == total && total > 0) EmeraldSignal else AmberCopper,
              )
            }
          }
        }
      }
    } else {
      val track = activeTrack!!
      val trackQuestions = remember(track) { questions.filter { it.track == track } }
      if (finished) {
        Column(
          modifier = Modifier.fillMaxSize().padding(innerPadding).padding(24.dp),
          horizontalAlignment = Alignment.CenterHorizontally,
          verticalArrangement = Arrangement.Center,
        ) {
          Icon(Icons.Rounded.EmojiEvents, null, tint = AmberCopper, modifier = Modifier.size(64.dp))
          Spacer(modifier = Modifier.height(12.dp))
          Text("কুইজ সম্পন্ন!", style = MaterialTheme.typography.headlineMedium)
          Spacer(modifier = Modifier.height(6.dp))
          Text(
            "আপনার স্কোর: $score / ${trackQuestions.size}",
            fontFamily = JetBrainsMono,
            style = MaterialTheme.typography.headlineSmall,
            color = CyanElectric,
          )
          Spacer(modifier = Modifier.height(6.dp))
          Text(
            when {
              score == trackQuestions.size -> "অসাধারণ! আপনি এই স্তরে ১০০% প্রস্তুত!"
              score >= trackQuestions.size / 2 -> "দারুণ চেষ্টা! আরেকটু অনুশীলনে নিখুঁত হবেন।"
              else -> "কোর্স পাঠগুলো আরেকবার দেখে আবার চেষ্টা করুন।"
            },
            style = MaterialTheme.typography.bodyLarge,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
          )
          Spacer(modifier = Modifier.height(24.dp))
          Button(
            onClick = {
              qIndex = 0
              selectedOption = null
              score = 0
              finished = false
            },
            modifier = Modifier.fillMaxWidth().height(50.dp),
          ) { Text("আবার খেলুন") }
          Spacer(modifier = Modifier.height(10.dp))
          OutlinedButton(
            onClick = { activeTrack = null },
            modifier = Modifier.fillMaxWidth().height(50.dp),
          ) { Text("অন্য স্তর বেছে নিন") }
        }
      } else {
        val q = trackQuestions[qIndex]
        LazyColumn(
          modifier = Modifier.fillMaxSize().padding(innerPadding),
          contentPadding = PaddingValues(16.dp),
          verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
          item {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
              Text("প্রশ্ন ${qIndex + 1} / ${trackQuestions.size}", fontFamily = JetBrainsMono, color = CyanElectric)
              Text("স্কোর: $score", fontFamily = JetBrainsMono, color = AmberCopper)
            }
            Spacer(modifier = Modifier.height(6.dp))
            LinearProgressIndicator(
              progress = { (qIndex + 1).toFloat() / trackQuestions.size },
              modifier = Modifier.fillMaxWidth().height(6.dp).clip(RoundedCornerShape(3.dp)),
              color = CyanElectric,
            )
          }

          item {
            Surface(
              modifier = Modifier.fillMaxWidth(),
              color = MaterialTheme.colorScheme.surfaceContainer,
              shape = RoundedCornerShape(18.dp),
              border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
            ) {
              Text(
                q.questionBn,
                style = MaterialTheme.typography.titleLarge,
                modifier = Modifier.padding(18.dp),
              )
            }
          }

          q.optionsBn.forEachIndexed { idx, opt ->
            item {
              val chosen = selectedOption
              val isCorrect = idx == q.correctIndex
              val borderColor =
                when {
                  chosen == null -> MaterialTheme.colorScheme.outline
                  isCorrect -> EmeraldSignal
                  chosen == idx -> CoralAlert
                  else -> MaterialTheme.colorScheme.outline.copy(alpha = 0.4f)
                }
              val bgColor =
                when {
                  chosen == null -> MaterialTheme.colorScheme.surfaceContainer
                  isCorrect -> EmeraldSignal.copy(alpha = 0.14f)
                  chosen == idx -> CoralAlert.copy(alpha = 0.14f)
                  else -> MaterialTheme.colorScheme.surfaceContainer.copy(alpha = 0.6f)
                }

              Surface(
                onClick = {
                  if (selectedOption == null) {
                    selectedOption = idx
                    if (idx == q.correctIndex) score++
                  }
                },
                color = bgColor,
                shape = RoundedCornerShape(14.dp),
                border = BorderStroke(1.5.dp, borderColor),
                modifier = Modifier.fillMaxWidth().testTag("quiz_option_$idx"),
              ) {
                Row(
                  modifier = Modifier.padding(16.dp),
                  verticalAlignment = Alignment.CenterVertically,
                  horizontalArrangement = Arrangement.SpaceBetween,
                ) {
                  Text(opt, style = MaterialTheme.typography.bodyLarge, modifier = Modifier.weight(1f))
                  if (chosen != null && isCorrect) {
                    Spacer(modifier = Modifier.width(8.dp))
                    Icon(Icons.Rounded.CheckCircle, null, tint = EmeraldSignal)
                  } else if (chosen == idx && !isCorrect) {
                    Spacer(modifier = Modifier.width(8.dp))
                    Icon(Icons.Rounded.Cancel, null, tint = CoralAlert)
                  }
                }
              }
            }
          }

          if (selectedOption != null) {
            item {
              Surface(
                color = CyanElectric.copy(alpha = 0.1f),
                shape = RoundedCornerShape(14.dp),
                border = BorderStroke(1.dp, CyanElectric.copy(alpha = 0.4f)),
                modifier = Modifier.fillMaxWidth(),
              ) {
                Text(
                  "ব্যাখ্যা: ${q.explanationBn}",
                  style = MaterialTheme.typography.bodyMedium,
                  modifier = Modifier.padding(14.dp),
                )
              }
              Spacer(modifier = Modifier.height(10.dp))
              Button(
                onClick = {
                  if (qIndex + 1 < trackQuestions.size) {
                    qIndex++
                    selectedOption = null
                  } else {
                    onFinishTrack(track, score, trackQuestions.size)
                    finished = true
                  }
                },
                modifier = Modifier.fillMaxWidth().height(52.dp).testTag("quiz_next_button"),
              ) {
                Text(if (qIndex + 1 < trackQuestions.size) "পরবর্তী প্রশ্ন" else "ফলাফল দেখুন")
              }
            }
          }
        }
      }
    }
  }
}
