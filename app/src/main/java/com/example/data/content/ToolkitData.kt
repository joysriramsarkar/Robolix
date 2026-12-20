package com.example.data.content

import com.example.model.CodeSnippetItem
import com.example.model.ComponentInfo
import com.example.model.DifficultyLevel

val componentCatalog: List<ComponentInfo> =
  listOf(
    ComponentInfo(
      id = "arduino_uno",
      name = "Arduino Uno R3",
      nameBn = "আরডুইনো উনো (ATmega328P)",
      categoryBn = "মাইক্রোকন্ট্রোলার",
      voltage = "5V (ইনপুট 7-12V)",
      interfaceType = "GPIO, PWM, I2C, SPI, UART",
      descriptionBn = "রোবোটিক্স শেখার জন্য সবচেয়ে জনপ্রিয় ও সহজ বোর্ড। এতে ১৪টি ডিজিটাল (৬টি PWM) ও ৬টি অ্যানালগ পিন আছে।",
      pinouts =
        listOf(
          "D0 / D1" to "UART Serial RX / TX",
          "D3,D5,D6,D9,D10,D11" to "PWM আউটপুট (~)",
          "A0 – A5" to "10-bit অ্যানালগ ইনপুট (0–1023)",
          "A4 / A5" to "I2C SDA / SCL",
          "5V / 3.3V / GND" to "রেগুলেটেড পাওয়ার ও গ্রাউন্ড",
        ),
      wiringTipBn = "সরাসরি Arduino পিন থেকে মোটর চালাবেন না — প্রতি পিনে নিরাপদ কারেন্ট সর্বোচ্চ ২০mA।",
      sampleCode = "pinMode(13, OUTPUT);\ndigitalWrite(13, HIGH);",
    ),
    ComponentInfo(
      id = "esp32",
      name = "ESP32 DevKit V1",
      nameBn = "ইএসপি-৩২ (Wi-Fi + BLE)",
      categoryBn = "মাইক্রোকন্ট্রোলার",
      voltage = "3.3V লজিক",
      interfaceType = "Wi-Fi, BT/BLE, I2C, SPI, ADC",
      descriptionBn = "২৪০MHz ডুয়াল-কোর প্রসেসর, বিল্ট-ইন ওয়াই-ফাই ও ব্লুটুথ সহ স্মার্ট ও IoT রোবটের সেরা পছন্দ।",
      pinouts =
        listOf(
          "GPIO 21 / 22" to "ডিফল্ট I2C SDA / SCL",
          "GPIO 32–35" to "12-bit ADC1 ইনপুট",
          "GPIO 16 / 17" to "Hardware Serial2 RX / TX",
          "VIN / 3V3 / GND" to "পাওয়ার সাপ্লাই পিন",
        ),
      wiringTipBn = "GPIO-গুলো ৫V টলারেন্ট নয়! ৫V সেন্সর যুক্ত করতে ভোল্টেজ ডিভাইডার ব্যবহার করুন।",
      sampleCode = "WiFi.begin(\"SSID\", \"PASS\");\nSerial.println(WiFi.localIP());",
    ),
    ComponentInfo(
      id = "hcsr04",
      name = "HC-SR04 Ultrasonic",
      nameBn = "আল্ট্রাসনিক দূরত্ব সেন্সর",
      categoryBn = "সেন্সর",
      voltage = "5V DC",
      interfaceType = "Digital Pulse",
      descriptionBn = "৪০kHz শব্দতরঙ্গ ছুড়ে ২ সেমি থেকে ৪০০ সেমি পর্যন্ত দূরত্ব নিখুঁতভাবে পরিমাপ করে।",
      pinouts =
        listOf(
          "VCC" to "5V পাওয়ার",
          "Trig" to "10µs ট্রিগার পালস ইনপুট",
          "Echo" to "প্রতিধ্বনির সময় আউটপুট",
          "GND" to "গ্রাউন্ড",
        ),
      wiringTipBn = "বাঁকা বস্তু বা সফট ফ্যাব্রিক সিগন্যাল বিক্ষিপ্ত করে — সামান্য সোজা কোণে বসান।",
      sampleCode = "long d = pulseIn(ECHO, HIGH) * 0.0343 / 2;",
    ),
    ComponentInfo(
      id = "sg90",
      name = "SG90 Micro Servo",
      nameBn = "মাইক্রো সার্ভো মোটর (0–180°)",
      categoryBn = "অ্যাকচুয়েটর",
      voltage = "4.8V – 6V",
      interfaceType = "50Hz PWM",
      descriptionBn = "নির্দিষ্ট কোণে (০° থেকে ১৮০°) নিখুঁতভাবে ঘোরানোর জন্য রোবোটিক আর্ম ও স্ক্যানারে ব্যবহৃত।",
      pinouts =
        listOf(
          "কমলা / হলুদ" to "সিগন্যাল (PWM)",
          "লাল" to "VCC (+5V)",
          "বাদামী / কালো" to "GND",
        ),
      wiringTipBn = "২টার বেশি সার্ভো একসাথে চালাতে এক্সটার্নাল ৫V ২A পাওয়ার ও কমন GND ব্যবহার করুন।",
      sampleCode = "myServo.attach(9);\nmyServo.write(90);",
    ),
    ComponentInfo(
      id = "l298n",
      name = "L298N Motor Driver",
      nameBn = "ডুয়াল H-Bridge মোটর ড্রাইভার",
      categoryBn = "ড্রাইভার",
      voltage = "5V – 35V মোটর",
      interfaceType = "PWM + Direction",
      descriptionBn = "একসাথে ২টি DC মোটরের গতি ও দিক (Forward/Reverse) অথবা ১টি স্টেপার মোটর চালাতে পারে।",
      pinouts =
        listOf(
          "12V / GND" to "মোটর ব্যাটারি ইনপুট (7-12V)",
          "5V" to "লজিক পাওয়ার (জাম্পার অন থাকলে আউটপুট)",
          "ENA / ENB" to "PWM গতি কন্ট্রোল পিন",
          "IN1–IN4" to "মোটরের দিক কন্ট্রোল",
        ),
      wiringTipBn = "L298N-এ প্রায় ~2V ভোল্টেজ ড্রপ হয়, তাই ৬V মোটর চালাতে ৭.৪V–৯V ব্যাটারি প্যাক দিন।",
      sampleCode = "digitalWrite(IN1, HIGH);\nanalogWrite(ENA, 180);",
    ),
    ComponentInfo(
      id = "mpu6050",
      name = "MPU-6050 (6-DOF IMU)",
      nameBn = "অ্যাক্সিলোমিটার ও জাইরোস্কোপ",
      categoryBn = "সেন্সর",
      voltage = "3.3V – 5V",
      interfaceType = "I2C (0x68)",
      descriptionBn = "তিন অক্ষের ত্বরণ ও ঘূর্ণন গতি মেপে ড্রোন বা সেলফ-ব্যালেন্সিং রোবটের কাত হওয়ার কোণ বের করে।",
      pinouts =
        listOf(
          "VCC / GND" to "পাওয়ার সাপ্লাই",
          "SCL / SDA" to "I2C ক্লক ও ডেটা",
          "INT" to "ইন্টারাপ্ট সিগন্যাল (ঐচ্ছিক)",
        ),
      wiringTipBn = "মোটরের কম্পন কমাতে ফোম প্যাডের ওপর MPU6050 মাউন্ট করুন ও কমপ্লিমেন্টারি ফিল্টার দিন।",
      sampleCode = "Wire.beginTransmission(0x68);\nWire.write(0x6B); Wire.write(0);",
    ),
    ComponentInfo(
      id = "ir_module",
      name = "IR Obstacle / Line Module",
      nameBn = "ইনফ্রারেড (IR) সেন্সর মডিউল",
      categoryBn = "সেন্সর",
      voltage = "3.3V – 5V",
      interfaceType = "Digital OUT",
      descriptionBn = "সাদা-কালো লাইন শনাক্ত ও কাছের বাধা ধরার জন্য সবচেয়ে সাশ্রয়ী সেন্সর। পটেনশিওমিটার দিয়ে রেঞ্জ সেট করা যায়।",
      pinouts = listOf("VCC" to "5V বা 3.3V", "GND" to "গ্রাউন্ড", "OUT" to "ডিজিটাল সিগন্যাল (HIGH/LOW)"),
      wiringTipBn = "সরাসরি সূর্যের আলোতে IR সেন্সর বিভ্রান্ত হতে পারে; ঘরের ভেতরে ও ছায়ায় সেরা ফল দেয়।",
      sampleCode = "int line = digitalRead(2); // 1 = কালো, 0 = সাদা",
    ),
    ComponentInfo(
      id = "stepper_a4988",
      name = "NEMA 17 + A4988 Driver",
      nameBn = "স্টেপার মোটর ও ড্রাইভার",
      categoryBn = "অ্যাকচুয়েটর",
      voltage = "8V – 35V মোটর",
      interfaceType = "STEP + DIR",
      descriptionBn = "প্রতি ঘূর্ণনে ২০০ ধাপ (১.৮°/ধাপ)। ৩D প্রিন্টার, CNC ও রোবট আর্মের নিখুঁত পজিশনিংয়ে ব্যবহৃত।",
      pinouts = listOf("STEP / DIR" to "ধাপ ও দিক কন্ট্রোল", "VMOT / GND" to "১২V ব্যাটারি", "1A/1B/2A/2B" to "মোটর কয়েল", "VDD / GND" to "5V লজিক"),
      wiringTipBn = "পাওয়ার চালু অবস্থায় কখনোই মোটরের তার খুলবেন না এবং VMOT-এ 100µF ক্যাপাসিটর যুক্ত করুন।",
      sampleCode = "digitalWrite(DIR, HIGH);\ndigitalWrite(STEP, HIGH); delayMicroseconds(800);\ndigitalWrite(STEP, LOW); delayMicroseconds(800);",
    ),
    ComponentInfo(
      id = "lm2596",
      name = "LM2596 Buck Converter",
      nameBn = "DC-DC স্টেপ-ডাউন রেগুলেটর",
      categoryBn = "পাওয়ার",
      voltage = "ইনপুট 4–35V → 1.2–30V",
      interfaceType = "Analog Power",
      descriptionBn = "তাপ কম তৈরি করে ১২V ব্যাটারিকে নিরাপদ ৫V (সর্বোচ্চ ২–৩A) করে দেয় — সার্ভো ও Raspberry Pi এর জন্য অপরিহার্য।",
      pinouts = listOf("IN+ / IN-" to "ব্যাটারি ইনপুট", "OUT+ / OUT-" to "রেগুলেটেড আউটপুট"),
      wiringTipBn = "কন্ট্রোলার বা সার্ভো লাগানোর আগে মাল্টিমিটার দিয়ে স্ক্রু ঘুরিয়ে ঠিক ৫.০V সেট করুন।",
      sampleCode = "// হার্ডওয়্যার মডিউল — কোড লাগে না",
    ),
    ComponentInfo(
      id = "tp4056",
      name = "TP4056 Li-ion BMS",
      nameBn = "১৮৬৫০ চার্জার ও সুরক্ষা মডিউল",
      categoryBn = "পাওয়ার",
      voltage = "USB 5V → 4.2V সেল",
      interfaceType = "Battery BMS",
      descriptionBn = "সিঙ্গেল 18650 বা LiPo সেলকে ওভার-চার্জ, ওভার-ডিসচার্জ ও শর্ট-সার্কিট থেকে রক্ষা করে চার্জ করে।",
      pinouts = listOf("B+ / B-" to "ব্যাটারি সেল", "OUT+ / OUT-" to "রোবট লোড"),
      wiringTipBn = "চার্জিংয়ের সময় বড় মোটর লোড চালানো থেকে বিরত থাকুন।",
      sampleCode = "// 4.2V ফুল চার্জ হলে নীল/সবুজ LED জ্বলবে",
    ),
    ComponentInfo(
      id = "oled_ssd1306",
      name = "0.96\" OLED (SSD1306)",
      nameBn = "মিনি I2C OLED ডিসপ্লে",
      categoryBn = "ডিসপ্লে",
      voltage = "3.3V – 5V",
      interfaceType = "I2C (0x3C)",
      descriptionBn = "রোবটের IP অ্যাড্রেস, ব্যাটারি ভোল্টেজ, দূরত্ব বা PID গ্রাফ সরাসরি রোবটের বুকে দেখানোর জন্য দারুণ।",
      pinouts = listOf("VCC / GND" to "পাওয়ার", "SCL / SDA" to "I2C ক্লক ও ডেটা"),
      wiringTipBn = "ডিসপ্লে কাজ না করলে I2C Scanner চালিয়ে অ্যাড্রেস (0x3C নাকি 0x3D) চেক করুন।",
      sampleCode = "display.clearDisplay();\ndisplay.setCursor(0,0); display.print(\"Dist: 25cm\");\ndisplay.display();",
    ),
    ComponentInfo(
      id = "dht22",
      name = "DHT22 / AM2302",
      nameBn = "তাপমাত্রা ও আর্দ্রতা সেন্সর",
      categoryBn = "সেন্সর",
      voltage = "3.3V – 5V",
      interfaceType = "Single-Wire Digital",
      descriptionBn = "এনভায়রনমেন্টাল ও কৃষি রোবটের জন্য -40°C থেকে +80°C তাপমাত্রা ও আর্দ্রতা পরিমাপক।",
      pinouts = listOf("VCC" to "3.3V/5V", "DATA" to "10kΩ পুল-আপসহ ডেটা পিন", "GND" to "গ্রাউন্ড"),
      wiringTipBn = "প্রতি ২ সেকেন্ডে একবার রিডিং নিন — খুব দ্রুত পড়লে NaN এরর আসতে পারে।",
      sampleCode = "float t = dht.readTemperature();\nfloat h = dht.readHumidity();",
    ),
  )

val codeSnippetsCatalog: List<CodeSnippetItem> =
  listOf(
    CodeSnippetItem(
      id = "sn_ultrasonic",
      titleBn = "আল্ট্রাসনিক দূরত্ব মাপার ফাংশন",
      language = "Arduino C++",
      level = DifficultyLevel.BEGINNER,
      descriptionBn = "টাইমআউট প্রোটেকশনসহ নিরাপদ HC-SR04 রিডিং।",
      code =
        """
        float getDistanceCm(int trig, int echo) {
          digitalWrite(trig, LOW);
          delayMicroseconds(2);
          digitalWrite(trig, HIGH);
          delayMicroseconds(10);
          digitalWrite(trig, LOW);
          long us = pulseIn(echo, HIGH, 25000);
          return (us == 0) ? 999.0f : (us * 0.0343f) / 2.0f;
        }
        """.trimIndent(),
    ),
    CodeSnippetItem(
      id = "sn_motor_drive",
      titleBn = "ডিফারেনশিয়াল ড্রাইভ (L298N)",
      language = "Arduino C++",
      level = DifficultyLevel.INTERMEDIATE,
      descriptionBn = "এক ফাংশনে বাম ও ডান মোটরের গতি (-255 থেকে +255) নিয়ন্ত্রণ।",
      code =
        """
        void drive(int leftSpd, int rightSpd) {
          digitalWrite(IN1, leftSpd >= 0);
          digitalWrite(IN2, leftSpd < 0);
          analogWrite(ENA, constrain(abs(leftSpd), 0, 255));

          digitalWrite(IN3, rightSpd >= 0);
          digitalWrite(IN4, rightSpd < 0);
          analogWrite(ENB, constrain(abs(rightSpd), 0, 255));
        }
        """.trimIndent(),
    ),
    CodeSnippetItem(
      id = "sn_pid",
      titleBn = "লাইন ফলোয়ার PID কন্ট্রোলার",
      language = "Arduino C++",
      level = DifficultyLevel.ADVANCED,
      descriptionBn = "dt-সহ সম্পূর্ণ PID কারেকশন লুপ।",
      code =
        """
        float Kp = 2.4, Ki = 0.05, Kd = 1.2;
        float integral = 0, lastErr = 0;

        int pidControl(float error, float dt) {
          integral = constrain(integral + error * dt, -100, 100);
          float deriv = (error - lastErr) / dt;
          lastErr = error;
          return (int)(Kp * error + Ki * integral + Kd * deriv);
        }
        """.trimIndent(),
    ),
    CodeSnippetItem(
      id = "sn_ik",
      titleBn = "২-DOF Inverse Kinematics",
      language = "Arduino C++",
      level = DifficultyLevel.PRO,
      descriptionBn = "টার্গেট (x, y) থেকে দুই সার্ভো কোণ হিসাব।",
      code =
        """
        bool solveIK(float x, float y, float L1, float L2, float &t1, float &t2) {
          float r2 = x*x + y*y;
          float c2 = (r2 - L1*L1 - L2*L2) / (2.0 * L1 * L2);
          if (c2 < -1.0 || c2 > 1.0) return false;
          t2 = acos(c2);
          t1 = atan2(y, x) - atan2(L2 * sin(t2), L1 + L2 * cos(t2));
          t1 = degrees(t1);
          t2 = degrees(t2);
          return true;
        }
        """.trimIndent(),
    ),
    CodeSnippetItem(
      id = "sn_smoothing",
      titleBn = "সেন্সর নয়েজ ফিল্টার (EMA)",
      language = "Arduino C++",
      level = DifficultyLevel.INTERMEDIATE,
      descriptionBn = "Exponential Moving Average দিয়ে অস্থির রিডিং মসৃণ করুন।",
      code =
        """
        float smoothed = 0;
        float alpha = 0.2f; // 0.1 = খুব মসৃণ, 0.9 = দ্রুত

        float filterReading(float raw) {
          smoothed = alpha * raw + (1.0f - alpha) * smoothed;
          return smoothed;
        }
        """.trimIndent(),
    ),
    CodeSnippetItem(
      id = "sn_micropython_pwm",
      titleBn = "MicroPython সার্ভো কন্ট্রোল (ESP32)",
      language = "MicroPython",
      level = DifficultyLevel.ADVANCED,
      descriptionBn = "ESP32-তে MicroPython দিয়ে ৫০Hz PWM সার্ভো চালানো।",
      code =
        """
        from machine import Pin, PWM
        servo = PWM(Pin(18), freq=50)

        def set_angle(angle):
          # 0..180 deg -> ~26..128 duty (10-bit)
          duty = int(26 + (angle / 180) * 102)
          servo.duty(duty)
        """.trimIndent(),
    ),
    CodeSnippetItem(
      id = "sn_bt_hc05",
      titleBn = "Bluetooth (HC-05) রোবট কমান্ড",
      language = "Arduino C++",
      level = DifficultyLevel.INTERMEDIATE,
      descriptionBn = "ফোন থেকে F/B/L/R/S ক্যারেক্টার পাঠিয়ে রোবট চালানো।",
      code =
        """
        void handleBluetooth() {
          if (Serial.available()) {
            char cmd = Serial.read();
            if (cmd == 'F') drive(180, 180);
            else if (cmd == 'B') drive(-180, -180);
            else if (cmd == 'L') drive(-140, 140);
            else if (cmd == 'R') drive(140, -140);
            else drive(0, 0);
          }
        }
        """.trimIndent(),
    ),
    CodeSnippetItem(
      id = "sn_imu_filter",
      titleBn = "MPU6050 কমপ্লিমেন্টারি ফিল্টার",
      language = "Arduino C++",
      level = DifficultyLevel.PRO,
      descriptionBn = "অ্যাক্সিলোমিটার ও জাইরো মিলিয়ে স্থিতিশীল পিচ কোণ।",
      code =
        """
        float angle = 0.0f;
        float updateTilt(float gyroDegPerSec, float accelAngle, float dt) {
          angle = 0.98f * (angle + gyroDegPerSec * dt) + 0.02f * accelAngle;
          return angle;
        }
        """.trimIndent(),
    ),
    CodeSnippetItem(
      id = "sn_stepper",
      titleBn = "A4988 স্টেপার মোটর ঘূর্ণন",
      language = "Arduino C++",
      level = DifficultyLevel.INTERMEDIATE,
      descriptionBn = "নির্দিষ্ট সংখ্যক ধাপ (Steps) ও দিক দিয়ে ঘোরানো।",
      code =
        """
        void stepMotor(int steps, bool clockwise, int delayUs) {
          digitalWrite(DIR_PIN, clockwise ? HIGH : LOW);
          for (int i = 0; i < steps; i++) {
            digitalWrite(STEP_PIN, HIGH); delayMicroseconds(delayUs);
            digitalWrite(STEP_PIN, LOW);  delayMicroseconds(delayUs);
          }
        }
        """.trimIndent(),
    ),
    CodeSnippetItem(
      id = "sn_esp32_web",
      titleBn = "ESP32 Wi-Fi ওয়েব কন্ট্রোল স্টার্টার",
      language = "Arduino C++",
      level = DifficultyLevel.ADVANCED,
      descriptionBn = "ব্রাউজার দিয়ে রোবট চালানোর মিনিমাল WebServer রুট।",
      code =
        """
        #include <WiFi.h>
        #include <WebServer.h>
        WebServer server(80);

        void setupServer() {
          server.on("/forward", [](){ drive(190, 190); server.send(200, "text/plain", "OK"); });
          server.on("/stop",    [](){ drive(0, 0);     server.send(200, "text/plain", "STOP"); });
          server.begin();
        }
        """.trimIndent(),
    ),
    CodeSnippetItem(
      id = "sn_eeprom",
      titleBn = "ক্যালিব্রেশন মান সেভ (EEPROM)",
      language = "Arduino C++",
      level = DifficultyLevel.ADVANCED,
      descriptionBn = "পাওয়ার বন্ধ হলেও সেন্সর অফসেট মেমোরিতে ধরে রাখুন।",
      code =
        """
        #include <EEPROM.h>
        void saveOffset(float val) { EEPROM.put(0, val); }
        float loadOffset() {
          float v = 0; EEPROM.get(0, v);
          return isnan(v) ? 0.0f : v;
        }
        """.trimIndent(),
    ),
    CodeSnippetItem(
      id = "sn_encoder_odom",
      titleBn = "হুইল এনকোডার ওডোমেট্রি (cm)",
      language = "Arduino C++",
      level = DifficultyLevel.PRO,
      descriptionBn = "এনকোডার টিক গুনে রোবট কত সেমি সামনে গেল তা হিসাব।",
      code =
        """
        float ticksToCm(long ticks, float ppr, float wheelDiamCm) {
          float circumference = 3.14159f * wheelDiamCm;
          return (ticks / ppr) * circumference;
        }
        """.trimIndent(),
    ),
  )
