# রোবোটিক্স ল্যাব (Android)

রোবোপথ মনোরেপোর Android অ্যাপ — Kotlin + Jetpack Compose দিয়ে বানানো বাংলা রোবটিক্স লার্নিং ল্যাব। মূল ওয়েব অ্যাপ রিপোর রুটে; এই ফোল্ডারটি একটি স্বতন্ত্র Gradle প্রজেক্ট।

## কী আছে

- **৬টি ট্র্যাক, ২৮টি পাঠ** — ইলেকট্রনিক্স, সেন্সর, কোডিং, অ্যাডভান্সড রোবোটিক্স, হার্ডওয়্যার/পাওয়ার, ওপেন-সোর্স।
- **৬টি সিমুলেটর** — ওয়ার্কবেঞ্চ, সার্কিট, রোবট এরিনা, রোবট আর্ম, PID ওসিলোস্কোপ, লজিক গেট।
- **প্রজেক্ট, কুইজ, টুলকিট ও কোড স্নিপেট**।
- **অগ্রগতি Room ডেটাবেসে** সংরক্ষিত।

## প্রয়োজন

- JDK 17+ (JDK 21 দিয়ে যাচাই করা)
- Android SDK — `compileSdk = 37`, `minSdk = 24`
- `ANDROID_HOME` (বা `android/local.properties`-এ `sdk.dir`) সেট থাকা

## বিল্ড ও চালানো

```bash
cd android
./gradlew assembleDebug        # APK: app/build/outputs/apk/debug/app-debug.apk
./gradlew installDebug         # সংযুক্ত ডিভাইস/এমুলেটরে ইনস্টল
```

Android Studio দিয়ে খুলতে চাইলে `android/` ফোল্ডারটি আলাদা প্রজেক্ট হিসেবে খোলো।

### ডিবগ কীস্টোর

`app/build.gradle.kts`-এ ডিবগ সাইনিং `debug.keystore` (রিপোতে রাখা হয়নি) ব্যবহার করে। ফাইলটি না থাকলে `android/`-এর ভেতরে একবার বানিয়ে নাও:

```bash
keytool -genkeypair -v -keystore debug.keystore \
  -storepass android -keypass android \
  -alias androiddebugkey -keyalg RSA -keysize 2048 -validity 10000 \
  -dname "CN=Android Debug,O=Android,C=US"
```

রিলিজ সাইনিং `KEYSTORE_PATH`, `STORE_PASSWORD`, `KEY_PASSWORD` এনভায়রনমেন্ট ভেরিয়েবল থেকে পড়া হয়।

### `.env`

`cp .env.example .env` করে দরকারি কী বসাও। Secrets Gradle Plugin `.env`/`.env.example` দুটোই পড়ে।

## টেস্ট

```bash
cd android
./gradlew testDebugUnitTest
```

- `app/src/test/java/com/example/ExampleUnitTest.kt` — সাধারণ JVM ইউনিট টেস্ট।
- `app/src/test/java/com/example/ExampleRobolectricTest.kt` — Robolectric দিয়ে রিসোর্স/কনটেক্সট টেস্ট।

## কাঠামো

```text
android/
  settings.gradle.kts
  build.gradle.kts
  gradle/libs.versions.toml
  app/
    build.gradle.kts
    src/main/
      AndroidManifest.xml
      java/com/example/
        MainActivity.kt
        data/content/       পাঠ, প্রজেক্ট, কুইজ, টুলকিট, ওপেন-সোর্স ডেটা
        data/local/         Room ডেটাবেস, DAO, এনটিটি
        data/RoboticsRepository.kt
        model/              Lesson, ProjectBlueprint, SimulatorType ইত্যাদি
        ui/navigation/      RoboticsApp ও ট্যাব
        ui/screens/         Home, Learn, LessonDetail, SimLab, Toolkit, Projects, Quiz
        ui/simulators/      ছয়টি সিমুলেটর + WorkbenchEngine
        ui/theme/           Color, Type, Theme
        ui/viewmodel/       RoboticsViewModel
      res/                  বাংলা স্ট্রিং, ফন্ট, আইকন ও ছবি
    src/test/               JVM + Robolectric টেস্ট
    src/androidTest/        ইনস্ট্রুমেন্টেড টেস্ট
```

## প্রযুক্তি

- Kotlin 2.4.21, Jetpack Compose (BOM 2026.06.01), Material 3
- Navigation Compose, Room 2.7, KSP
- Android Gradle Plugin 9.1.1, Gradle 9.3.1
- `applicationId`: `com.aistudio.roboticslab.bnrxqz`, `namespace`: `com.example`
