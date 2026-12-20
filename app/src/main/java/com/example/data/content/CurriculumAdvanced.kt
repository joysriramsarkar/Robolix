package com.example.data.content

import com.example.model.Lesson
import com.example.model.LessonSection
import com.example.model.RoboticsTrack
import com.example.model.SimulatorType

val codingAndAdvancedLessons: List<Lesson> =
  listOf(
    Lesson(
      id = "c1",
      track = RoboticsTrack.CODING,
      orderIndex = 1,
      titleBn = "Arduino C++ ও নন-ব্লকিং কোডিং",
      englishTerm = "Non-Blocking State Machines with millis()",
      durationMinutes = 10,
      xpReward = 55,
      summaryBn = "delay() ব্যবহার করলে রোবট অন্ধ হয়ে যায়! millis() দিয়ে একই সাথে একাধিক কাজ করান।",
      sections =
        listOf(
          LessonSection(
            headingBn = "কেন delay() এড়িয়ে চলা উচিত?",
            bodyBn = "delay(1000) দিলে পুরো ১ সেকেন্ড প্রসেসর থেমে থাকে — তখন আল্ট্রাসনিক বা বাটন পড়া যায় না। পেশাদার রোবোটিক্সে millis() টাইমার ব্যবহার করে স্টেট মেশিন লেখা হয়।",
            bulletPointsBn =
              listOf(
                "setup(): একবার চলে (পিন মোড, সিরিয়াল, সেন্সর শুরু)",
                "loop(): প্রতি সেকেন্ডে হাজারবার চলে",
                "millis(): বোর্ড চালু হওয়ার পর থেকে অতিবাহিত মিলিসেকেন্ড",
              ),
          ),
        ),
      codeTitle = "Non-Blocking millis() প্যাটার্ন",
      codeSnippet =
        """
        unsigned long lastRead = 0;
        const unsigned long INTERVAL = 100; // প্রতি ১০০ms

        void loop() {
          unsigned long now = millis();
          if (now - lastRead >= INTERVAL) {
            lastRead = now;
            // সেন্সর পড়ুন — কোনো delay ছাড়াই!
            readSensors();
          }
          updateMotors(); // সবসময় সাথে সাথে চলবে
        }
        """.trimIndent(),
      keyTipBn = "একই সাথে LED ব্লিঙ্ক, সেন্সর রিড ও Bluetooth কমান্ড নিতে সবসময় millis() ব্যবহার করুন।",
    ),
    Lesson(
      id = "c2",
      track = RoboticsTrack.CODING,
      orderIndex = 2,
      titleBn = "ESP32, Wi-Fi ও Bluetooth রোবট",
      englishTerm = "ESP32 IoT & Wireless Robotics",
      durationMinutes = 9,
      xpReward = 55,
      summaryBn = "Arduino-এর চেয়ে ১০ গুণ শক্তিশালী ডুয়াল-কোর মাইক্রোকন্ট্রোলার দিয়ে ওয়্যারলেস রোবট বানান।",
      sections =
        listOf(
          LessonSection(
            headingBn = "ESP32 কেন আধুনিক রোবটের রাজা?",
            bodyBn = "২৪০ MHz ডুয়াল-কোর CPU, বিল্ট-ইন Wi-Fi ও Bluetooth/BLE, এবং অনেক PWM পিন থাকায় এটি রোবট কন্ট্রোল ও IoT টেলিমেট্রির জন্য সেরা।",
            bulletPointsBn =
              listOf(
                "লজিক ভোল্টেজ: 3.3V (5V সরাসরি GPIO-তে দেবেন না!)",
                "বিল্ট-ইন Wi-Fi দিয়ে ব্রাউজার থেকে রোবট কন্ট্রোল",
                "FreeRTOS সাপোর্ট: এক কোরে সেন্সর, অন্য কোরে ওয়াই-ফাই",
              ),
          ),
        ),
      keyTipBn = "৫V সেন্সর (যেমন HC-SR04 Echo) ESP32-তে লাগাতে ভোল্টেজ ডিভাইডার ব্যবহার করুন।",
    ),
    Lesson(
      id = "c3",
      track = RoboticsTrack.CODING,
      orderIndex = 3,
      titleBn = "কমিউনিকেশন প্রোটোকল: UART, I2C, SPI",
      englishTerm = "Serial Bus Protocols",
      durationMinutes = 11,
      xpReward = 60,
      summaryBn = "একাধিক সেন্সর, OLED ডিসপ্লে, IMU এবং কম্পিউটারের সাথে রোবট কীভাবে কথা বলে।",
      sections =
        listOf(
          LessonSection(
            headingBn = "তিনটি প্রধান প্রোটোকলের তুলনা",
            bodyBn = "সঠিক প্রোটোকল জানলে কম তারে অনেকগুলো সেন্সর একসাথে যুক্ত করা যায়।",
            bulletPointsBn =
              listOf(
                "UART (TX/RX): পয়েন্ট-টু-পয়েন্ট (GPS, Bluetooth, USB Serial)",
                "I2C (SDA/SCL): মাত্র ২ তারে ১২৭টি ডিভাইস! (MPU6050, OLED)",
                "SPI (MOSI/MISO/SCK/CS): অতি দ্রুতগতির (SD কার্ড, LoRa, TFT)",
              ),
          ),
        ),
      codeTitle = "I2C ডিভাইস স্ক্যানিং",
      codeSnippet =
        """
        #include <Wire.h>

        void setup() {
          Serial.begin(115200);
          Wire.begin();
          for (byte addr = 1; addr < 127; addr++) {
            Wire.beginTransmission(addr);
            if (Wire.endTransmission() == 0) {
              Serial.print("Found I2C: 0x");
              Serial.println(addr, HEX);
            }
          }
        }
        """.trimIndent(),
      keyTipBn = "MPU6050-এর সাধারণ I2C ঠিকানা 0x68 এবং ০.৯৬\" OLED ডিসপ্লের 0x3C।",
    ),
    Lesson(
      id = "c4",
      track = RoboticsTrack.CODING,
      orderIndex = 4,
      titleBn = "PID কন্ট্রোল অ্যালগরিদম",
      englishTerm = "Proportional-Integral-Derivative Control",
      durationMinutes = 12,
      xpReward = 70,
      summaryBn = "লাইন ফলোয়ার, ড্রোন ও সেলফ-ব্যালেন্সিং রোবটকে মসৃণ ও নির্ভুলভাবে স্থির রাখার জাদুকরী গণিত।",
      sections =
        listOf(
          LessonSection(
            headingBn = "P, I এবং D কী কাজ করে?",
            bodyBn = "ধরুন রোবটের লক্ষ্য কোণ ৯০° এবং বর্তমান কোণ ৬০°, তাহলে ত্রুটি (error) = ৩০°। PID এই ত্রুটিকে দ্রুত শূন্যে নামিয়ে আনে কোনো ঝাঁকুনি ছাড়াই।",
            bulletPointsBn =
              listOf(
                "P (Proportional): ত্রুটি যত বড়, ধাক্কা তত বড় (বেশি হলে কাঁপে)",
                "I (Integral): জমে থাকা ছোট স্থায়ী ত্রুটি দূর করে",
                "D (Derivative): পরিবর্তনের গতি কমিয়ে ওভারশুট থামায় (ব্রেকের মতো)",
              ),
          ),
        ),
      formulaTitle = "PID কন্ট্রোল সমীকরণ",
      formula = "u(t) = Kp·e(t) + Ki·∫e(t)dt + Kd·(de/dt)",
      formulaExplainBn = "শুরুতে Ki ও Kd শূন্য রেখে Kp বাড়ান, তারপর কাঁপুনি থামাতে Kd যোগ করুন।",
      codeTitle = "ক্লিন PID লুপ (C++)",
      codeSnippet =
        """
        float computePID(float target, float current, float dt) {
          float error = target - current;
          integral += error * dt;
          float derivative = (error - prevError) / dt;
          prevError = error;
          return (Kp * error) + (Ki * integral) + (Kd * derivative);
        }
        """.trimIndent(),
      linkedSimulator = SimulatorType.PID,
      keyTipBn = "PID ল্যাবে গিয়ে Kp=6.0, Ki=0, Kd=0 দিয়ে দেখুন কীভাবে রোবট কাঁপতে থাকে, এরপর Kd বাড়িয়ে স্থির করুন!",
    ),
    Lesson(
      id = "a1",
      track = RoboticsTrack.ADVANCED_ROBOTICS,
      orderIndex = 1,
      titleBn = "রোবট কাইনেম্যাটিক্স (FK ও IK)",
      englishTerm = "Forward & Inverse Kinematics",
      durationMinutes = 12,
      xpReward = 75,
      summaryBn = "রোবোটিক হাতের প্রতিটি জয়েন্ট কত ডিগ্রিতে ঘুরলে গ্রিপার ঠিক লক্ষ্যবস্তু (X, Y)-এ পৌঁছাবে।",
      sections =
        listOf(
          LessonSection(
            headingBn = "FK বনাম IK",
            bodyBn = "কাইনেম্যাটিক্স বল-গতির চিন্তা বাদ দিয়ে শুধু জ্যামিতি দিয়ে রোবটের অবস্থান হিসাব করে।",
            bulletPointsBn =
              listOf(
                "Forward Kinematics (FK): কোণ (θ1, θ2) জানা আছে → শেষ বিন্দু (X, Y) বের করুন",
                "Inverse Kinematics (IK): লক্ষ্য (X, Y) জানা আছে → জয়েন্ট কোণ (θ1, θ2) বের করুন",
                "ওয়ার্কস্পেস (Workspace): হাতটি সর্বোচ্চ L1+L2 দূরত্বে পৌঁছাতে পারে",
              ),
          ),
        ),
      formulaTitle = "২-DOF জ্যামিতিক সূত্র",
      formula = "x = L1·cos(θ1) + L2·cos(θ1+θ2)\ny = L1·sin(θ1) + L2·sin(θ1+θ2)",
      formulaExplainBn = "Inverse Kinematics-এ কোসাইনের সূত্র (Law of Cosines) ব্যবহার করে θ2 ও θ1 নির্ণয় করা হয়।",
      linkedSimulator = SimulatorType.ROBOT_ARM,
      keyTipBn = "২-DOF রোবট আর্ম সিমুলেটরে 'IK (টার্গেট ড্র্যাগ)' মোডে আঙুল ঘুরিয়ে বাস্তব সমীকরণটি দেখুন!",
    ),
    Lesson(
      id = "a2",
      track = RoboticsTrack.ADVANCED_ROBOTICS,
      orderIndex = 2,
      titleBn = "SLAM ও পাথ-প্ল্যানিং (A* অ্যালগরিদম)",
      englishTerm = "Localization, Mapping & A* Search",
      durationMinutes = 12,
      xpReward = 80,
      summaryBn = "স্বয়ংচালিত রোবট কীভাবে অচেনা ঘরের মানচিত্র বানায় ও সবচেয়ে ছোট নিরাপদ পথ খুঁজে নেয়।",
      sections =
        listOf(
          LessonSection(
            headingBn = "SLAM কী?",
            bodyBn = "Simultaneous Localization and Mapping — অর্থাৎ একই সাথে 'আমি কোথায় আছি' জানা এবং 'চারপাশের মানচিত্র কেমন' তা তৈরি করা। LiDAR, হুইল এনকোডার ও IMU ফিউশন করে (EKF) এটি করা হয়।",
          ),
          LessonSection(
            headingBn = "A* পাথ-প্ল্যানিং",
            bodyBn = "A* অ্যালগরিদম গ্রিড ম্যাপে শুরু থেকে গন্তব্যের সবচেয়ে কম খরচের পথ খোঁজে। প্রতিটি সেলের খরচ হিসাব হয় f(n) = g(n) + h(n) দিয়ে।",
            bulletPointsBn =
              listOf(
                "g(n): শুরু থেকে বর্তমান ঘর পর্যন্ত প্রকৃত দূরত্ব",
                "h(n): গন্তব্য পর্যন্ত আনুমানিক দূরত্ব (Heuristic)",
                "বাধা এড়িয়ে সর্বনিম্ন f(n) পথ বেছে নেয়",
              ),
          ),
        ),
      formulaTitle = "A* কস্ট ফাংশন",
      formula = "f(n) = g(n) + h(n)",
      formulaExplainBn = "ম্যানহাটন বা ইউক্লিডিয়ান দূরত্বকে Heuristic হিসেবে ব্যবহার করা হয়।",
      keyTipBn = "SLAM ব্যবহারের আগে ওডোমেট্রি ড্রিফট কমাতে এনকোডার ক্যালিব্রেশন অত্যন্ত জরুরি।",
    ),
    Lesson(
      id = "a3",
      track = RoboticsTrack.ADVANCED_ROBOTICS,
      orderIndex = 3,
      titleBn = "ROS 2 (Robot Operating System)",
      englishTerm = "Nodes, Topics, Services & Actions",
      durationMinutes = 13,
      xpReward = 85,
      summaryBn = "ইন্ডাস্ট্রি ও গবেষণার মানদণ্ড ROS 2 দিয়ে কীভাবে মডুলার রোবট সফটওয়্যার তৈরি হয়।",
      sections =
        listOf(
          LessonSection(
            headingBn = "ROS 2 এর মূল কাঠামো",
            bodyBn = "বড় রোবটের সব কোড এক ফাইলে লেখা যায় না। ROS 2 প্রতিটি কাজকে আলাদা 'Node'-এ ভাগ করে, যারা DDS মেসেজিংয়ে পরস্পরের সাথে যোগাযোগ করে।",
            bulletPointsBn =
              listOf(
                "Node: একটি একক কাজের প্রোগ্রাম (যেমন ক্যামেরা নোড, মোটর নোড)",
                "Topic (Pub/Sub): চলমান ডেটা স্ট্রিম (/cmd_vel, /scan)",
                "Service: রিকোয়েস্ট-রেসপন্স (তাৎক্ষণিক কমান্ড)",
                "Action: দীর্ঘ কাজ যেখানে ফিডব্যাক পাওয়া যায় (গন্তব্যে নেভিগেশন)",
              ),
          ),
        ),
      codeTitle = "ROS 2 Python Publisher (rclpy)",
      codeLanguage = "Python",
      codeSnippet =
        """
        from geometry_msgs.msg import Twist
        import rclpy
        from rclpy.node import Node

        class RoverNode(Node):
          def __init__(self):
            super().__init__('rover_controller')
            self.pub = self.create_publisher(Twist, '/cmd_vel', 10)
            self.timer = self.create_timer(0.1, self.move)

          def move(self):
            msg = Twist()
            msg.linear.x = 0.25  # m/s সামনে
            self.pub.publish(msg)
        """.trimIndent(),
      keyTipBn = "বাস্তব রোবট কেনার আগেই Gazebo সিমুলেটরে ROS 2 কোড টেস্ট করা পেশাদারদের নিয়ম।",
    ),
    Lesson(
      id = "a4",
      track = RoboticsTrack.ADVANCED_ROBOTICS,
      orderIndex = 4,
      titleBn = "কম্পিউটার ভিশন ও Edge AI",
      englishTerm = "OpenCV, YOLO & TinyML on Robots",
      durationMinutes = 11,
      xpReward = 85,
      summaryBn = "ক্যামেরা দিয়ে মানুষ, রাস্তা, বাধা বা রঙিন বস্তু শনাক্ত করে স্মার্ট সিদ্ধান্ত নেওয়া।",
      sections =
        listOf(
          LessonSection(
            headingBn = "রোবট কীভাবে দেখে?",
            bodyBn = "ক্যামেরার প্রতিটি ফ্রেম পিক্সেলের একটি ম্যাট্রিক্স। HSV কালার থ্রেশহোল্ডিং দিয়ে দ্রুত রঙিন বল ট্র্যাক করা যায়, আর Jetson বা Raspberry Pi-তে YOLO/MobileNet চালিয়ে বস্তু শনাক্ত করা হয়।",
            bulletPointsBn =
              listOf(
                "HSV কালার স্পেস: আলোর পরিবর্তন সত্ত্বেও রঙ ধরে রাখতে সেরা",
                "Edge AI (TinyML): ইন্টারনেট ছাড়াই বোর্ডে AI ইনফারেন্স",
                "সঠিক FPS ধরে রাখতে মডেল Quantization (INT8) ব্যবহার করুন",
              ),
          ),
        ),
      keyTipBn = "কম্পিউটার ভিশনে সবসময় আগে কম রেজোলিউশনে (320×240) প্রসেস করে গতি যাচাই করুন।",
    ),
  )

val allLessons: List<Lesson> = basicAndSensorLessons + codingAndAdvancedLessons + extendedLessons
