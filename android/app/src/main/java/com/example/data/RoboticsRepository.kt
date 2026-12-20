package com.example.data

import com.example.data.local.AppPreferenceEntity
import com.example.data.local.BookmarkedSnippetEntity
import com.example.data.local.CompletedLessonEntity
import com.example.data.local.ProjectStepCheckEntity
import com.example.data.local.QuizScoreEntity
import com.example.data.local.RoboticsDao
import com.example.model.UserStats
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.combine

class RoboticsRepository(private val dao: RoboticsDao) {
  companion object {
    private const val PREF_DARK_THEME = "dark_theme"
  }

  val userStatsFlow: Flow<UserStats> =
    combine(
      dao.observeCompletedLessons(),
      dao.observeCheckedProjectSteps(),
      dao.observeBookmarkedSnippets(),
      dao.observeQuizScores(),
      dao.observePreference(PREF_DARK_THEME),
    ) { lessons, steps, bookmarks, quizScores, darkPref ->
      val lessonXp = lessons.sumOf { it.xpEarned }
      val quizXp = quizScores.sumOf { it.bestScore * 20 }
      val stepXp = steps.count { it.isChecked } * 10
      UserStats(
        totalXp = lessonXp + quizXp + stepXp,
        completedLessonIds = lessons.map { it.lessonId }.toSet(),
        checkedProjectSteps = steps.filter { it.isChecked }.map { it.stepKey }.toSet(),
        bookmarkedSnippetIds = bookmarks.map { it.snippetId }.toSet(),
        quizHighScores = quizScores.associate { it.trackId to it.bestScore },
        isDarkTheme = darkPref?.toBooleanStrictOrNull() ?: true,
      )
    }

  suspend fun toggleLessonCompletion(lessonId: String, xpReward: Int, currentlyCompleted: Boolean) {
    if (currentlyCompleted) {
      dao.deleteCompletedLesson(lessonId)
    } else {
      dao.insertCompletedLesson(CompletedLessonEntity(lessonId = lessonId, xpEarned = xpReward))
    }
  }

  suspend fun setProjectStepChecked(projectId: String, stepIndex: Int, checked: Boolean) {
    val key = "${projectId}_$stepIndex"
    dao.setProjectStepCheck(ProjectStepCheckEntity(stepKey = key, isChecked = checked))
  }

  suspend fun toggleSnippetBookmark(snippetId: String, currentlyBookmarked: Boolean) {
    if (currentlyBookmarked) {
      dao.deleteBookmark(snippetId)
    } else {
      dao.insertBookmark(BookmarkedSnippetEntity(snippetId = snippetId))
    }
  }

  suspend fun recordQuizScore(trackId: String, score: Int, total: Int, previousBest: Int) {
    if (score >= previousBest) {
      dao.upsertQuizScore(
        QuizScoreEntity(trackId = trackId, bestScore = score, totalQuestions = total)
      )
    }
  }

  suspend fun setDarkTheme(isDark: Boolean) {
    dao.setPreference(AppPreferenceEntity(key = PREF_DARK_THEME, value = isDark.toString()))
  }
}
