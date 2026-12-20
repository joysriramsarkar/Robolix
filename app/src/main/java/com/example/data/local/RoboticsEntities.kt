package com.example.data.local

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "completed_lessons")
data class CompletedLessonEntity(
  @PrimaryKey val lessonId: String,
  val xpEarned: Int,
  val completedAtMillis: Long = System.currentTimeMillis(),
)

@Entity(tableName = "project_step_checks")
data class ProjectStepCheckEntity(
  @PrimaryKey val stepKey: String, // format: projectId_stepIndex
  val isChecked: Boolean,
)

@Entity(tableName = "bookmarked_snippets")
data class BookmarkedSnippetEntity(
  @PrimaryKey val snippetId: String,
  val savedAtMillis: Long = System.currentTimeMillis(),
)

@Entity(tableName = "quiz_scores")
data class QuizScoreEntity(
  @PrimaryKey val trackId: String,
  val bestScore: Int,
  val totalQuestions: Int,
  val updatedAtMillis: Long = System.currentTimeMillis(),
)

@Entity(tableName = "app_preferences")
data class AppPreferenceEntity(
  @PrimaryKey val key: String,
  val value: String,
)
