package com.example.ui.theme

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp

private val RoboticsDarkColorScheme =
  darkColorScheme(
    primary = CyanElectric,
    onPrimary = ObsidianBg,
    primaryContainer = CyanContainer,
    onPrimaryContainer = OnCyanContainer,
    secondary = AmberCopper,
    onSecondary = Color(0xFF2B1700),
    secondaryContainer = AmberContainer,
    onSecondaryContainer = OnAmberContainer,
    tertiary = EmeraldSignal,
    onTertiary = Color(0xFF002110),
    tertiaryContainer = EmeraldContainer,
    onTertiaryContainer = OnEmeraldContainer,
    error = CoralAlert,
    onError = Color(0xFF330000),
    errorContainer = CoralContainer,
    onErrorContainer = Color(0xFFFFD6D6),
    background = ObsidianBg,
    onBackground = TextPrimary,
    surface = SlateSurface,
    onSurface = TextPrimary,
    surfaceVariant = SlateSurfaceHigh,
    onSurfaceVariant = TextSecondary,
    surfaceContainerLowest = ObsidianBg,
    surfaceContainerLow = Color(0xFF0F1722),
    surfaceContainer = SlateSurface,
    surfaceContainerHigh = SlateSurfaceHigh,
    surfaceContainerHighest = SlateSurfaceHighest,
    outline = BlueprintBorder,
    outlineVariant = GridLineColor,
  )

private val RoboticsLightColorScheme =
  lightColorScheme(
    primary = CyanDeep,
    onPrimary = Color.White,
    primaryContainer = Color(0xFFCCF2F8),
    onPrimaryContainer = Color(0xFF00252C),
    secondary = AmberDeep,
    onSecondary = Color.White,
    secondaryContainer = Color(0xFFFFE5C2),
    onSecondaryContainer = Color(0xFF331A00),
    tertiary = EmeraldDeep,
    onTertiary = Color.White,
    tertiaryContainer = Color(0xFFCCF5DF),
    onTertiaryContainer = Color(0xFF002914),
    error = Color(0xFFC62828),
    onError = Color.White,
    background = PaperBg,
    onBackground = InkPrimary,
    surface = PaperSurface,
    onSurface = InkPrimary,
    surfaceVariant = PaperSurfaceHigh,
    onSurfaceVariant = InkSecondary,
    surfaceContainer = PaperSurface,
    surfaceContainerHigh = PaperSurfaceHigh,
    surfaceContainerHighest = Color(0xFFDCE5F0),
    outline = PaperBorder,
    outlineVariant = Color(0xFFDDE6F0),
  )

val RoboticsShapes =
  Shapes(
    small = RoundedCornerShape(8.dp),
    medium = RoundedCornerShape(14.dp),
    large = RoundedCornerShape(20.dp),
    extraLarge = RoundedCornerShape(26.dp),
  )

@Composable
fun RoboticsLabTheme(
  darkTheme: Boolean = true,
  content: @Composable () -> Unit,
) {
  val colorScheme = if (darkTheme) RoboticsDarkColorScheme else RoboticsLightColorScheme

  MaterialTheme(
    colorScheme = colorScheme,
    typography = AppTypography,
    shapes = RoboticsShapes,
    content = content,
  )
}
