package com.example.data.content

import com.example.model.Lesson
import com.example.model.LessonSection
import com.example.model.RoboticsTrack
import com.example.model.SimulatorType

val extendedLessons: List<Lesson> =
  listOf(
    // Track 5: Power, Mechanics & PCB (4 deep practical lessons)
    Lesson(
      id = "h1",
      track = RoboticsTrack.HARDWARE_POWER,
      orderIndex = 1,
      titleBn = "ব্যাটারি নির্বাচন: LiPo, 18650 ও BMS",
      englishTerm = "Battery Chemistry, C-Rating & Safety",
      durationMinutes = 11,
      xpReward = 65,
      summaryBn = "আসল রোবট তৈরিতে সবচেয়ে বড় ভুল হয় পাওয়ার সাপ্লাইতে। নিরাপদ ব্যাটারি, C-Rating ও BMS চার্জিং শিখুন।",
      sections =
        listOf(
          LessonSection(
            headingBn = "কোন রোবটে কোন ব্যাটারি সেরা?",
            bodyBn = "সাধারণ ৯V বক্স ব্যাটারি মোটর চালাতে পারে না — এতে কারেন্ট খুব কম। আসল রোবটের জন্য রিচার্জেবল লিথিয়াম ব্যাটারি অপরিহার্য।",
            bulletPointsBn =
              listOf(
                "18650 Li-ion (3.7V/সেল): ২টা সিরিজে (2S = 7.4V, ফুল চার্জে 8.4V) রোভারের জন্য সেরা ও নিরাপদ",
                "LiPo (Lithium Polymer): খুব হালকা ও উচ্চ কারেন্ট (C-Rating) — ড্রোন ও রেসিং বটের জন্য",
                "NiMH (AA রিচার্জেবল): স্কুল প্রজেক্টের জন্য সবচেয়ে নিরাপদ",
              ),
          ),
          LessonSection(
            headingBn = "C-Rating ও BMS সুরক্ষা",
            bodyBn = "C-Rating বলে দেয় ব্যাটারি সর্বোচ্চ কত কারেন্ট নিরাপদে দিতে পারবে। আর BMS (Battery Management System) ওভারচার্জ, শর্ট-সার্কিট ও অতিরিক্ত ডিসচার্জ থেকে সেল বাঁচায়।",
          ),
        ),
      formulaTitle = "সর্বোচ্চ নিরাপদ ডিসচার্জ কারেন্ট",
      formula = "I_max (A) = Capacity (Ah) × C-Rating",
      formulaExplainBn = "উদাহরণ: 2200mAh (2.2Ah) 20C LiPo ব্যাটারি সর্বোচ্চ 44A কারেন্ট দিতে পারে।",
      keyTipBn = "কখনোই লিথিয়াম সেল ৩.০V-এর নিচে নামাবেন না এবং 2S/3S ব্যাটারিতে অবশ্যই ব্যালেন্স চার্জার বা BMS ব্যবহার করুন।",
    ),
    Lesson(
      id = "h2",
      track = RoboticsTrack.HARDWARE_POWER,
      orderIndex = 2,
      titleBn = "ভোল্টেজ রেগুলেটর: Buck (LM2596) বনাম Linear",
      englishTerm = "DC-DC Buck/Boost Converters & Power Rails",
      durationMinutes = 10,
      xpReward = 60,
      summaryBn = "১২V ব্যাটারি থেকে Arduino, ESP32 ও সার্ভো মোটরের জন্য ঠান্ডা ও নিরাপদ ৫V/৩.৩V বানানো।",
      sections =
        listOf(
          LessonSection(
            headingBn = "লিনিয়ার (7805) বনাম সুইচিং (Buck Converter)",
            bodyBn = "7805 অতিরিক্ত ভোল্টেজ তাপে রূপান্তর করে নষ্ট করে। ১২V থেকে ৫V-এ ১A নিলে ৭ ওয়াট তাপ তৈরি হয়! কিন্তু LM2596 বা MP1584 Buck Converter ৮৫–৯২% দক্ষতায় শক্তি বাঁচায়।",
            bulletPointsBn =
              listOf(
                "Buck (Step-Down): বেশি ভোল্টেজ → কম ভোল্টেজ (যেমন 12V → 5V)",
                "Boost (Step-Up): কম ভোল্টেজ → বেশি ভোল্টেজ (যেমন 3.7V → 5V)",
                "মোটরের পাওয়ার ও কন্ট্রোলারের পাওয়ার আলাদা রেইলে রাখুন (Noise কমাতে)",
              ),
          ),
          LessonSection(
            headingBn = "ব্রাউনআউট (Brownout Reset) প্রতিরোধ",
            bodyBn = "মোটর চালু হওয়ার সাথে সাথে ESP32 বা Arduino হঠাৎ রিস্টার্ট নিলে বুঝতে হবে পাওয়ার সাপ্লাইতে ভোল্টেজ ড্রপ হচ্ছে। VCC-GND এর মাঝে 470µF–1000µF ক্যাপাসিটর লাগালে তাৎক্ষণিক সমাধান মেলে।",
          ),
        ),
      formulaTitle = "রেগুলেটর পাওয়ার লস (Linear)",
      formula = "P_heat = (V_in - V_out) × I_load",
      formulaExplainBn = "Buck কনভার্টারে তাপ প্রায় ৫–৮ গুণ কম হয়, তাই ব্যাটারি অনেক বেশি সময় চলে।",
      keyTipBn = "সার্ভো বা ESP32 যুক্ত করার আগে মাল্টিমিটার দিয়ে Buck কনভার্টারের আউটপুট ভোল্টেজ ঠিক ৫.০V সেট করে নিন!",
    ),
    Lesson(
      id = "h3",
      track = RoboticsTrack.HARDWARE_POWER,
      orderIndex = 3,
      titleBn = "গিয়ার রেশিও, টর্ক ও 3D CAD ডিজাইন",
      englishTerm = "Torque, RPM, Center of Mass & FreeCAD",
      durationMinutes = 12,
      xpReward = 70,
      summaryBn = "রোবট যেন ভারী লোড টেনে তুলতে পারে ও মোড়ে উল্টে না পড়ে — আসল মেকানিক্যাল ডিজাইন ফর্মুলা।",
      sections =
        listOf(
          LessonSection(
            headingBn = "টর্ক (শক্তি) বনাম স্পিড (RPM)",
            bodyBn = "চাকা বড় করলে রোবট দ্রুত চলে কিন্তু ধাক্কা দেওয়ার শক্তি (টর্ক) কমে যায়। গিয়ারবক্স ব্যবহার করে বেশি RPM কে শক্তিশালী টর্কে রূপান্তর করা হয়।",
            bulletPointsBn =
              listOf(
                "রোবটের ওজন বেশি হলে উচ্চ টর্ক ও ছোট চাকা বেছে নিন",
                "মোটরের ভর সবসময় ফ্লোরের কাছাকাছি রাখুন (Low Center of Gravity)",
                "3D প্রিন্টিংয়ের জন্য FreeCAD বা OpenSCAD (সম্পূর্ণ ওপেন-সোর্স) শিখুন",
              ),
          ),
        ),
      formulaTitle = "প্রয়োজনীয় মোটর টর্ক",
      formula = "τ = F × r   |   Power = τ × ω\nGear Ratio = Driven Teeth / Driver Teeth",
      formulaExplainBn = "F = বল (Newton), r = চাকা বা আর্মের ব্যাসার্ধ (m), ω = কৌণিক বেগ (rad/s)।",
      keyTipBn = "টুলকিট ট্যাবের নতুন 'মোটর টর্ক ও গিয়ার ক্যালকুলেটর' দিয়ে নিজের রোবটের সঠিক চাকা ও গিয়ার হিসাব করুন!",
    ),
    Lesson(
      id = "h4",
      track = RoboticsTrack.HARDWARE_POWER,
      orderIndex = 4,
      titleBn = "KiCad PCB ডিজাইন ও সোল্ডারিং",
      englishTerm = "Schematic, PCB Layout & Safe Soldering",
      durationMinutes = 12,
      xpReward = 75,
      summaryBn = "ব্রেডবোর্ডের তারজঞ্জাল থেকে বেরিয়ে নিজের পেশাদার কাস্টম সার্কিট বোর্ড (PCB) তৈরি করুন।",
      sections =
        listOf(
          LessonSection(
            headingBn = "ব্রেডবোর্ড থেকে PCB যাওয়ার ধাপ",
            bodyBn = "আসল রোবটে জাম্পার তার ঝাঁকুনিতে খুলে যায়। ফ্রি ও ওপেন-সোর্স KiCad ব্যবহার করে পেশাদার ২-লেয়ার PCB বানানো যায়।",
            bulletPointsBn =
              listOf(
                "১. Schematic আঁকুন ও Electrical Rules Check (ERC) চালান",
                "২. Footprint বসিয়ে PCB Layout ও Copper Track টানুন",
                "৩. পাওয়ার ট্রেস মোটা রাখুন (1A এর জন্য কমপক্ষে 0.5–1.0 mm)",
                "৪. গ্রাউন্ড প্লেন (GND Copper Pour) দিলে ইলেকট্রিক্যাল নয়েজ কমে",
              ),
          ),
          LessonSection(
            headingBn = "ভালো সোল্ডারিংয়ের নিয়ম",
            bodyBn = "আয়রনের তাপমাত্রা ৩২০–৩৫০°C রাখুন। প্রথমে প্যাড ও পিন গরম করুন, তারপর সোল্ডার তার ছোঁয়ান। চকচকে আগ্নেয়গিরির মতো জোড়া মানে নিখুঁত কানেকশন; ধূসর বলের মতো হলে সেটা Cold Joint।",
          ),
        ),
      keyTipBn = "প্রতিটি IC বা সেন্সরের VCC/GND পিনের একদম পাশে 100nF সিরামিক ডিকাপলিং ক্যাপাসিটর বসান।",
    ),

    // Track 6: Open-Source Robotics & Real-World Build (4 lessons)
    Lesson(
      id = "o1",
      track = RoboticsTrack.OPEN_SOURCE_PRO,
      orderIndex = 1,
      titleBn = "PlatformIO ও Git/GitHub ওয়ার্কফ্লো",
      englishTerm = "Pro Embedded Dev Environment",
      durationMinutes = 10,
      xpReward = 65,
      summaryBn = "Arduino IDE-এর সীমাবদ্ধতা পেরিয়ে পেশাদার VS Code + PlatformIO এবং ভার্সন কন্ট্রোল ব্যবহার।",
      sections =
        listOf(
          LessonSection(
            headingBn = "কেন PlatformIO ব্যবহার করবেন?",
            bodyBn = "বড় রোবট প্রোজেক্টে ২০+ লাইব্রেরি, ESP32, STM32 ও Arduino একই সাথে ম্যানেজ করতে PlatformIO (ওপেন-সোর্স) অতুলনীয়।",
            bulletPointsBn =
              listOf(
                "অটোমেটিক লাইব্রেরি ভার্সন লকিং (platformio.ini)",
                "সুপার ফাস্ট কম্পাইল, ডিবাগার ও সিরিয়াল মনিটর ফিল্টার",
                "Git দিয়ে প্রতিটি কার্যকর কোডের ব্যাকআপ রাখুন — নতুন কোড ভাঙলে ফেরত যান",
              ),
          ),
        ),
      codeTitle = "platformio.ini উদাহরণ (ESP32 রোবট)",
      codeLanguage = "INI",
      codeSnippet =
        """
        [env:esp32dev]
        platform = espressif32
        board = esp32dev
        framework = arduino
        monitor_speed = 115200
        lib_deps =
          madhephaestus/ESP32Servo
          electroniccats/MPU6050
          adafruit/Adafruit SSD1306
        """.trimIndent(),
      keyTipBn = "কোড আপলোডের আগে প্রতিবার ছোট-ছোট মডিউল (শুধু মোটর, শুধু সেন্সর) আলাদাভাবে টেস্ট করুন।",
    ),
    Lesson(
      id = "o2",
      track = RoboticsTrack.OPEN_SOURCE_PRO,
      orderIndex = 2,
      titleBn = "Gazebo ও Webots: ভার্চুয়াল ডিজিটাল টুইন",
      englishTerm = "3D Physics Robotics Simulation",
      durationMinutes = 12,
      xpReward = 75,
      summaryBn = "এক টাকাও খরচ না করে ৩D ফিজিক্স, LiDAR, ক্যামেরা ও রোবট আর্ম সিমুলেট করুন।",
      sections =
        listOf(
          LessonSection(
            headingBn = "Sim-to-Real ওয়ার্কফ্লো",
            bodyBn = "বিশ্বমানের রোবোটিক্স ল্যাবগুলোতে আগে URDF/SDF ফরমেটে রোবটের ৩D মডেল বানিয়ে Gazebo বা Webots-এ হাজারবার পরীক্ষা করা হয়।",
            bulletPointsBn =
              listOf(
                "URDF (Unified Robot Description Format): রোবটের লিঙ্ক ও জয়েন্ট সংজ্ঞা",
                "Webots: হালকা, সহজ ও Python/C++ সাপোর্টসহ ওপেন-সোর্স",
                "Gazebo: ROS 2-এর সাথে গভীরভাবে যুক্ত ইন্ডাস্ট্রি স্ট্যান্ডার্ড",
              ),
          ),
        ),
      keyTipBn = "সিমুলেশনে সেন্সর নয়েজ যোগ করতে ভুলবেন না, তাহলে বাস্তব মেঝেতে কোড ভাঙবে না!",
    ),
    Lesson(
      id = "o3",
      track = RoboticsTrack.OPEN_SOURCE_PRO,
      orderIndex = 3,
      titleBn = "ROS 2 Nav2 ও MoveIt 2 ফ্রেমওয়ার্ক",
      englishTerm = "Open-Source Navigation & Manipulation",
      durationMinutes = 13,
      xpReward = 85,
      summaryBn = "নিজের চাকাযুক্ত রোবটে অটোনোমাস নেভিগেশন (Nav2) ও রোবট আর্মে মোশন প্ল্যানিং (MoveIt 2) চালানো।",
      sections =
        listOf(
          LessonSection(
            headingBn = "আবার চাকা আবিষ্কার করবেন না!",
            bodyBn = "বিশ্বের সেরা ওপেন-সোর্স কমিউনিটি ইতিমধ্যেই বিশ্বমানের রোবট সফটওয়্যার তৈরি করে রেখেছে:",
            bulletPointsBn =
              listOf(
                "Nav2: SLAM Toolbox + Costmap + A*/Smac প্ল্যানার দিয়ে অটোনোমাস রোভার",
                "MoveIt 2: ৬-DOF রোবট আর্মের collision-free Inverse Kinematics ও পিক-অ্যান্ড-প্লেস",
                "micro-ROS: সরাসরি ESP32/STM32-কে ROS 2 নেটওয়ার্কে যুক্ত করুন!",
              ),
          ),
        ),
      keyTipBn = "হোম বা টুলকিটের 'ওপেন সোর্স' ট্যাবে সবগুলো অফিসিয়াল প্রোজেক্টের লিংক ও গাইড দেওয়া আছে।",
    ),
    Lesson(
      id = "o4",
      track = RoboticsTrack.OPEN_SOURCE_PRO,
      orderIndex = 4,
      titleBn = "মাস্টার ডিবাগিং চেকলিস্ট (০ → আসল রোবট)",
      englishTerm = "Systematic Hardware & Firmware Debugging",
      durationMinutes = 10,
      xpReward = 80,
      summaryBn = "যখন রোবট কাজ করে না তখন আতঙ্কিত না হয়ে পেশাদার ইঞ্জিনিয়ারদের মতো সমস্যা খুঁজে বের করার কৌশল।",
      sections =
        listOf(
          LessonSection(
            headingBn = "ধাপে ধাপে সমস্যা খোঁজার ৫টি নিয়ম",
            bodyBn = "৯০% রোবট সমস্যার কারণ খুব সাধারণ — শর্ট-সার্কিট, গ্রাউন্ড মিসিং, অথবা ভুল পিন নাম্বার।",
            bulletPointsBn =
              listOf(
                "১. পাওয়ার চেক: মাল্টিমিটার দিয়ে VCC ও GND তে সঠিক ভোল্টেজ (5V/3.3V) আছে কিনা মাপুন",
                "২. কমন গ্রাউন্ড: ব্যাটারি, ড্রাইভার ও মাইক্রোকন্ট্রোলারের GND একসাথে যুক্ত কিনা নিশ্চিত করুন",
                "৩. সিরিয়াল টেলিমেট্রি: মোটর চালানোর আগে Serial.println() দিয়ে সেন্সর মান প্রিন্ট করুন",
                "৪. আইসোলেশন: একসাথে সব যুক্ত না করে একটি একটি অংশ আলাদা টেস্ট করুন",
                "৫. ওয়ার্কবেঞ্চ সিমুলেশন: বাস্তব তার লাগানোর আগে আমাদের ওয়ার্কবেঞ্চে লজিক যাচাই করুন!",
              ),
          ),
        ),
      linkedSimulator = SimulatorType.WORKBENCH,
      keyTipBn = "সবসময় একটি ডিজিটাল মাল্টিমিটার, ফ্লাক্স, তাপ-সহনশীল হিট-শ্রিঙ্ক ও ইলেকট্রিক্যাল টেপ হাতের কাছে রাখুন।",
    ),

    // 4 Bonus Core Bridge Lessons (Sensors / Coding / Pro)
    Lesson(
      id = "e5",
      track = RoboticsTrack.ELECTRONICS,
      orderIndex = 5,
      titleBn = "পুল-আপ, পুল-ডাউন ও বাটন ডিবউন্সিং",
      englishTerm = "Floating Pins, INPUT_PULLUP & Debounce",
      durationMinutes = 8,
      xpReward = 45,
      summaryBn = "পুশ বাটন চাপ না দিলেও কেন হঠাৎ রিডিং 0/1 নাচানাচি করে ও তার নিখুঁত সমাধান।",
      sections =
        listOf(
          LessonSection(
            headingBn = "Floating Pin সমস্যা",
            bodyBn = "বাটন খোলা থাকলে ডিজিটাল পিন বাতাসের ইলেকট্রিক্যাল নয়েজ ধরে এলোমেলো HIGH/LOW দেয়। Arduino-এর বিল্ট-ইন INPUT_PULLUP রেজিস্টর ব্যবহার করে বাটনকে GND-তে লাগালে এই সমস্যা পুরো দূর হয়।",
          ),
        ),
      codeTitle = "ডিবউন্সসহ ক্লিন বাটন কোড",
      codeSnippet =
        """
        const int BTN = 2;
        void setup() { pinMode(BTN, INPUT_PULLUP); }

        bool isPressed() {
          if (digitalRead(BTN) == LOW) {
            delay(25); // ডিবউন্স
            return digitalRead(BTN) == LOW;
          }
          return false;
        }
        """.trimIndent(),
      linkedSimulator = SimulatorType.WORKBENCH,
      keyTipBn = "INPUT_PULLUP ব্যবহার করলে বাটন চাপলে মান হয় LOW, আর ছেড়ে দিলে HIGH।",
    ),
    Lesson(
      id = "s5",
      track = RoboticsTrack.SENSORS,
      orderIndex = 5,
      titleBn = "স্টেপার মোটর (NEMA 17) ও এনকোডার",
      englishTerm = "Precision Stepping & Odometry Feedback",
      durationMinutes = 11,
      xpReward = 60,
      summaryBn = "৩D প্রিন্টার, CNC এবং নিখুঁত দূরত্ব মাপা রোভারের জন্য স্টেপার ও হুইল এনকোডার।",
      sections =
        listOf(
          LessonSection(
            headingBn = "স্টেপার বনাম সার্ভো বনাম DC মোটর",
            bodyBn = "NEMA 17 স্টেপার মোটর প্রতি পূর্ণ ঘূর্ণনে ২০০ ধাপ (১.৮°/ধাপ) নেয়। মাইক্রোস্টেপিং করলে (A4988/TMC2209) এটি অতি সূক্ষ্মভাবে নড়ে। আর হুইল এনকোডার চাকা কতবার ঘুরল তা গুনে রোবটের অবস্থান (Odometry) বের করে।",
          ),
        ),
      formulaTitle = "এনকোডার থেকে দূরত্ব",
      formula = "Distance = (Ticks / PulsesPerRev) × π × WheelDiameter",
      formulaExplainBn = "এই সূত্রটি SLAM ও অটোনোমাস রোভারের মূল ভিত্তি।",
      keyTipBn = "পাওয়ার চালু থাকা অবস্থায় কখনোই স্টেপার মোটরের তার ড্রাইভার থেকে খুলবেন না — ড্রাইভার চিপ পুড়ে যেতে পারে!",
    ),
    Lesson(
      id = "c5",
      track = RoboticsTrack.CODING,
      orderIndex = 5,
      titleBn = "ইন্টারাপ্ট ও ফ্রি-আরটিওএস (FreeRTOS)",
      englishTerm = "Hardware Interrupts & Dual-Core Tasks",
      durationMinutes = 11,
      xpReward = 65,
      summaryBn = "একটি এনকোডার পালসও যেন মিস না হয়! ESP32-এর দুই কোর ব্যবহার করে রিয়েল-টাইম রোবট সফটওয়্যার।",
      sections =
        listOf(
          LessonSection(
            headingBn = "Hardware Interrupt (ISR)",
            bodyBn = "সাধারণ loop() চেক করার চেয়ে attachInterrupt() ব্যবহার করলে পিনে সিগন্যাল আসার সাথে সাথে প্রসেসর কাজ ফেলে পালস গুনে নেয়।",
          ),
        ),
      codeTitle = "এনকোডার ইন্টারাপ্ট (ESP32/Arduino)",
      codeSnippet =
        """
        volatile long ticks = 0;
        void IRAM_ATTR onEncoderPulse() { ticks++; }

        void setup() {
          attachInterrupt(digitalPinToInterrupt(2), onEncoderPulse, RISING);
        }
        """.trimIndent(),
      keyTipBn = "ইন্টারাপ্ট ফাংশনের (ISR) ভেতরে কখনোই delay() বা বড় Serial.print() লিখবেন না এবং শেয়ার্ড ভ্যারিয়েবলে volatile ব্যবহার করুন।",
    ),
    Lesson(
      id = "a5",
      track = RoboticsTrack.ADVANCED_ROBOTICS,
      orderIndex = 5,
      titleBn = "সেন্সর ফিউশন ও কালম্যান ফিল্টার",
      englishTerm = "Complementary & Extended Kalman Filter",
      durationMinutes = 13,
      xpReward = 85,
      summaryBn = "জাইরো, অ্যাক্সিলারোমিটার ও এনকোডারের ডেটা মিশিয়ে কীভাবে রিয়েল-টাইম নিখুঁত কোণ ও অবস্থান পাওয়া যায়।",
      sections =
        listOf(
          LessonSection(
            headingBn = "একটি সেন্সর কখনোই নিখুঁত নয়!",
            bodyBn = "অ্যাক্সিলারোমিটারে ঝাঁকুনি/নয়েজ থাকে, আর জাইরোস্কোপ সময়ের সাথে ড্রিফট করে। দুটোকে মিলিয়ে দিলে (Sensor Fusion) দুজনের দুর্বলতা দূর হয়ে চমৎকার স্থিতিশীল কোণ পাওয়া যায়।",
          ),
        ),
      formulaTitle = "কমপ্লিমেন্টারি ফিল্টার",
      formula = "angle = 0.98 × (angle + gyro·dt) + 0.02 × accelAngle",
      formulaExplainBn = "খুব কম CPU খরচে ড্রোন ও সেলফ-ব্যালেন্সিং রোবটে দারুণ কাজ করে।",
      linkedSimulator = SimulatorType.PID,
      keyTipBn = "কমপ্লিমেন্টারি ফিল্টার বুঝে গেলে এরপর Extended Kalman Filter (EKF) শেখা অনেক সহজ হয়ে যায়।",
    ),
  )
