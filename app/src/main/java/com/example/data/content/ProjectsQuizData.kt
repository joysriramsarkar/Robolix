package com.example.data.content

import com.example.model.DifficultyLevel
import com.example.model.ProjectBlueprint
import com.example.model.QuizQuestion
import com.example.model.RoboticsTrack
import com.example.model.SimulatorType

val projectBlueprints: List<ProjectBlueprint> =
  listOf(
    ProjectBlueprint(
      id = "p_traffic",
      titleBn = "স্মার্ট LED ট্রাফিক লাইট",
      level = DifficultyLevel.BEGINNER,
      estimatedTimeBn = "৩০ মিনিট",
      estimatedCostBn = "৳২৫০–৪০০",
      summaryBn = "ব্রেডবোর্ড, ৩টি LED ও রেজিস্টর দিয়ে প্রথম স্বয়ংক্রিয় ট্রাফিক সিগন্যাল প্রজেক্ট।",
      components = listOf("Arduino Uno", "ব্রেডবোর্ড", "লাল, হলুদ ও সবুজ LED", "৩টি ২২০Ω রেজিস্টর", "জাম্পার ওয়্যার"),
      wiringRows = listOf("লাল LED +" to "D11 (২২০Ω সিরিজ)", "হলুদ LED +" to "D10 (২২০Ω সিরিজ)", "সবুজ LED +" to "D9 (২২০Ω সিরিজ)", "সব ক্যাথোড (-)" to "GND"),
      buildSteps =
        listOf(
          "ব্রেডবোর্ডে তিনটি LED পাশাপাশি বসান।",
          "প্রতিটি LED-এর লম্বা পা (+) এর সাথে ২২০Ω রেজিস্টর যুক্ত করুন।",
          "রেজিস্টরের অন্য প্রান্ত যথাক্রমে D11, D10 ও D9 পিনে দিন।",
          "সবগুলো খাটো পা (-) ব্রেডবোর্ডের নীল রেইলে নিয়ে Arduino GND-তে লাগান।",
          "কোড আপলোড করে সিগন্যাল সাইকেল পর্যবেক্ষণ করুন।",
        ),
      codeSnippet =
        """
        const int RED=11, YEL=10, GRN=9;
        void setup() {
          pinMode(RED, OUTPUT); pinMode(YEL, OUTPUT); pinMode(GRN, OUTPUT);
        }
        void loop() {
          digitalWrite(GRN, HIGH); delay(4000); digitalWrite(GRN, LOW);
          digitalWrite(YEL, HIGH); delay(1500); digitalWrite(YEL, LOW);
          digitalWrite(RED, HIGH); delay(4000); digitalWrite(RED, LOW);
        }
        """.trimIndent(),
      linkedSimulator = SimulatorType.CIRCUIT,
    ),
    ProjectBlueprint(
      id = "p_dustbin",
      titleBn = "আল্ট্রাসনিক স্মার্ট ডাস্টবিন",
      level = DifficultyLevel.BEGINNER,
      estimatedTimeBn = "১ ঘণ্টা",
      estimatedCostBn = "৳৭০০–৯৫০",
      summaryBn = "হাত সামনে আনলেই স্বয়ংক্রিয়ভাবে ঢাকনা খুলে যাবে ও ৩ সেকেন্ড পর বন্ধ হবে।",
      components = listOf("Arduino Uno/Nano", "HC-SR04 সেন্সর", "SG90 সার্ভো মোটর", "৯V/৫V পাওয়ার", "জাম্পার ওয়্যার"),
      wiringRows = listOf("HC-SR04 Trig / Echo" to "D9 / D10", "SG90 Signal" to "D6", "VCC" to "5V", "GND" to "GND"),
      buildSteps =
        listOf(
          "ডাস্টবিনের ঢাকনার পাশে SG90 সার্ভো হর্ন লাগান।",
          "সামনে HC-SR04 সেন্সর স্থাপন করুন।",
          "টেবিল অনুযায়ী তারগুলো সংযুক্ত করুন।",
          "কোড আপলোড করে ২০ সেমির মধ্যে হাত এনে পরীক্ষা করুন।",
        ),
      codeSnippet =
        """
        #include <Servo.h>
        Servo lid;
        void setup() {
          lid.attach(6); pinMode(9, OUTPUT); pinMode(10, INPUT);
          lid.write(0);
        }
        void loop() {
          digitalWrite(9, LOW); delayMicroseconds(2);
          digitalWrite(9, HIGH); delayMicroseconds(10);
          digitalWrite(9, LOW);
          float cm = pulseIn(10, HIGH, 25000) * 0.0343 / 2;
          if (cm > 2 && cm < 20) {
            lid.write(95); delay(3000);
          } else {
            lid.write(0);
          }
          delay(120);
        }
        """.trimIndent(),
      linkedSimulator = SimulatorType.ROBOT_ARM,
    ),
    ProjectBlueprint(
      id = "p_obstacle_car",
      titleBn = "অবস্ট্যাকল অ্যাভয়ডিং রোবট গাড়ি",
      level = DifficultyLevel.INTERMEDIATE,
      estimatedTimeBn = "২–৩ ঘণ্টা",
      estimatedCostBn = "৳১,৫০০–২,২০০",
      summaryBn = "সামনে বাধা দেখলেই সার্ভো দিয়ে ডানে-বামে দেখে নিজে নিজে নিরাপদ দিকে ঘুরে চলবে।",
      components = listOf("Arduino Uno", "L298N ড্রাইভার", "২টি BO মোটর ও চাকা", "HC-SR04 ও SG90", "২×18650 ব্যাটারি প্যাক (7.4V)"),
      wiringRows = listOf("L298N IN1–IN4" to "D4, D5, D7, D8", "ENA / ENB" to "D3 / D11 (PWM)", "HC-SR04 Trig / Echo" to "A0 / A1", "Servo Signal" to "D9"),
      buildSteps =
        listOf(
          "চেসিসে দুটি BO মোটর, চাকা ও ক্যাস্টার হুইল যুক্ত করুন।",
          "L298N ড্রাইভারে ব্যাটারি ও মোটরের তার লাগান।",
          "সামনে সার্ভো মোটরের ওপর আল্ট্রাসনিক সেন্সর বসান।",
          "সব GND একসাথে কমন গ্রাউন্ড করুন।",
          "কোড আপলোড করে খোলা মেঝেতে পরীক্ষা করুন।",
        ),
      codeSnippet =
        """
        void avoidObstacle() {
          stopCar();
          int leftDist = lookAngle(150);
          int rightDist = lookAngle(30);
          lookAngle(90);
          if (leftDist > rightDist) turnLeft(170);
          else turnRight(170);
          delay(380);
        }
        """.trimIndent(),
      linkedSimulator = SimulatorType.ARENA,
    ),
    ProjectBlueprint(
      id = "p_line_follower",
      titleBn = "হাই-স্পিড লাইন ফলোয়ার রোবট",
      level = DifficultyLevel.INTERMEDIATE,
      estimatedTimeBn = "৩ ঘণ্টা",
      estimatedCostBn = "৳১,৮০০–২,৫০০",
      summaryBn = "কালো ট্র্যাক অনুসরণ করে দ্রুত মোড় ঘোরার জন্য ৩ বা ৫-সেন্সর IR লাইন ফলোয়ার।",
      components = listOf("Arduino Nano/Uno", "৩টি IR সেন্সর মডিউল", "TB6612/L298N", "২টি N20/BO মোটর", "7.4V LiPo ব্যাটারি"),
      wiringRows = listOf("IR বাম / মাঝ / ডান" to "D2 / D3 / D4", "L298N IN1–IN4" to "D5–D8", "ENA / ENB" to "D9 / D10"),
      buildSteps =
        listOf(
          "চেসিসের একদম সামনে মাটি থেকে ১ সেমি ওপরে IR সেন্সরগুলো বসান।",
          "সাদা ও কালো টেপে পটেনশিওমিটার ঘুরিয়ে LED ট্রিগার ঠিক করুন।",
          "সেন্টার সেন্সর কালো হলে সোজা, বাম/ডান হলে সেদিকে টার্ন করান।",
          "পরে আরও মসৃণ করতে PID ফর্মুলা যোগ করুন।",
        ),
      codeSnippet =
        """
        int L = digitalRead(2), C = digitalRead(3), R = digitalRead(4);
        if (C == HIGH && L == LOW && R == LOW) drive(160, 160);
        else if (L == HIGH) drive(70, 175);
        else if (R == HIGH) drive(175, 70);
        else drive(90, -90);
        """.trimIndent(),
      linkedSimulator = SimulatorType.ARENA,
    ),
    ProjectBlueprint(
      id = "p_radar_arm",
      titleBn = "২-DOF সার্ভো রোবোটিক আর্ম",
      level = DifficultyLevel.ADVANCED,
      estimatedTimeBn = "৪–৫ ঘণ্টা",
      estimatedCostBn = "৳২,২০০–৩,২০০",
      summaryBn = "Inverse Kinematics ব্যবহার করে নির্দিষ্ট (X, Y) কোঅর্ডিনেটে বস্তু ধরার মিনি রোবোটিক হাত।",
      components = listOf("Arduino Uno / ESP32", "৩টি MG996R/SG90 সার্ভো", "৫V ৩A অ্যাডাপ্টার", "অ্যাক্রিলিক বা 3D প্রিন্টেড আর্ম"),
      wiringRows = listOf("Shoulder Servo" to "D5", "Elbow Servo" to "D6", "Gripper Servo" to "D9", "External 5V GND" to "Arduino GND"),
      buildSteps =
        listOf(
          "প্রথমে সব সার্ভোকে ৯০° পজিশনে এনে তারপর হর্ন যুক্ত করুন।",
          "বেস, শোল্ডার ও এলবো লিঙ্কগুলো L1 ও L2 মেপে সংযুক্ত করুন।",
          "আলাদা ৫V ৩A সাপ্লাই দিয়ে পাওয়ার দিন।",
          "Inverse Kinematics ফাংশনে (x, y) পাঠিয়ে পরীক্ষা করুন।",
        ),
      codeSnippet =
        """
        void moveToXY(float x, float y) {
          float t1, t2;
          if (solveIK(x, y, 10.0, 9.0, t1, t2)) {
            shoulder.write((int)t1);
            elbow.write((int)(90 + t2));
          }
        }
        """.trimIndent(),
      linkedSimulator = SimulatorType.ROBOT_ARM,
    ),
    ProjectBlueprint(
      id = "p_self_balance",
      titleBn = "PID সেলফ-ব্যালেন্সিং রোবট",
      level = DifficultyLevel.PRO,
      estimatedTimeBn = "৬+ ঘণ্টা",
      estimatedCostBn = "৳৩,৫০০–৫,০০০",
      summaryBn = "দুই চাকার ওপর দাঁড়িয়ে MPU6050 ও PID অ্যালগরিদম ব্যবহার করে নিজে নিজে ভারসাম্য রক্ষা করা।",
      components = listOf("ESP32 / Arduino Nano", "MPU6050 IMU", "TB6612FNG বা L298N", "২টি এনকোডার মোটর", "7.4V/11.1V LiPo"),
      wiringRows = listOf("MPU6050 SDA / SCL" to "A4 / A5 (বা ESP32 21/22)", "Motor Driver" to "PWM পিন"),
      buildSteps =
        listOf(
          "ব্যাটারি ওপরের দিকে বসান (ভারসাম্যের সময় বাড়াতে)।",
          "MPU6050 থেকে কমপ্লিমেন্টারি ফিল্টারে পিচ কোণ বের করুন।",
          "প্রথমে শুধু Kp টিউন করে রোবটকে দাঁড়ানোর চেষ্টা করান।",
          "কাঁপুনি কমাতে Kd ও স্থির রাখতে Ki ধীরে ধীরে বাড়ান।",
        ),
      codeSnippet =
        """
        float angle = 0.98 * (angle + gyroRate * dt) + 0.02 * accelAngle;
        float output = computePID(0.0, angle, dt);
        drive((int)output, (int)output);
        """.trimIndent(),
      linkedSimulator = SimulatorType.PID,
    ),
  )

val quizQuestions: List<QuizQuestion> =
  listOf(
    // Track 1: Electronics
    QuizQuestion(
      id = "q_e1",
      track = RoboticsTrack.ELECTRONICS,
      questionBn = "5V সাপ্লাই ও 2V লাল LED-এর সাথে 15mA কারেন্টের জন্য কোন রেজিস্টরটি সবচেয়ে উপযুক্ত?",
      optionsBn = listOf("10 Ω", "220 Ω", "10 kΩ", "1 MΩ"),
      correctIndex = 1,
      explanationBn = "R = (5 - 2) / 0.015 = 200Ω। নিকটতম স্ট্যান্ডার্ড রেজিস্টর হলো 220Ω।",
    ),
    QuizQuestion(
      id = "q_e2",
      track = RoboticsTrack.ELECTRONICS,
      questionBn = "ওহম'স ল অনুযায়ী যদি ভোল্টেজ 12V এবং রেজিস্ট্যান্স 4Ω হয়, তবে কারেন্ট কত?",
      optionsBn = listOf("2 A", "3 A", "48 A", "0.33 A"),
      correctIndex = 1,
      explanationBn = "I = V / R = 12 / 4 = 3 Ampere।",
    ),
    QuizQuestion(
      id = "q_e3",
      track = RoboticsTrack.ELECTRONICS,
      questionBn = "Arduino Uno ডিজিটাল পিনে সর্বোচ্চ কত কারেন্ট নিরাপদ?",
      optionsBn = listOf("20 mA", "500 mA", "2 A", "5 A"),
      correctIndex = 0,
      explanationBn = "প্রতিটি Arduino Uno GPIO পিনের নিরাপদ কারেন্ট সীমা ~20mA (অ্যাবসলিউট ম্যাক্স 40mA)।",
    ),
    QuizQuestion(
      id = "q_e4",
      track = RoboticsTrack.ELECTRONICS,
      questionBn = "AND লজিক গেটের আউটপুট কখন HIGH (1) হয়?",
      optionsBn = listOf("যেকোনো একটি ইনপুট 1 হলে", "সব ইনপুট 0 হলে", "উভয় ইনপুট 1 হলে", "ইনপুট আলাদা হলে"),
      correctIndex = 2,
      explanationBn = "AND গেটে শুধু A=1 এবং B=1 হলেই আউটপুট 1 হয়।",
    ),
    // Track 2: Sensors
    QuizQuestion(
      id = "q_s1",
      track = RoboticsTrack.SENSORS,
      questionBn = "HC-SR04 সূত্রে প্রাপ্ত সময়কে ২ দিয়ে ভাগ করা হয় কেন?",
      optionsBn = listOf("সেন্সর ২ ভোল্টে চলে", "শব্দ যাওয়া ও আসার দ্বিগুণ পথ অতিক্রম করে", "২টি পিন আছে বলে", "তাপমাত্রা ঠিক করতে"),
      correctIndex = 1,
      explanationBn = "আল্ট্রাসনিক শব্দ বস্তুতে গিয়ে আবার ফিরে আসে, তাই একমুখী দূরত্ব পেতে ২ দিয়ে ভাগ করতে হয়।",
    ),
    QuizQuestion(
      id = "q_s2",
      track = RoboticsTrack.SENSORS,
      questionBn = "একটি স্ট্যান্ডার্ড সার্ভো মোটরকে 90° (মাঝের) কোণে নিতে সাধারণত কত প্রস্থের পালস পাঠানো হয়?",
      optionsBn = listOf("100 µs", "500 µs", "1500 µs", "5000 µs"),
      correctIndex = 2,
      explanationBn = "50Hz সার্ভো সিগন্যালে ~1500 µs (1.5 ms) পালস সাধারণত 90° নির্দেশ করে।",
    ),
    QuizQuestion(
      id = "q_s3",
      track = RoboticsTrack.SENSORS,
      questionBn = "কালো পৃষ্ঠে IR সেন্সরের আলো কী হয়?",
      optionsBn = listOf("সম্পূর্ণ প্রতিফলিত হয়", "শোষিত হয়ে কম প্রতিফলিত হয়", "রঙ বদলে নীল হয়", "দ্বিগুণ তীব্র হয়"),
      correctIndex = 1,
      explanationBn = "কালো রঙ ইনফ্রারেড আলো শোষণ করে, তাই ফটোডায়োড কম আলো পায়।",
    ),
    QuizQuestion(
      id = "q_s4",
      track = RoboticsTrack.SENSORS,
      questionBn = "DC মোটরকে সামনে ও পেছনে ঘোরানোর জন্য কোন সার্কিট ব্যবহৃত হয়?",
      optionsBn = listOf("ভোল্টেজ ডিভাইডার", "H-Bridge", "পুল-আপ রেজিস্টর", "ক্রিস্টাল অসিলেটর"),
      correctIndex = 1,
      explanationBn = "H-Bridge মোটরের কারেন্ট প্রবাহের দিক উল্টে দিয়ে Forward/Reverse নিয়ন্ত্রণ করে।",
    ),
    // Track 3: Coding & Control
    QuizQuestion(
      id = "q_c1",
      track = RoboticsTrack.CODING,
      questionBn = "একই সাথে সেন্সর রিড ও মোটর কন্ট্রোল করতে delay()-এর বদলে কোনটি ব্যবহার করা উচিত?",
      optionsBn = listOf("millis()", "while(true)", "reset()", "analogRead()"),
      correctIndex = 0,
      explanationBn = "millis() দিয়ে নন-ব্লকিং টাইমার তৈরি করলে প্রসেসর অন্য কাজ থামিয়ে রাখে না।",
    ),
    QuizQuestion(
      id = "q_c2",
      track = RoboticsTrack.CODING,
      questionBn = "I2C প্রোটোকলে মোট কয়টি ডেটা/ক্লক তার লাগে?",
      optionsBn = listOf("১টি", "২টি (SDA ও SCL)", "৪টি", "৮টি"),
      correctIndex = 1,
      explanationBn = "I2C মাত্র ২টি লাইনে (SDA এবং SCL) ১২৭টি পর্যন্ত ডিভাইস যুক্ত করতে পারে।",
    ),
    QuizQuestion(
      id = "q_c3",
      track = RoboticsTrack.CODING,
      questionBn = "PID কন্ট্রোলারে অতিরিক্ত কাঁপুনি/ওভারশুট কমাতে সাধারণত কোন মান বাড়ানো হয়?",
      optionsBn = listOf("Kp", "Kd (Derivative)", "ভোল্টেজ", "লুপ ডিলে"),
      correctIndex = 1,
      explanationBn = "Kd (Derivative) টার্ম ত্রুটির পরিবর্তনের গতি দেখে ব্রেকের মতো ওভারশুট ও অসিলেশন কমায়।",
    ),
    QuizQuestion(
      id = "q_c4",
      track = RoboticsTrack.CODING,
      questionBn = "ESP32 GPIO পিনের স্ট্যান্ডার্ড লজিক ভোল্টেজ কত?",
      optionsBn = listOf("1.8V", "3.3V", "5V", "12V"),
      correctIndex = 1,
      explanationBn = "ESP32 একটি 3.3V লজিক চিপ; সরাসরি 5V দিলে পিন ক্ষতিগ্রস্ত হতে পারে।",
    ),
    // Track 4: Advanced
    QuizQuestion(
      id = "q_a1",
      track = RoboticsTrack.ADVANCED_ROBOTICS,
      questionBn = "লক্ষ্যবস্তুর (X, Y) কোঅর্ডিনেট থেকে রোবট আর্মের জয়েন্ট কোণ বের করার প্রক্রিয়াকে কী বলে?",
      optionsBn = listOf("Forward Kinematics", "Inverse Kinematics", "PWM", "Telemetry"),
      correctIndex = 1,
      explanationBn = "Inverse Kinematics (IK) টার্গেট অবস্থান থেকে প্রয়োজনীয় জয়েন্ট কোণ গণনা করে।",
    ),
    QuizQuestion(
      id = "q_a2",
      track = RoboticsTrack.ADVANCED_ROBOTICS,
      questionBn = "SLAM এর পূর্ণরূপ কী?",
      optionsBn =
        listOf(
          "Servo Linear Actuator Module",
          "Simultaneous Localization and Mapping",
          "Signal Logic Analog Mode",
          "Smart Lidar Auto Motor",
        ),
      correctIndex = 1,
      explanationBn = "SLAM দিয়ে রোবট একই সাথে নিজের অবস্থান নির্ণয় এবং মানচিত্র তৈরি করে।",
    ),
    QuizQuestion(
      id = "q_a3",
      track = RoboticsTrack.ADVANCED_ROBOTICS,
      questionBn = "ROS 2-তে সেন্সর ডেটা স্ট্রিম (যেমন /scan) আদান-প্রদান হয় কিসের মাধ্যমে?",
      optionsBn = listOf("Topic (Publish/Subscribe)", "BIOS", "HTML", "PinMode"),
      correctIndex = 0,
      explanationBn = "ROS 2-তে চলমান ডেটা স্ট্রিম Topic দিয়ে Publish ও Subscribe করা হয়।",
    ),
    QuizQuestion(
      id = "q_a4",
      track = RoboticsTrack.ADVANCED_ROBOTICS,
      questionBn = "A* পাথ-প্ল্যানিং অ্যালগরিদমের মোট খরচ ফাংশন কোনটি?",
      optionsBn = listOf("f = g - h", "f = g × h", "f = g + h", "f = h / g"),
      correctIndex = 2,
      explanationBn = "A* অ্যালগরিদম f(n) = g(n) + h(n) সর্বনিম্ন মান বিশিষ্ট পথ অনুসরণ করে।",
    ),
    // Track 5: Hardware, Power & PCB
    QuizQuestion(
      id = "q_h1",
      track = RoboticsTrack.HARDWARE_POWER,
      questionBn = "১২V ব্যাটারি থেকে ৫V/২A নিরাপদ পাওয়ার বানাতে তাপ কম তৈরি হয় কোনটিতে?",
      optionsBn = listOf("7805 Linear Regulator", "LM2596 Buck Converter", "সাধারণ ডায়োড", "সরাসরি তার"),
      correctIndex = 1,
      explanationBn = "LM2596 সুইচিং Buck কনভার্টার ৮৫–৯২% দক্ষতায় ভোল্টেজ কমায়, তাই অতিরিক্ত তাপ নষ্ট হয় না।",
    ),
    QuizQuestion(
      id = "q_h2",
      track = RoboticsTrack.HARDWARE_POWER,
      questionBn = "একটি 2000mAh (2Ah) 20C LiPo ব্যাটারি সর্বোচ্চ কত কারেন্ট দিতে পারবে?",
      optionsBn = listOf("2 A", "10 A", "40 A", "200 A"),
      correctIndex = 2,
      explanationBn = "I_max = Capacity (Ah) × C-Rating = 2 × 20 = 40 Ampere।",
    ),
    QuizQuestion(
      id = "q_h3",
      track = RoboticsTrack.HARDWARE_POWER,
      questionBn = "ব্রেডবোর্ডের পর নিজের কাস্টম কন্ট্রোল বোর্ড (PCB) ডিজাইনের সেরা ওপেন-সোর্স সফটওয়্যার কোনটি?",
      optionsBn = listOf("KiCad", "Notepad", "VLC", "GIMP"),
      correctIndex = 0,
      explanationBn = "KiCad সম্পূর্ণ ফ্রি ও ওপেন-সোর্স পেশাদার স্কেম্যাটিক এবং PCB ডিজাইন টুল।",
    ),
    QuizQuestion(
      id = "q_h4",
      track = RoboticsTrack.HARDWARE_POWER,
      questionBn = "রোবটের চাকা বড় করলে (একই মোটরে) টর্ক ও গতির কী পরিবর্তন হয়?",
      optionsBn = listOf("দুটোই বাড়ে", "গতি বাড়ে কিন্তু টর্ক কমে", "টর্ক বাড়ে কিন্তু গতি কমে", "কোনো পরিবর্তন নেই"),
      correctIndex = 1,
      explanationBn = "বড় ব্যাসার্ধের চাকা প্রতি ঘূর্ণনে বেশি দূরত্ব যায় (বেশি গতি), কিন্তু ধাক্কা দেওয়ার বল (টর্ক) কমে যায়।",
    ),
    // Track 6: Open-Source & Real-World Build
    QuizQuestion(
      id = "q_o1",
      track = RoboticsTrack.OPEN_SOURCE_PRO,
      questionBn = "ROS 2-তে ESP32 বা STM32-এর মতো ছোট বোর্ডকে যুক্ত করতে কোন ওপেন-সোর্স প্রজেক্ট ব্যবহৃত হয়?",
      optionsBn = listOf("micro-ROS", "CSS Grid", "SQLite", "Blender"),
      correctIndex = 0,
      explanationBn = "micro-ROS সরাসরি মাইক্রোকন্ট্রোলারে ROS 2 নোড চালানোর সুযোগ দেয়।",
    ),
    QuizQuestion(
      id = "q_o2",
      track = RoboticsTrack.OPEN_SOURCE_PRO,
      questionBn = "আসল হার্ডওয়্যার বানানোর আগে ৩D ফিজিক্স, LiDAR ও ক্যামেরা সিমুলেশনে কোনটি ব্যবহৃত হয়?",
      optionsBn = listOf("Gazebo / Webots", "Paint", "Excel", "Audacity"),
      correctIndex = 0,
      explanationBn = "Gazebo ও Webots হলো জনপ্রিয় ওপেন-সোর্স ৩D রোবোটিক্স সিমুলেটর।",
    ),
    QuizQuestion(
      id = "q_o3",
      track = RoboticsTrack.OPEN_SOURCE_PRO,
      questionBn = "বাস্তব রোবট হঠাৎ কাজ না করলে সবার আগে কী পরীক্ষা করা উচিত?",
      optionsBn = listOf("মোটরের রঙ", "পাওয়ার ভোল্টেজ ও Common GND", "নতুন ব্যাটারি কেনা", "কোড মুছে ফেলা"),
      correctIndex = 1,
      explanationBn = "৯০% হার্ডওয়্যার সমস্যা হয় পাওয়ার ভোল্টেজ ড্রপ বা গ্রাউন্ড কানেকশন মিস থাকার কারণে।",
    ),
    QuizQuestion(
      id = "q_o4",
      track = RoboticsTrack.OPEN_SOURCE_PRO,
      questionBn = "কোন ওপেন-সোর্স ফ্রেমওয়ার্ক দিয়ে ৬-DOF রোবোটিক আর্মের মোশন প্ল্যানিং ও IK করা হয়?",
      optionsBn = listOf("MoveIt 2", "Bootstrap", "FFmpeg", "WordPress"),
      correctIndex = 0,
      explanationBn = "MoveIt 2 হলো ROS 2-এর জন্য ইন্ডাস্ট্রি-স্ট্যান্ডার্ড ম্যানিপুলেশন ও collision-free IK ফ্রেমওয়ার্ক।",
    ),
  )
