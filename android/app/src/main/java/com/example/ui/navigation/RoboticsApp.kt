package com.example.ui.navigation

import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Build
import androidx.compose.material.icons.outlined.Home
import androidx.compose.material.icons.outlined.MenuBook
import androidx.compose.material.icons.outlined.RocketLaunch
import androidx.compose.material.icons.outlined.Science
import androidx.compose.material.icons.rounded.Build
import androidx.compose.material.icons.rounded.Home
import androidx.compose.material.icons.rounded.MenuBook
import androidx.compose.material.icons.rounded.RocketLaunch
import androidx.compose.material.icons.rounded.Science
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationRail
import androidx.compose.material3.NavigationRailItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.NavDestination.Companion.hierarchy
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import com.example.ui.screens.HomeScreen
import com.example.ui.screens.LearnScreen
import com.example.ui.screens.LessonDetailScreen
import com.example.ui.screens.ProjectDetailScreen
import com.example.ui.screens.ProjectsScreen
import com.example.ui.screens.QuizScreen
import com.example.ui.screens.SimLabScreen
import com.example.ui.screens.ToolkitScreen
import com.example.ui.theme.RoboticsLabTheme
import com.example.ui.viewmodel.RoboticsViewModel

private const val ROUTE_HOME = "home"
private const val ROUTE_LEARN = "learn"
private const val ROUTE_SIM = "sim"
private const val ROUTE_TOOLKIT = "toolkit"
private const val ROUTE_PROJECTS = "projects"
private const val ROUTE_LESSON_DETAIL = "lesson/{lessonId}"
private const val ROUTE_PROJECT_DETAIL = "project/{projectId}"
private const val ROUTE_QUIZ = "quiz"

private data class NavTab(
  val route: String,
  val labelBn: String,
  val selectedIcon: ImageVector,
  val unselectedIcon: ImageVector,
)

private val mainTabs =
  listOf(
    NavTab(ROUTE_HOME, "হোম", Icons.Rounded.Home, Icons.Outlined.Home),
    NavTab(ROUTE_LEARN, "কোর্স", Icons.Rounded.MenuBook, Icons.Outlined.MenuBook),
    NavTab(ROUTE_SIM, "সিমুলেটর", Icons.Rounded.Science, Icons.Outlined.Science),
    NavTab(ROUTE_TOOLKIT, "টুলকিট", Icons.Rounded.Build, Icons.Outlined.Build),
    NavTab(ROUTE_PROJECTS, "প্রোজেক্ট", Icons.Rounded.RocketLaunch, Icons.Outlined.RocketLaunch),
  )

@Composable
fun RoboticsApp(viewModel: RoboticsViewModel = viewModel()) {
  val stats by viewModel.userStats.collectAsStateWithLifecycle()
  val selectedSim by viewModel.selectedSimulator.collectAsStateWithLifecycle()
  val selectedTrack by viewModel.selectedTrackFilter.collectAsStateWithLifecycle()

  RoboticsLabTheme(darkTheme = stats.isDarkTheme) {
    val navController = rememberNavController()
    val backStackEntry by navController.currentBackStackEntryAsState()
    val currentDest = backStackEntry?.destination
    val showMainChrome = currentDest?.route in mainTabs.map { it.route }

    fun navigateToTab(route: String) {
      navController.navigate(route) {
        popUpTo(navController.graph.findStartDestination().id) { saveState = true }
        launchSingleTop = true
        restoreState = true
      }
    }

    BoxWithConstraints(modifier = Modifier.fillMaxSize()) {
      val useRail = maxWidth >= 600.dp

      Scaffold(
        containerColor = MaterialTheme.colorScheme.background,
        contentWindowInsets = WindowInsets.safeDrawing,
        bottomBar = {
          if (showMainChrome && !useRail) {
            NavigationBar(containerColor = MaterialTheme.colorScheme.surface) {
              mainTabs.forEach { tab ->
                val selected = currentDest?.hierarchy?.any { it.route == tab.route } == true
                NavigationBarItem(
                  selected = selected,
                  onClick = { navigateToTab(tab.route) },
                  icon = {
                    Icon(
                      imageVector = if (selected) tab.selectedIcon else tab.unselectedIcon,
                      contentDescription = tab.labelBn,
                    )
                  },
                  label = { Text(tab.labelBn, maxLines = 1) },
                  modifier = Modifier.testTag("nav_${tab.route}"),
                )
              }
            }
          }
        },
      ) { innerPadding ->
        Row(modifier = Modifier.fillMaxSize().padding(innerPadding)) {
          if (showMainChrome && useRail) {
            NavigationRail(
              containerColor = MaterialTheme.colorScheme.surface,
              modifier = Modifier.fillMaxHeight(),
            ) {
              mainTabs.forEach { tab ->
                val selected = currentDest?.hierarchy?.any { it.route == tab.route } == true
                NavigationRailItem(
                  selected = selected,
                  onClick = { navigateToTab(tab.route) },
                  icon = {
                    Icon(
                      imageVector = if (selected) tab.selectedIcon else tab.unselectedIcon,
                      contentDescription = tab.labelBn,
                    )
                  },
                  label = { Text(tab.labelBn, maxLines = 1) },
                  modifier = Modifier.testTag("rail_${tab.route}"),
                )
              }
            }
          }

          NavHost(
            navController = navController,
            startDestination = ROUTE_HOME,
            modifier = Modifier.weight(1f).fillMaxHeight(),
          ) {
            composable(ROUTE_HOME) {
              HomeScreen(
                stats = stats,
                lessons = viewModel.lessons,
                onOpenTrack = { track ->
                  viewModel.selectTrackFilter(track)
                  navigateToTab(ROUTE_LEARN)
                },
                onOpenSimulator = { sim ->
                  viewModel.selectSimulator(sim)
                  navigateToTab(ROUTE_SIM)
                },
                onOpenQuiz = { navController.navigate(ROUTE_QUIZ) },
                onToggleTheme = { viewModel.toggleTheme() },
              )
            }

            composable(ROUTE_LEARN) {
              LearnScreen(
                lessons = viewModel.lessons,
                completedIds = stats.completedLessonIds,
                selectedTrack = selectedTrack,
                onSelectTrack = { viewModel.selectTrackFilter(it) },
                onOpenLesson = { id -> navController.navigate("lesson/$id") },
              )
            }

            composable(
              route = ROUTE_LESSON_DETAIL,
              arguments = listOf(navArgument("lessonId") { type = NavType.StringType }),
            ) { entry ->
              val id = entry.arguments?.getString("lessonId").orEmpty()
              val lesson = viewModel.getLessonById(id)
              if (lesson != null) {
                LessonDetailScreen(
                  lesson = lesson,
                  isCompleted = stats.completedLessonIds.contains(lesson.id),
                  onBack = { navController.popBackStack() },
                  onToggleComplete = { viewModel.toggleLessonCompletion(lesson) },
                  onLaunchSimulator = { sim ->
                    viewModel.selectSimulator(sim)
                    navigateToTab(ROUTE_SIM)
                  },
                )
              }
            }

            composable(ROUTE_SIM) {
              SimLabScreen(
                selectedSimulator = selectedSim,
                onSelectSimulator = { viewModel.selectSimulator(it) },
              )
            }

            composable(ROUTE_TOOLKIT) {
              ToolkitScreen(
                components = viewModel.components,
                snippets = viewModel.snippets,
                openSources = viewModel.openSources,
                bookmarkedIds = stats.bookmarkedSnippetIds,
                onToggleBookmark = { viewModel.toggleSnippetBookmark(it) },
              )
            }

            composable(ROUTE_PROJECTS) {
              ProjectsScreen(
                projects = viewModel.projects,
                checkedSteps = stats.checkedProjectSteps,
                quizBestTotal = stats.quizHighScores.values.sum(),
                onOpenProject = { id -> navController.navigate("project/$id") },
                onOpenQuiz = { navController.navigate(ROUTE_QUIZ) },
              )
            }

            composable(
              route = ROUTE_PROJECT_DETAIL,
              arguments = listOf(navArgument("projectId") { type = NavType.StringType }),
            ) { entry ->
              val id = entry.arguments?.getString("projectId").orEmpty()
              val project = viewModel.getProjectById(id)
              if (project != null) {
                ProjectDetailScreen(
                  project = project,
                  checkedSteps = stats.checkedProjectSteps,
                  onBack = { navController.popBackStack() },
                  onToggleStep = { idx -> viewModel.toggleProjectStep(project.id, idx) },
                  onLaunchSimulator = { sim ->
                    viewModel.selectSimulator(sim)
                    navigateToTab(ROUTE_SIM)
                  },
                )
              }
            }

            composable(ROUTE_QUIZ) {
              QuizScreen(
                questions = viewModel.allQuizQuestions,
                highScores = stats.quizHighScores,
                onFinishTrack = { track, score, total ->
                  viewModel.recordQuizScore(track, score, total)
                },
                onBack = { navController.popBackStack() },
              )
            }
          }
        }
      }
    }
  }
}
