package com.example.data.local

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase

@Database(
  entities =
    [
      CompletedLessonEntity::class,
      ProjectStepCheckEntity::class,
      BookmarkedSnippetEntity::class,
      QuizScoreEntity::class,
      AppPreferenceEntity::class,
    ],
  version = 1,
  exportSchema = false,
)
abstract class RoboticsDatabase : RoomDatabase() {
  abstract fun roboticsDao(): RoboticsDao

  companion object {
    @Volatile private var INSTANCE: RoboticsDatabase? = null

    fun getInstance(context: Context): RoboticsDatabase {
      return INSTANCE
        ?: synchronized(this) {
          val instance =
            Room.databaseBuilder(
                context.applicationContext,
                RoboticsDatabase::class.java,
                "robotics_lab_db",
              )
              .fallbackToDestructiveMigration(dropAllTables = true)
              .build()
          INSTANCE = instance
          instance
        }
    }
  }
}
