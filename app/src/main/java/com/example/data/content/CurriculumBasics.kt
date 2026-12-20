package com.example.data.content

import com.example.model.Lesson
import com.example.model.LessonSection
import com.example.model.RoboticsTrack
import com.example.model.SimulatorType

val basicAndSensorLessons: List<Lesson> =
  listOf(
    Lesson(
      id = "e1",
      track = RoboticsTrack.ELECTRONICS,
      orderIndex = 1,
      titleBn = "রোবোটিক্স ও ভোল্টেজ-কারেন্ট-ওহম",
      englishTerm = "Voltage, Current & Ohm's Law",
      durationMinutes = 8,
      xpReward = 40,
      summaryBn = "প্রতিটি রোবট চলে ইলেকট্রিসিটির ওপর। পানির পাইপের উপমা দিয়ে ভোল্টেজ, কারেন্ট ও রেজিস্ট্যান্স সহজভাবে বুঝুন।",
      sections =
        listOf(
          LessonSection(
            headingBn = "রোবটের ৩টি মৌলিক অংশ",
            bodyBn = "যে কোনো রোবট তিনটি স্তম্ভের ওপর দাঁড়িয়ে থাকে: পরিবেশ বোঝার জন্য সেন্সর (Sense), সিদ্ধান্ত নেওয়ার জন্য কন্ট্রোলার (Think), এবং কাজ করার জন্য অ্যাকচুয়েটর/মোটর (Act)।",
            bulletPointsBn =
              listOf(
                "Sense: আল্ট্রাসনিক, ক্যামেরা, IR, IMU সেন্সর",
                "Think: Arduino, ESP32, Raspberry Pi বা ROS 2",
                "Act: DC মোটর, সার্ভো মোটর, স্টেপার মোটর, LED",
              ),
          ),
          LessonSection(
            headingBn = "ভোল্টেজ, কারেন্ট ও রেজিস্ট্যান্স",
            bodyBn = "ভোল্টেজ (V) হলো ইলেকট্রন ঠেলার চাপ, কারেন্ট (I) হলো প্রতি সেকেন্ডে ইলেকট্রনের প্রবাহ, আর রেজিস্ট্যান্স (R) হলো সেই প্রবাহে বাধা।",
            bulletPointsBn =
              listOf(
                "1V ভোল্টেজ 1Ω রেজিস্ট্যান্সের মধ্য দিয়ে 1A কারেন্ট প্রবাহিত করে",
                "Arduino পিন সাধারণত সর্বোচ্চ 20mA (0.02A) নিরাপদে দিতে পারে",
                "শর্ট-সার্কিট এড়াতে সবসময় VCC ও GND চেক করে পাওয়ার দিন",
              ),
          ),
        ),
      formulaTitle = "ওহম'স ল (Ohm's Law)",
      formula = "V = I × R   |   I = V / R   |   P = V × I",
      formulaExplainBn = "V = ভোল্টেজ (Volt), I = কারেন্ট (Ampere), R = রেজিস্ট্যান্স (Ohm), P = পাওয়ার (Watt)।",
      linkedSimulator = SimulatorType.CIRCUIT,
      keyTipBn = "নতুন সার্কিটে LED বা মোটর লাগানোর আগে অবশ্যই সার্কিট সিমুলেটরে কারেন্ট যাচাই করে নিন!",
    ),
    Lesson(
      id = "e2",
      track = RoboticsTrack.ELECTRONICS,
      orderIndex = 2,
      titleBn = "LED ও প্রোটেক্টিভ রেজিস্টর",
      englishTerm = "LED Polarity & Current Limiting",
      durationMinutes = 7,
      xpReward = 40,
      summaryBn = "সরাসরি ৫V ব্যাটারিতে LED লাগালে কেন পুড়ে যায়? সঠিক রেজিস্টর হিসাব করা শিখুন।",
      sections =
        listOf(
          LessonSection(
            headingBn = "অ্যানোড (+) ও ক্যাথোড (-)",
            bodyBn = "LED (Light Emitting Diode) শুধু একদিকে কারেন্ট যেতে দেয়। লম্বা পা-টি অ্যানোড (+ বা পজিটিভ) এবং খাটো পা-টি ক্যাথোড (- বা গ্রাউন্ড)।",
            bulletPointsBn =
              listOf(
                "লাল LED ফরওয়ার্ড ভোল্টেজ (Vf): ~1.8V–2.0V",
                "সবুজ/হলুদ LED: ~2.1V–2.2V",
                "নীল/সাদা LED: ~3.0V–3.2V",
              ),
          ),
          LessonSection(
            headingBn = "সিরিজ রেজিস্টর কেন বাধ্যতামূলক?",
            bodyBn = "LED-এর নিজস্ব রেজিস্ট্যান্স খুব কম। রেজিস্টর ছাড়া অতিরিক্ত কারেন্ট প্রবাহিত হয়ে কয়েক মিলিসেকেন্ডে LED নষ্ট হয়ে যায়। তাই সাধারণ ৫V Arduino-এর সাথে ২২০Ω বা ৩৩০Ω রেজিস্টর সিরিজে যুক্ত করা হয়।",
          ),
        ),
      formulaTitle = "LED রেজিস্টর হিসাব",
      formula = "R = (V_supply - V_led) / I_led",
      formulaExplainBn = "উদাহরণ: (5V - 2V) / 0.015A = 200Ω → নিকটতম স্ট্যান্ডার্ড মান 220Ω।",
      codeTitle = "প্রথম Arduino Blink কোড",
      codeSnippet =
        """
        const int LED_PIN = 13;

        void setup() {
          pinMode(LED_PIN, OUTPUT);
        }

        void loop() {
          digitalWrite(LED_PIN, HIGH); // LED চালু
          delay(500);                  // ০.৫ সেকেন্ড অপেক্ষা
          digitalWrite(LED_PIN, LOW);  // LED বন্ধ
          delay(500);
        }
        """.trimIndent(),
      linkedSimulator = SimulatorType.CIRCUIT,
      keyTipBn = "সার্কিট ল্যাবে গিয়ে ভোল্টেজ 9V ও রেজিস্ট্যান্স 50Ω করে দেখুন LED কীভাবে ওভার-কারেন্ট সতর্কতা দেয়!",
    ),
    Lesson(
      id = "e3",
      track = RoboticsTrack.ELECTRONICS,
      orderIndex = 3,
      titleBn = "ব্রেডবোর্ড ও প্রোটোটাইপিং",
      englishTerm = "Breadboard Internal Rails",
      durationMinutes = 6,
      xpReward = 35,
      summaryBn = "সোল্ডারিং ছাড়াই দ্রুত রোবোটিক সার্কিট বানানোর সবচেয়ে জরুরি টুল হলো ব্রেডবোর্ড।",
      sections =
        listOf(
          LessonSection(
            headingBn = "ব্রেডবোর্ডের ভেতরের কানেকশন",
            bodyBn = "ব্রেডবোর্ডের ওপরের ছিদ্রগুলো ভেতরে ধাতব পাত দিয়ে যুক্ত থাকে। কোন সারি কীভাবে যুক্ত তা জানলে ভুল কানেকশন ৯০% কমে যাবে।",
            bulletPointsBn =
              listOf(
                "দুই পাশের লম্বা লাল (+) ও নীল (-) পাওয়ার রেইল লম্বালম্বি যুক্ত থাকে",
                "মাঝখানের ৫টি করে ছিদ্র (a-e ও f-j) আড়াআড়িভাবে যুক্ত",
                "মাঝের ফাঁকা খাঁজ (Trench) দুই পাশকে আলাদা রাখে — IC বা চিপ বসানোর জন্য",
              ),
          ),
          LessonSection(
            headingBn = "জাম্পার ওয়্যার কালার কোডিং",
            bodyBn = "ভালো রোবোটিক্স ইঞ্জিনিয়াররা সবসময় তারের রঙ মেনে কাজ করেন: লাল = VCC/5V, কালো বা নীল = GND, আর হলুদ/সবুজ = ডেটা বা সিগন্যাল পিন।",
          ),
        ),
      keyTipBn = "প্রজেক্ট বড় হলে সব কম্পোনেন্টের GND একসাথে (Common Ground) যুক্ত করতে ভুলবেন না!",
    ),
    Lesson(
      id = "e4",
      track = RoboticsTrack.ELECTRONICS,
      orderIndex = 4,
      titleBn = "ডিজিটাল, অ্যানালগ ও PWM সিগন্যাল",
      englishTerm = "Digital, Analog & PWM",
      durationMinutes = 10,
      xpReward = 50,
      summaryBn = "কীভাবে একটি মাইক্রোকন্ট্রোলার ০-১ ছাড়াও মোটরের গতি বা LED-এর উজ্জ্বলতা নিয়ন্ত্রণ করে।",
      sections =
        listOf(
          LessonSection(
            headingBn = "ডিজিটাল বনাম অ্যানালগ",
            bodyBn = "ডিজিটাল সিগন্যালে মাত্র দুটি মান থাকে: HIGH (5V/3.3V = 1) এবং LOW (0V = 0)। অ্যানালগ সিগন্যাল নিরবচ্ছিন্নভাবে পরিবর্তিত হয়, যা ADC (Analog-to-Digital Converter) দিয়ে পড়া হয়।",
            bulletPointsBn =
              listOf(
                "Arduino Uno ADC রেজোলিউশন: 10-bit (0 থেকে 1023)",
                "ESP32 ADC রেজোলিউশন: 12-bit (0 থেকে 4095)",
                "PWM (Pulse Width Modulation): দ্রুত ON/OFF করে গড় ভোল্টেজ নিয়ন্ত্রণ",
              ),
          ),
          LessonSection(
            headingBn = "Duty Cycle ও লজিক গেট",
            bodyBn = "৫০% Duty Cycle মানে অর্ধেক সময় ON, অর্ধেক সময় OFF → গড় ভোল্টেজ ২.৫V। ডিজিটাল ইলেকট্রনিক্সের সব সিদ্ধান্ত তৈরি হয় AND, OR, NOT ইত্যাদি লজিক গেটের সমন্বয়ে।",
          ),
        ),
      formulaTitle = "PWM গড় ভোল্টেজ",
      formula = "V_avg = V_max × (Duty% / 100)",
      formulaExplainBn = "Arduino analogWrite(pin, 0..255): মান 128 মানে প্রায় 50% ডিউটি সাইকেল।",
      linkedSimulator = SimulatorType.LOGIC_GATE,
      keyTipBn = "ডিজিটাল লজিক গেট সিমুলেটরে AND, OR, XOR ট্রুথ টেবিল হাতে-কলমে পরীক্ষা করুন।",
    ),
    Lesson(
      id = "s1",
      track = RoboticsTrack.SENSORS,
      orderIndex = 1,
      titleBn = "আল্ট্রাসনিক দূরত্ব সেন্সর (HC-SR04)",
      englishTerm = "Ultrasonic Time-of-Flight",
      durationMinutes = 9,
      xpReward = 50,
      summaryBn = "বাদুড়ের মতো শব্দতরঙ্গ ছুড়ে ও প্রতিধ্বনি শুনে রোবট কীভাবে সামনের বাধার দূরত্ব মাপে।",
      sections =
        listOf(
          LessonSection(
            headingBn = "কাজের প্রক্রিয়া (Echo & Trig)",
            bodyBn = "Trig পিনে ১০ মাইক্রোসেকেন্ডের পালস পাঠালে সেন্সরটি ৪০ kHz আল্ট্রাসনিক শব্দ ছুড়ে দেয়। কোনো বস্তুতে ধাক্কা খেয়ে ফিরে এলে Echo পিনটি ততক্ষণ HIGH থাকে।",
            bulletPointsBn =
              listOf(
                "কার্যকর দূরত্ব: 2 cm থেকে 400 cm",
                "শব্দের বেগ (২০°C বায়ুতে): ~343 m/s (0.0343 cm/µs)",
                "যাওয়া ও আসা মিলে দূরত্ব দ্বিগুণ হয়, তাই ২ দিয়ে ভাগ করতে হয়",
              ),
          ),
        ),
      formulaTitle = "দূরত্ব নির্ণয়ের সূত্র",
      formula = "Distance (cm) = (duration_µs × 0.0343) / 2",
      formulaExplainBn = "pulseIn() থেকে পাওয়া সময়কে মাইক্রোসেকেন্ডে বসিয়ে সরাসরি সেন্টিমিটার দূরত্ব পাওয়া যায়।",
      codeTitle = "HC-SR04 Arduino রিডিং",
      codeSnippet =
        """
        const int TRIG = 9, ECHO = 10;

        float readDistanceCm() {
          digitalWrite(TRIG, LOW);
          delayMicroseconds(2);
          digitalWrite(TRIG, HIGH);
          delayMicroseconds(10);
          digitalWrite(TRIG, LOW);

          long duration = pulseIn(ECHO, HIGH, 30000);
          if (duration == 0) return -1;
          return (duration * 0.0343f) / 2.0f;
        }
        """.trimIndent(),
      linkedSimulator = SimulatorType.ARENA,
      keyTipBn = "নরম কাপড় বা খুব বাঁকা দেয়াল শব্দ শোষণ করতে পারে — তাই ফিল্টার বা একাধিক রিডিংয়ের গড় নেওয়া ভালো!",
    ),
    Lesson(
      id = "s2",
      track = RoboticsTrack.SENSORS,
      orderIndex = 2,
      titleBn = "IR লাইন সেন্সর ও অ্যার্যে",
      englishTerm = "Infrared Reflectance Sensors",
      durationMinutes = 8,
      xpReward = 45,
      summaryBn = "সাদা মেঝে ও কালো টেপের পার্থক্য ধরে কীভাবে লাইন ফলোয়ার রোবট নিখুঁতভাবে দৌড়ায়।",
      sections =
        listOf(
          LessonSection(
            headingBn = "আলো প্রতিফলনের মূলনীতি",
            bodyBn = "একটি IR LED ইনফ্রারেড আলো ছাড়ে এবং পাশের ফটোডায়োড প্রতিফলিত আলো মাপে। সাদা পৃষ্ঠ আলো প্রতিফলিত করে, আর কালো পৃষ্ঠ আলো শোষণ করে নেয়।",
            bulletPointsBn =
              listOf(
                "সাদা পৃষ্ঠ: বেশি প্রতিফলন → LOW আউটপুট (অনেক মডিউলে)",
                "কালো লাইন: কম প্রতিফলন → HIGH আউটপুট",
                "পটেনশিওমিটার ঘুরিয়ে সেন্সরের সেনসিটিভিটি অ্যাডজাস্ট করা হয়",
              ),
          ),
          LessonSection(
            headingBn = "৩-সেন্সর বনাম ৫/৮-সেন্সর অ্যার্যে",
            bodyBn = "শুরুর জন্য বাম (L), মাঝ (C), ডান (R) এই ৩টি IR সেন্সর যথেষ্ট। রেসিং লাইন ফলোয়ারে PID ব্যবহারের জন্য ৫ বা ৮টি সেন্সরের অ্যার্যে নেওয়া হয়।",
          ),
        ),
      linkedSimulator = SimulatorType.ARENA,
      keyTipBn = "রোবট এরিনাতে গিয়ে 'লাইন ফলোয়ার' মোড চালু করুন ও L/C/R সেন্সরের রিয়েল-টাইম প্রতিক্রিয়া দেখুন!",
    ),
    Lesson(
      id = "s3",
      track = RoboticsTrack.SENSORS,
      orderIndex = 3,
      titleBn = "সার্ভো মোটর ও কোণ নিয়ন্ত্রণ",
      englishTerm = "Servo Motors & Pulse Width",
      durationMinutes = 9,
      xpReward = 50,
      summaryBn = "রোবোটিক হাত, প্যান-টিল্ট ক্যামেরা এবং রাডার স্ক্যানার বানাতে সার্ভো মোটর অপরিহার্য।",
      sections =
        listOf(
          LessonSection(
            headingBn = "সার্ভো মোটর কীভাবে নির্দিষ্ট কোণে থামে?",
            bodyBn = "সার্ভোর ভেতরে একটি DC মোটর, গিয়ারবক্স, পটেনশিওমিটার (কোণ মাপার জন্য) এবং ছোট কন্ট্রোল সার্কিট থাকে। প্রতি ২০ms (৫০Hz)-এ পাঠানো পালসের প্রস্থ বলে দেয় শ্যাফট কত ডিগ্রিতে ঘুরবে।",
            bulletPointsBn =
              listOf(
                "~500–1000 µs পালস → 0° কোণ",
                "~1500 µs পালস → 90° (মাঝের অবস্থান)",
                "~2000–2500 µs পালস → 180° কোণ",
              ),
          ),
        ),
      formulaTitle = "কোণ থেকে পালস প্রস্থ",
      formula = "Pulse (µs) = 500 + (angle / 180) × 2000",
      formulaExplainBn = "অনেক SG90 সার্ভো ৫০০µs থেকে ২৫০০µs রেঞ্জে পুরো ০°–১৮০° ঘোরে।",
      codeTitle = "Servo Sweep কোড",
      codeSnippet =
        """
        #include <Servo.h>
        Servo arm;

        void setup() {
          arm.attach(6);
        }

        void loop() {
          for (int angle = 0; angle <= 180; angle += 2) {
            arm.write(angle);
            delay(15);
          }
          for (int angle = 180; angle >= 0; angle -= 2) {
            arm.write(angle);
            delay(15);
          }
        }
        """.trimIndent(),
      linkedSimulator = SimulatorType.ROBOT_ARM,
      keyTipBn = "একাধিক সার্ভো চালাতে Arduino-এর 5V পিন ব্যবহার না করে আলাদা 5V/2A পাওয়ার সাপ্লাই দিন!",
    ),
    Lesson(
      id = "s4",
      track = RoboticsTrack.SENSORS,
      orderIndex = 4,
      titleBn = "DC মোটর ও L298N H-Bridge ড্রাইভার",
      englishTerm = "DC Motors & H-Bridge Control",
      durationMinutes = 10,
      xpReward = 55,
      summaryBn = "মাইক্রোকন্ট্রোলার সরাসরি মোটর ঘোরাতে পারে না। কীভাবে H-Bridge দিয়ে সামনে-পেছনে ও গতি নিয়ন্ত্রণ করবেন।",
      sections =
        listOf(
          LessonSection(
            headingBn = "কেন মোটর ড্রাইভার দরকার?",
            bodyBn = "একটি BO বা গিয়ার্ড DC মোটর 300mA থেকে 2A পর্যন্ত কারেন্ট টানতে পারে, কিন্তু Arduino পিন দেয় মাত্র 20mA। সরাসরি লাগালে বোর্ড নষ্ট হয়ে যাবে। L298N বা TB6612FNG ড্রাইভার ব্যাটারির শক্তি নিয়ে মোটর চালায়।",
          ),
          LessonSection(
            headingBn = "H-Bridge দিক পরিবর্তন",
            bodyBn = "৪টি সুইচকে 'H' আকারে সাজিয়ে কারেন্টের দিক উল্টে দেওয়া হয়:",
            bulletPointsBn =
              listOf(
                "IN1 = HIGH, IN2 = LOW → সামনে (Forward)",
                "IN1 = LOW, IN2 = HIGH → পেছনে (Reverse)",
                "IN1 = LOW, IN2 = LOW → ফ্রি স্টপ",
                "ENA পিনে PWM দিয়ে গতি (0..255) নিয়ন্ত্রণ",
              ),
          ),
        ),
      codeTitle = "L298N মোটর কন্ট্রোল ফাংশন",
      codeSnippet =
        """
        void setLeftMotor(int speed) {
          // speed: -255 (পেছনে) থেকে +255 (সামনে)
          bool forward = speed >= 0;
          digitalWrite(IN1, forward ? HIGH : LOW);
          digitalWrite(IN2, forward ? LOW : HIGH);
          analogWrite(ENA, constrain(abs(speed), 0, 255));
        }
        """.trimIndent(),
      keyTipBn = "ব্যাটারির GND এবং Arduino-এর GND একসাথে কানেক্ট না করলে মোটর সিগন্যাল কাজ করবে না!",
    ),
  )
