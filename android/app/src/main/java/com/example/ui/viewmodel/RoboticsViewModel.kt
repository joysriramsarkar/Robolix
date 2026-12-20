package com.example.ui.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.example.data.RoboticsRepository
import com.example.data.content.allLessons
import com.example.data.content.codeSnippetsCatalog
import com.example.data.content.componentCatalog
import com.example.data.content.openSourceResources
import com.example.data.content.projectBlueprints
import com.example.data.content.quizQuestions
import com.example.data.local.RoboticsDatabase
import com.example.model.Lesson
import com.example.model.RoboticsTrack
import com.example.model.SimulatorType
import com.example.model.UserStats
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

class RoboticsViewModel(application: Application) : AndroidViewModel(application) {
  private val repository: RoboticsRepository

  init {
    val dao = RoboticsDatabase.getInstance(application).roboticsDao()
    repository = RoboticsRepository(dao)
  }

  val userStats: StateFlow<UserStats> =
    repository.userStatsFlow.stateIn(
      scope = viewModelScope,
      started = SharingStarted.WhileSubscribed(5000),
      initialValue = UserStats(),
    )

  val lessons = allLessons
  val components = componentCatalog
  val snippets = codeSnippetsCatalog
  val projects = projectBlueprints
  val allQuizQuestions = quizQuestions
  val openSources = openSourceResources

  private val _selectedSimulator = MutableStateFlow(SimulatorType.WORKBENCH)
  val selectedSimulator: StateFlow<SimulatorType> = _selectedSimulator.asStateFlow()

  private val _selectedTrackFilter = MutableStateFlow<RoboticsTrack?>(null)
  val selectedTrackFilter: StateFlow<RoboticsTrack?> = _selectedTrackFilter.asStateFlow()

  fun selectSimulator(type: SimulatorType) {
    _selectedSimulator.value = type
  }

  fun selectTrackFilter(track: RoboticsTrack?) {
    _selectedTrackFilter.value = track
  }

  fun getLessonById(id: String): Lesson? = lessons.firstOrNull { it.id == id }

  fun getProjectById(id: String) = projects.firstOrNull { it.id == id }

  fun toggleLessonCompletion(lesson: Lesson) {
    val done = userStats.value.completedLessonIds.contains(lesson.id)
    viewModelScope.launch { repository.toggleLessonCompletion(lesson.id, lesson.xpReward, done) }
  }

  fun toggleProjectStep(projectId: String, stepIndex: Int) {
    val key = "${projectId}_$stepIndex"
    val currentlyChecked = userStats.value.checkedProjectSteps.contains(key)
    viewModelScope.launch { repository.setProjectStepChecked(projectId, stepIndex, !currentlyChecked) }
  }

  fun toggleSnippetBookmark(snippetId: String) {
    val currently = userStats.value.bookmarkedSnippetIds.contains(snippetId)
    viewModelScope.launch { repository.toggleSnippetBookmark(snippetId, currently) }
  }

  fun recordQuizScore(track: RoboticsTrack, score: Int, total: Int) {
    val prev = userStats.value.quizHighScores[track.id] ?: 0
    viewModelScope.launch { repository.recordQuizScore(track.id, score, total, prev) }
  }

  fun toggleTheme() {
    val currentDark = userStats.value.isDarkTheme
    viewModelScope.launch { repository.setDarkTheme(!currentDark) }
  }
}
