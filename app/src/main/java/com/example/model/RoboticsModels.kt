package com.example.model

enum class DifficultyLevel(val labelBn: String, val rank: Int) {
  BEGINNER("বেসিক", 1),
  INTERMEDIATE("মাঝারি", 2),
  ADVANCED("অ্যাডভান্সড", 3),
  PRO("প্রো", 4),
}

enum class RoboticsTrack(
  val id: String,
  val titleBn: String,
  val subtitleBn: String,
  val level: DifficultyLevel,
  val badgeBn: String,
) {
  ELECTRONICS(
    id = "electronics",
    titleBn = "ইলেকট্রনিক্স ও বেসিক",
    subtitleBn = "ভোল্টেজ, কারেন্ট, ওহম'স ল, LED ও ব্রেডবোর্ড",
    level = DifficultyLevel.BEGINNER,
    badgeBn = "স্তর ১",
  ),
  SENSORS(
    id = "sensors",
    titleBn = "সেন্সর ও অ্যাকচুয়েটর",
    subtitleBn = "আল্ট্রাসনিক, IR, সার্ভো মোটর ও L298N ড্রাইভার",
    level = DifficultyLevel.INTERMEDIATE,
    badgeBn = "স্তর ২",
  ),
  CODING(
    id = "coding",
    titleBn = "কোডিং ও কন্ট্রোলার",
    subtitleBn = "Arduino C++, ESP32, I2C ও PID কন্ট্রোল",
    level = DifficultyLevel.ADVANCED,
    badgeBn = "স্তর ৩",
  ),
  ADVANCED_ROBOTICS(
    id = "advanced",
    titleBn = "অ্যাডভান্সড ও প্রো রোবোটিক্স",
    subtitleBn = "কাইনেম্যাটিক্স, SLAM, ROS 2 ও কম্পিউটার ভিশন",
    level = DifficultyLevel.PRO,
    badgeBn = "স্তর ৪",
  ),
  HARDWARE_POWER(
    id = "hardware",
    titleBn = "পাওয়ার, মেকানিক্স ও PCB",
    subtitleBn = "LiPo ব্যাটারি, টর্ক/গিয়ার, 3D CAD, সোল্ডারিং ও KiCad",
    level = DifficultyLevel.ADVANCED,
    badgeBn = "স্তর ৫",
  ),
  OPEN_SOURCE_PRO(
    id = "opensource",
    titleBn = "ওপেন-সোর্স ও রিয়্যাল বিল্ড",
    subtitleBn = "PlatformIO, Gazebo, Nav2, MoveIt 2 ও ডিবাগিং",
    level = DifficultyLevel.PRO,
    badgeBn = "স্তর ৬",
  ),
}

enum class SimulatorType(
  val id: String,
  val titleBn: String,
  val shortBn: String,
  val subtitleBn: String,
  val tagBn: String,
) {
  WORKBENCH(
    id = "workbench",
    titleBn = "মডুলার রোবট ওয়ার্কবেঞ্চ",
    shortBn = "ওয়ার্কবেঞ্চ",
    subtitleBn = "যেকোনো কম্পোনেন্ট যোগ করে তার যুক্ত করুন ও লাইভ চালান",
    tagBn = "সব যুক্ত করুন",
  ),
  CIRCUIT(
    id = "circuit",
    titleBn = "সার্কিট ও ওহম'স ল ল্যাব",
    shortBn = "সার্কিট",
    subtitleBn = "ভোল্টেজ, রেজিস্টর ও LED কারেন্ট সিমুলেশন",
    tagBn = "ইলেকট্রনিক্স",
  ),
  ARENA(
    id = "arena",
    titleBn = "স্বয়ংক্রিয় রোবট এরিনা",
    shortBn = "রোবট এরিনা",
    subtitleBn = "অবস্ট্যাকল অ্যাভয়ডার ও লাইন ফলোয়ার সিমুলেশন",
    tagBn = "সেন্সর",
  ),
  ROBOT_ARM(
    id = "arm",
    titleBn = "২-DOF রোবোটিক আর্ম",
    shortBn = "রোবট আর্ম",
    subtitleBn = "Forward ও Inverse কাইনেম্যাটিক্স + Servo PWM",
    tagBn = "কাইনেম্যাটিক্স",
  ),
  PID(
    id = "pid",
    titleBn = "PID কন্ট্রোল ওসিলোস্কোপ",
    shortBn = "PID ল্যাব",
    subtitleBn = "Kp, Ki, Kd টিউনিং ও রিয়েল-টাইম রেসপন্স গ্রাফ",
    tagBn = "কন্ট্রোল",
  ),
  LOGIC_GATE(
    id = "logic",
    titleBn = "ডিজিটাল লজিক গেট",
    shortBn = "লজিক গেট",
    subtitleBn = "AND, OR, NOT, NAND, NOR, XOR ট্রুথ টেবিল",
    tagBn = "ডিজিটাল",
  ),
}

data class LessonSection(
  val headingBn: String,
  val bodyBn: String,
  val bulletPointsBn: List<String> = emptyList(),
)

data class Lesson(
  val id: String,
  val track: RoboticsTrack,
  val orderIndex: Int,
  val titleBn: String,
  val englishTerm: String,
  val durationMinutes: Int,
  val xpReward: Int,
  val summaryBn: String,
  val sections: List<LessonSection>,
  val formulaTitle: String? = null,
  val formula: String? = null,
  val formulaExplainBn: String? = null,
  val codeTitle: String? = null,
  val codeLanguage: String = "Arduino C++",
  val codeSnippet: String? = null,
  val linkedSimulator: SimulatorType? = null,
  val keyTipBn: String,
)

data class ComponentInfo(
  val id: String,
  val name: String,
  val nameBn: String,
  val categoryBn: String,
  val voltage: String,
  val interfaceType: String,
  val descriptionBn: String,
  val pinouts: List<Pair<String, String>>,
  val wiringTipBn: String,
  val sampleCode: String,
)

data class CodeSnippetItem(
  val id: String,
  val titleBn: String,
  val language: String,
  val level: DifficultyLevel,
  val descriptionBn: String,
  val code: String,
)

data class ProjectBlueprint(
  val id: String,
  val titleBn: String,
  val level: DifficultyLevel,
  val estimatedTimeBn: String,
  val estimatedCostBn: String,
  val summaryBn: String,
  val components: List<String>,
  val wiringRows: List<Pair<String, String>>,
  val buildSteps: List<String>,
  val codeSnippet: String,
  val linkedSimulator: SimulatorType? = null,
)

data class QuizQuestion(
  val id: String,
  val track: RoboticsTrack,
  val questionBn: String,
  val optionsBn: List<String>,
  val correctIndex: Int,
  val explanationBn: String,
)

data class UserStats(
  val totalXp: Int = 0,
  val completedLessonIds: Set<String> = emptySet(),
  val checkedProjectSteps: Set<String> = emptySet(),
  val bookmarkedSnippetIds: Set<String> = emptySet(),
  val quizHighScores: Map<String, Int> = emptyMap(),
  val isDarkTheme: Boolean = true,
) {
  val rankTitleBn: String
    get() =
      when {
        totalXp >= 600 -> "রোবোটিক্স মাস্টার"
        totalXp >= 350 -> "রোবোটিক্স ইঞ্জিনিয়ার"
        totalXp >= 150 -> "মেকার ও বিল্ডার"
        else -> "শিক্ষানবিশ"
      }

  val nextRankXp: Int
    get() =
      when {
        totalXp >= 600 -> 1000
        totalXp >= 350 -> 600
        totalXp >= 150 -> 350
        else -> 150
      }
}

data class OpenSourceResource(
  val id: String,
  val name: String,
  val categoryBn: String,
  val license: String,
  val level: DifficultyLevel,
  val descriptionBn: String,
  val whenToUseBn: String,
  val url: String,
)
