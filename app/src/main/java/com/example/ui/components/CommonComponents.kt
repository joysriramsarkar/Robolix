package com.example.ui.components

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.widget.Toast
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.BookmarkBorder
import androidx.compose.material.icons.outlined.ContentCopy
import androidx.compose.material.icons.rounded.Bookmark
import androidx.compose.material.icons.rounded.Functions
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.model.DifficultyLevel
import com.example.ui.theme.AmberCopper
import com.example.ui.theme.CoralAlert
import com.example.ui.theme.CyanElectric
import com.example.ui.theme.EmeraldSignal
import com.example.ui.theme.JetBrainsMono
import com.example.ui.theme.VioletLogic

@Composable
fun DifficultyBadge(level: DifficultyLevel, modifier: Modifier = Modifier) {
  val (bg, fg) =
    when (level) {
      DifficultyLevel.BEGINNER -> EmeraldSignal.copy(alpha = 0.16f) to EmeraldSignal
      DifficultyLevel.INTERMEDIATE -> CyanElectric.copy(alpha = 0.16f) to CyanElectric
      DifficultyLevel.ADVANCED -> AmberCopper.copy(alpha = 0.16f) to AmberCopper
      DifficultyLevel.PRO -> CoralAlert.copy(alpha = 0.16f) to CoralAlert
    }
  Surface(
    modifier = modifier,
    color = bg,
    shape = RoundedCornerShape(8.dp),
    border = BorderStroke(1.dp, fg.copy(alpha = 0.4f)),
  ) {
    Text(
      text = level.labelBn,
      color = fg,
      style = MaterialTheme.typography.labelMedium,
      fontWeight = FontWeight.SemiBold,
      modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp),
    )
  }
}

@Composable
fun SectionHeader(
  titleBn: String,
  actionTextBn: String? = null,
  onAction: (() -> Unit)? = null,
  modifier: Modifier = Modifier,
) {
  Row(
    modifier = modifier.fillMaxWidth(),
    horizontalArrangement = Arrangement.SpaceBetween,
    verticalAlignment = Alignment.CenterVertically,
  ) {
    Text(
      text = titleBn,
      style = MaterialTheme.typography.titleLarge,
      color = MaterialTheme.colorScheme.onBackground,
    )
    if (actionTextBn != null && onAction != null) {
      Surface(
        onClick = onAction,
        color = Color.Transparent,
        shape = RoundedCornerShape(8.dp),
        modifier = Modifier.testTag("section_action_$titleBn"),
      ) {
        Text(
          text = actionTextBn,
          style = MaterialTheme.typography.labelLarge,
          color = MaterialTheme.colorScheme.primary,
          modifier = Modifier.padding(horizontal = 10.dp, vertical = 10.dp),
        )
      }
    }
  }
}

@Composable
fun TelemetryMetricCard(
  labelBn: String,
  value: String,
  accent: Color,
  modifier: Modifier = Modifier,
) {
  Surface(
    modifier = modifier,
    color = MaterialTheme.colorScheme.surfaceContainerHigh,
    shape = RoundedCornerShape(14.dp),
    border = BorderStroke(1.dp, accent.copy(alpha = 0.35f)),
  ) {
    Column(modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp)) {
      Text(
        text = labelBn,
        style = MaterialTheme.typography.bodySmall,
        color = MaterialTheme.colorScheme.onSurfaceVariant,
        maxLines = 1,
      )
      Spacer(modifier = Modifier.size(2.dp))
      Text(
        text = value,
        fontFamily = JetBrainsMono,
        fontWeight = FontWeight.Bold,
        fontSize = 16.sp,
        color = accent,
        maxLines = 1,
      )
    }
  }
}

@Composable
fun FormulaCard(
  titleBn: String,
  formula: String,
  explainBn: String,
  modifier: Modifier = Modifier,
) {
  Surface(
    modifier = modifier.fillMaxWidth(),
    color = VioletLogic.copy(alpha = 0.1f),
    shape = RoundedCornerShape(16.dp),
    border = BorderStroke(1.dp, VioletLogic.copy(alpha = 0.4f)),
  ) {
    Column(modifier = Modifier.padding(14.dp)) {
      Row(verticalAlignment = Alignment.CenterVertically) {
        Icon(
          imageVector = Icons.Rounded.Functions,
          contentDescription = null,
          tint = VioletLogic,
          modifier = Modifier.size(20.dp),
        )
        Spacer(modifier = Modifier.width(8.dp))
        Text(
          text = titleBn,
          style = MaterialTheme.typography.titleSmall,
          color = VioletLogic,
        )
      }
      Spacer(modifier = Modifier.size(8.dp))
      Box(
        modifier =
          Modifier.fillMaxWidth()
            .background(MaterialTheme.colorScheme.surfaceContainerLowest, RoundedCornerShape(10.dp))
            .horizontalScroll(rememberScrollState())
            .padding(horizontal = 14.dp, vertical = 10.dp)
      ) {
        Text(
          text = formula,
          fontFamily = JetBrainsMono,
          fontWeight = FontWeight.Bold,
          fontSize = 14.sp,
          color = MaterialTheme.colorScheme.onBackground,
        )
      }
      Spacer(modifier = Modifier.size(8.dp))
      Text(
        text = explainBn,
        style = MaterialTheme.typography.bodySmall,
        color = MaterialTheme.colorScheme.onSurfaceVariant,
      )
    }
  }
}

@Composable
fun CodeBlockCard(
  titleBn: String,
  language: String,
  code: String,
  isBookmarked: Boolean? = null,
  onToggleBookmark: (() -> Unit)? = null,
  modifier: Modifier = Modifier,
) {
  val context = LocalContext.current
  Surface(
    modifier = modifier.fillMaxWidth(),
    color = Color(0xFF0A1018),
    shape = RoundedCornerShape(16.dp),
    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
  ) {
    Column {
      Row(
        modifier =
          Modifier.fillMaxWidth()
            .background(Color(0xFF141F2E))
            .padding(start = 14.dp, end = 6.dp, top = 4.dp, bottom = 4.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween,
      ) {
        Column(modifier = Modifier.weight(1f)) {
          Text(
            text = titleBn,
            style = MaterialTheme.typography.titleSmall,
            color = Color(0xFFEBF2FA),
            maxLines = 1,
          )
          Text(
            text = language,
            fontFamily = JetBrainsMono,
            fontSize = 10.sp,
            color = CyanElectric,
          )
        }
        Row(verticalAlignment = Alignment.CenterVertically) {
          if (isBookmarked != null && onToggleBookmark != null) {
            IconButton(
              onClick = onToggleBookmark,
              modifier = Modifier.testTag("bookmark_code_button"),
            ) {
              Icon(
                imageVector =
                  if (isBookmarked) Icons.Rounded.Bookmark else Icons.Outlined.BookmarkBorder,
                contentDescription = if (isBookmarked) "বুকমার্ক সরান" else "বুকমার্ক করুন",
                tint = if (isBookmarked) AmberCopper else Color(0xFF9EB1C7),
                modifier = Modifier.size(20.dp),
              )
            }
          }
          IconButton(
            onClick = {
              val clipboard = context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
              clipboard.setPrimaryClip(ClipData.newPlainText(titleBn, code))
              Toast.makeText(context, "কোড কপি করা হয়েছে", Toast.LENGTH_SHORT).show()
            },
            modifier = Modifier.testTag("copy_code_button"),
          ) {
            Icon(
              imageVector = Icons.Outlined.ContentCopy,
              contentDescription = "কোড কপি করুন",
              tint = CyanElectric,
              modifier = Modifier.size(20.dp),
            )
          }
        }
      }
      Box(
        modifier = Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(14.dp)
      ) {
        Text(
          text = code,
          fontFamily = JetBrainsMono,
          fontSize = 12.5.sp,
          lineHeight = 19.sp,
          color = Color(0xFFD5E6F7),
        )
      }
    }
  }
}
