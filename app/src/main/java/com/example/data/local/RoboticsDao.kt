package com.example.data.local

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import kotlinx.coroutines.flow.Flow

@Dao
interface RoboticsDao {
  @Query("SELECT * FROM completed_lessons")
  fun observeCompletedLessons(): Flow<List<CompletedLessonEntity>>

  @Insert(onConflict = OnConflictStrategy.REPLACE)
  suspend fun insertCompletedLesson(entity: CompletedLessonEntity)

  @Query("DELETE FROM completed_lessons WHERE lessonId = :lessonId")
  suspend fun deleteCompletedLesson(lessonId: String)

  @Query("SELECT * FROM project_step_checks WHERE isChecked = 1")
  fun observeCheckedProjectSteps(): Flow<List<ProjectStepCheckEntity>>

  @Insert(onConflict = OnConflictStrategy.REPLACE)
  suspend fun setProjectStepCheck(entity: ProjectStepCheckEntity)

  @Query("SELECT * FROM bookmarked_snippets")
  fun observeBookmarkedSnippets(): Flow<List<BookmarkedSnippetEntity>>

  @Insert(onConflict = OnConflictStrategy.REPLACE)
  suspend fun insertBookmark(entity: BookmarkedSnippetEntity)

  @Query("DELETE FROM bookmarked_snippets WHERE snippetId = :snippetId")
  suspend fun deleteBookmark(snippetId: String)

  @Query("SELECT * FROM quiz_scores")
  fun observeQuizScores(): Flow<List<QuizScoreEntity>>

  @Insert(onConflict = OnConflictStrategy.REPLACE)
  suspend fun upsertQuizScore(entity: QuizScoreEntity)

  @Query("SELECT value FROM app_preferences WHERE `key` = :key LIMIT 1")
  fun observePreference(key: String): Flow<String?>

  @Insert(onConflict = OnConflictStrategy.REPLACE)
  suspend fun setPreference(entity: AppPreferenceEntity)
}
