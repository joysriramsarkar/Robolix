package com.example.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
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
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowForward
import androidx.compose.material.icons.rounded.Bolt
import androidx.compose.material.icons.rounded.DarkMode
import androidx.compose.material.icons.rounded.EmojiEvents
import androidx.compose.material.icons.rounded.LightMode
import androidx.compose.material.icons.rounded.Memory
import androidx.compose.material.icons.rounded.PrecisionManufacturing
import androidx.compose.material.icons.rounded.Radar
import androidx.compose.material.icons.rounded.ShowChart
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.R
import com.example.model.Lesson
import com.example.model.RoboticsTrack
import com.example.model.SimulatorType
import com.example.model.UserStats
import com.example.ui.components.SectionHeader
import com.example.ui.theme.AmberCopper
import com.example.ui.theme.CyanElectric
import com.example.ui.theme.EmeraldSignal
import com.example.ui.theme.JetBrainsMono
import com.example.ui.theme.VioletLogic

@Composable
fun HomeScreen(
  stats: UserStats,
  lessons: List<Lesson>,
  onOpenTrack: (RoboticsTrack) -> Unit,
  onOpenSimulator: (SimulatorType) -> Unit,
  onOpenQuiz: () -> Unit,
  onToggleTheme: () -> Unit,
  modifier: Modifier = Modifier,
) {
  val completedCount = stats.completedLessonIds.size
  val totalLessons = lessons.size
  val overallProgress = if (totalLessons > 0) completedCount.toFloat() / totalLessons else 0f

  LazyColumn(
    modifier = modifier.fillMaxSize(),
    contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 12.dp, bottom = 28.dp),
    verticalArrangement = Arrangement.spacedBy(18.dp),
  ) {
    // Top Brand Header
    item {
      Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween,
      ) {
        Column {
          Text(
            text = "রোবোটিক্স ল্যাব",
            style = MaterialTheme.typography.headlineMedium,
            color = MaterialTheme.colorScheme.onBackground,
          )
          Text(
            text = "শুরু থেকে প্রো — বাংলায় সম্পূর্ণ রোবোটিক্স",
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
          )
        }
        IconButton(
          onClick = onToggleTheme,
          modifier = Modifier.testTag("toggle_theme_button"),
        ) {
          Icon(
            imageVector = if (stats.isDarkTheme) Icons.Rounded.LightMode else Icons.Rounded.DarkMode,
            contentDescription = "থিম পরিবর্তন করুন",
            tint = AmberCopper,
          )
        }
      }
    }

    // Hero Banner with Progress Overlay
    item {
      Surface(
        modifier = Modifier.fillMaxWidth().height(196.dp),
        shape = RoundedCornerShape(24.dp),
        border = BorderStroke(1.dp, CyanElectric.copy(alpha = 0.35f)),
      ) {
        Box(modifier = Modifier.fillMaxSize()) {
          Image(
            painter = painterResource(R.drawable.img_hero_robotics),
            contentDescription = "রোবোটিক্স ল্যাব হিরো ব্যানার",
            contentScale = ContentScale.Crop,
            modifier = Modifier.fillMaxSize(),
          )
          Box(
            modifier =
              Modifier.fillMaxSize()
                .background(
                  Brush.verticalGradient(
                    colors =
                      listOf(
                        Color(0xFF071019).copy(alpha = 0.25f),
                        Color(0xFF071019).copy(alpha = 0.90f),
                      )
                  )
                )
          )
          Column(
            modifier = Modifier.fillMaxSize().padding(18.dp),
            verticalArrangement = Arrangement.SpaceBetween,
          ) {
            Row(
              modifier = Modifier.fillMaxWidth(),
              horizontalArrangement = Arrangement.SpaceBetween,
              verticalAlignment = Alignment.CenterVertically,
            ) {
              Surface(
                color = CyanElectric.copy(alpha = 0.18f),
                shape = RoundedCornerShape(10.dp),
                border = BorderStroke(1.dp, CyanElectric.copy(alpha = 0.55f)),
              ) {
                Text(
                  text = stats.rankTitleBn,
                  color = CyanElectric,
                  style = MaterialTheme.typography.labelLarge,
                  modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                )
              }
              Text(
                text = "${stats.totalXp} XP",
                fontFamily = JetBrainsMono,
                fontWeight = FontWeight.Bold,
                fontSize = 15.sp,
                color = AmberCopper,
              )
            }

            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
              Text(
                text = "সম্পূর্ণ অগ্রগতি: $completedCount / $totalLessons টি পাঠ",
                style = MaterialTheme.typography.titleMedium,
                color = Color(0xFFEBF2FA),
              )
              LinearProgressIndicator(
                progress = { overallProgress },
                modifier = Modifier.fillMaxWidth().height(8.dp).clip(RoundedCornerShape(4.dp)),
                color = CyanElectric,
                trackColor = Color.White.copy(alpha = 0.18f),
              )
            }
          }
        }
      }
    }

    // Quick Simulation Lab Strip
    item {
      Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        SectionHeader(
          titleBn = "ইন্টারঅ্যাক্টিভ সিমুলেশন ল্যাব",
          actionTextBn = "ওয়ার্কবেঞ্চ",
          onAction = { onOpenSimulator(SimulatorType.WORKBENCH) },
        )
        LazyRow(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
          items(SimulatorType.entries) { sim ->
            val (icon, accent) = simVisual(sim)
            Surface(
              onClick = { onOpenSimulator(sim) },
              color = MaterialTheme.colorScheme.surfaceContainer,
              shape = RoundedCornerShape(18.dp),
              border = BorderStroke(1.dp, accent.copy(alpha = 0.35f)),
              modifier = Modifier.width(156.dp).testTag("home_sim_${sim.id}"),
            ) {
              Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Box(
                  modifier =
                    Modifier.size(38.dp)
                      .background(accent.copy(alpha = 0.16f), RoundedCornerShape(12.dp)),
                  contentAlignment = Alignment.Center,
                ) {
                  Icon(icon, null, tint = accent, modifier = Modifier.size(22.dp))
                }
                Text(
                  text = sim.shortBn,
                  style = MaterialTheme.typography.titleSmall,
                  color = MaterialTheme.colorScheme.onSurface,
                  maxLines = 1,
                )
                Text(
                  text = sim.tagBn,
                  style = MaterialTheme.typography.bodySmall,
                  color = accent,
                  maxLines = 1,
                )
              }
            }
          }
        }
      }
    }

    // 6-Level Roadmap
    item {
      SectionHeader(
        titleBn = "৬-স্তরের রোডম্যাপ (০ → আসল রোবট)",
      )
    }

    items(RoboticsTrack.entries) { track ->
      val trackLessons = lessons.filter { it.track == track }
      val done = trackLessons.count { stats.completedLessonIds.contains(it.id) }
      val total = trackLessons.size
      val progress = if (total > 0) done.toFloat() / total else 0f
      val imgRes =
        when (track) {
          RoboticsTrack.ELECTRONICS -> R.drawable.img_track_electronics
          RoboticsTrack.SENSORS -> R.drawable.img_track_sensors
          RoboticsTrack.CODING -> R.drawable.img_hero_robotics
          RoboticsTrack.ADVANCED_ROBOTICS -> R.drawable.img_track_advanced
          RoboticsTrack.HARDWARE_POWER -> R.drawable.img_track_electronics
          RoboticsTrack.OPEN_SOURCE_PRO -> R.drawable.img_track_advanced
        }

      Surface(
        onClick = { onOpenTrack(track) },
        color = MaterialTheme.colorScheme.surfaceContainer,
        shape = RoundedCornerShape(20.dp),
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
        modifier = Modifier.fillMaxWidth().testTag("home_track_${track.id}"),
      ) {
        Row(
          modifier = Modifier.padding(12.dp),
          verticalAlignment = Alignment.CenterVertically,
          horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
          Image(
            painter = painterResource(imgRes),
            contentDescription = track.titleBn,
            contentScale = ContentScale.Crop,
            modifier = Modifier.size(76.dp).clip(RoundedCornerShape(14.dp)),
          )
          Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Row(
              verticalAlignment = Alignment.CenterVertically,
              horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
              Text(
                text = track.badgeBn,
                style = MaterialTheme.typography.labelSmall,
                color = CyanElectric,
              )
              Text(
                text = "• $done/$total সম্পন্ন",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
              )
            }
            Text(
              text = track.titleBn,
              style = MaterialTheme.typography.titleMedium,
              color = MaterialTheme.colorScheme.onSurface,
            )
            Text(
              text = track.subtitleBn,
              style = MaterialTheme.typography.bodySmall,
              color = MaterialTheme.colorScheme.onSurfaceVariant,
              maxLines = 1,
            )
            Spacer(modifier = Modifier.height(2.dp))
            LinearProgressIndicator(
              progress = { progress },
              modifier = Modifier.fillMaxWidth().height(6.dp).clip(RoundedCornerShape(3.dp)),
              color = EmeraldSignal,
              trackColor = MaterialTheme.colorScheme.outline.copy(alpha = 0.4f),
            )
          }
          Icon(
            imageVector = Icons.AutoMirrored.Rounded.ArrowForward,
            contentDescription = null,
            tint = MaterialTheme.colorScheme.onSurfaceVariant,
          )
        }
      }
    }

    // Quiz Challenge Banner
    item {
      Surface(
        onClick = onOpenQuiz,
        color = AmberCopper.copy(alpha = 0.14f),
        shape = RoundedCornerShape(20.dp),
        border = BorderStroke(1.dp, AmberCopper.copy(alpha = 0.45f)),
        modifier = Modifier.fillMaxWidth().testTag("home_quiz_banner"),
      ) {
        Row(
          modifier = Modifier.padding(16.dp),
          verticalAlignment = Alignment.CenterVertically,
          horizontalArrangement = Arrangement.spacedBy(14.dp),
        ) {
          Box(
            modifier = Modifier.size(48.dp).background(AmberCopper.copy(alpha = 0.22f), CircleShape),
            contentAlignment = Alignment.Center,
          ) {
            Icon(Icons.Rounded.EmojiEvents, null, tint = AmberCopper, modifier = Modifier.size(26.dp))
          }
          Column(modifier = Modifier.weight(1f)) {
            Text("কুইজ চ্যালেঞ্জ ও স্কিল টেস্ট", style = MaterialTheme.typography.titleMedium)
            Text(
              "২৪টি ব্যাখ্যাসহ প্রশ্ন সমাধান করে XP ও মাস্টার ব্যাজ জিতুন",
              style = MaterialTheme.typography.bodySmall,
              color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
          }
          Icon(Icons.AutoMirrored.Rounded.ArrowForward, null, tint = AmberCopper)
        }
      }
    }
  }
}

private fun simVisual(type: SimulatorType): Pair<ImageVector, Color> =
  when (type) {
    SimulatorType.WORKBENCH -> Icons.Rounded.PrecisionManufacturing to CyanElectric
    SimulatorType.CIRCUIT -> Icons.Rounded.Bolt to AmberCopper
    SimulatorType.ARENA -> Icons.Rounded.Radar to EmeraldSignal
    SimulatorType.ROBOT_ARM -> Icons.Rounded.PrecisionManufacturing to CyanElectric
    SimulatorType.PID -> Icons.Rounded.ShowChart to VioletLogic
    SimulatorType.LOGIC_GATE -> Icons.Rounded.Memory to CyanElectric
  }
