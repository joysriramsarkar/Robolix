import type { Lesson } from "./types";

export const levelTwoLessons: Lesson[] = [
  {
    slug: "mcu-gpio-adc-pwm",
    level: 2,
    order: 1,
    title: "মাইক্রোকন্ট্রোলারের ইন্দ্রিয়: GPIO, ADC আর PWM",
    summary: "ডিজিটাল আর অ্যানালগ দুনিয়ার সেতু — পিন পড়া, লেখা আর সেন্সরের মান মাপা।",
    minutes: 10,
    kind: "theory",
    blocks: [
      {
        type: "p",
        text: "**মাইক্রোকন্ট্রোলার** (Arduino-র ATmega328P, ESP32-এর Tensilica কোর) ভেতরে একটি ছোট কম্পিউটার — প্রসেসর, মেমরি আর পিন। বাইরের দুনিয়ার সাথে কথা বলে তিনটি দরজা দিয়ে: **GPIO**, **ADC** আর **PWM**।",
      },
      {
        type: "list",
        items: [
          "**GPIO** — একটি পিন HIGH (প্রায় ৩.৩V/৫V) বা LOW (০V) করা বা পড়া। বাটন, LED, রিলে, ট্রিগার পিন — সব এখানেই।",
          "**ADC** — অ্যানালগ ভোল্টেজকে সংখ্যায় বদলায়। Arduino Uno: ১০ বিট (০–১০২৩), রেফারেন্স ৫V। ESP32: সাধারণত ১২ বিট (০–৪০৯৫), রেঞ্জ প্রায় ০–৩.৩V।",
          "**PWM** — দ্রুত HIGH/LOW পাল্টে গড় ভোল্টেজ নিয়ন্ত্রণ; মোটরের গতি আর সার্ভোর কোণ এভাবেই।",
        ],
      },
      {
        type: "formula",
        label: "ADC থেকে ভোল্টেজ",
        expr: "V = (reading / reading_max) × V_ref",
        note: "Uno-তে reading = 512 হলে V = (512/1023) × 5 ≈ 2.50V।",
      },
      {
        type: "code",
        label: "Arduino: পিন পড়া আর PWM লেখা",
        code: `const int BUTTON = 2;
const int MOTOR_PWM = 9;

void setup() {
  pinMode(BUTTON, INPUT_PULLUP);   // বাটন চাপলে LOW
  pinMode(MOTOR_PWM, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int b = digitalRead(BUTTON);
  int sensor = analogRead(A0);      // 0..1023
  float volts = sensor * 5.0 / 1023.0;
  int speed = (b == LOW) ? 200 : 0;
  analogWrite(MOTOR_PWM, speed);    // 0..255
  Serial.print("ভোল্টেজ: ");
  Serial.println(volts, 2);
  delay(20);
}`,
      },
      {
        type: "callout",
        tone: "warn",
        title: "৩.৩V আর ৫V মেশিও না",
        text: "ESP32-এর পিন ৩.৩V সহ্য করে না — ৫V সেন্সরের আউটপুট ভোল্টেজ ডিভাইডার বা লেভেল শিফটার দিয়ে নামাও। মোটরের মতো ভারী লোড সরাসরি পিনে নয়, ড্রাইভারের মাধ্যমে।",
      },
    ],
    quiz: [
      {
        id: "mc-1-1",
        question: "ESP32-এর ১২ বিট ADC-তে রিডিং ২০৪৮ হলে ৩.৩V রেফারেন্সে ভোল্টেজ কত?",
        options: ["১.৬৫V", "৩.৩V", "০.৮V", "২.০V"],
        answer: 0,
        explain: "V = (২০৪৮ / ৪০৯৫) × ৩.৩ ≈ ১.৬৫V।",
      },
      {
        id: "mc-1-2",
        question: "INPUT_PULLUP দিয়ে বাটন লাগালে চাপা অবস্থায় পিনে কী পড়া যায়?",
        options: ["HIGH", "LOW", "অ্যানালগ মান", "কিছুই না"],
        answer: 1,
        explain: "বাটন পিনকে GND-তে নামিয়ে দেয়, তাই চাপলে LOW পড়া যায়।",
      },
    ],
  },
  {
    slug: "mcu-communication",
    level: 2,
    order: 2,
    title: "কথা বলার তিনটি পথ: UART, I2C আর SPI",
    summary: "সেন্সর আর মডিউলের সাথে মাইক্রোকন্ট্রোলারের যোগাযোগ — কোনটি কখন, কীভাবে তার জোড়া লাগে।",
    minutes: 10,
    kind: "theory",
    blocks: [
      {
        type: "p",
        text: "রোবটে MPU6050 (IMU), আল্ট্রাসনিক সেন্সর, ডিসপ্লে, SD কার্ড — সবাইকে মাইক্রোকন্ট্রোলারের সাথে কথা বলতে হয়। তিনটি প্রচলিত প্রোটোকল আছে; প্রতিটির গতি, তারের সংখ্যা আর দূরত্বের আলাদা সামর্থ্য।",
      },
      {
        type: "table",
        head: ["প্রোটোকল", "তার", "গতি", "একসাথে কত ডিভাইস", "সাধারণ ব্যবহার"],
        rows: [
          ["UART", "TX, RX (২টি)", "৯৬০০–১১৫২০০ baud+", "২টি (পয়েন্ট-টু-পয়েন্ট)", "ESP32/রাস্পবেরি পাই, GPS, Bluetooth মডিউল"],
          ["I2C", "SDA, SCL (২টি, পুল-আপসহ)", "১০০–৪০০ kHz", "ঠিকানা দিয়ে ১০০+ (একই বাসে)", "MPU6050, OLED, ToF সেন্সর"],
          ["SPI", "MOSI, MISO, SCK, CS (৪টি+)", "কয়েক MHz পর্যন্ত", "প্রতি ডিভাইসে আলাদা CS পিন", "SD কার্ড, দ্রুত IMU, RF মডিউল"],
        ],
      },
      {
        type: "steps",
        items: [
          { title: "GND আগে", text: "যেকোনো প্রোটোকলে দুই বোর্ডের GND অবশ্যই যুক্ত থাকবে — এটাই সব সিগন্যালের ভিত্তি।" },
          { title: "লেভেল মেলাও", text: "৩.৩V আর ৫V লজিক একসাথে জুড়লে লেভেল শিফটার লাগাও।" },
          { title: "ঠিকানা নিশ্চিত করো", text: "I2C ডিভাইসে ঠিকানা ঠিক করতে AD0 পিন HIGH/LOW করা হয়। একই বাসে দুইটি ডিভাইসের একই ঠিকানা থাকা যাবে না।" },
          { title: "স্ক্যান করে দেখো", text: "I2C বাসে কোন কোন ডিভাইস আছে তা একটি ছোট স্কেচ দিয়ে ০x০৮ থেকে ০x৭৭ পর্যন্ত স্ক্যান করে দেখা যায়।" },
        ],
      },
      {
        type: "code",
        label: "ESP32: I2C দিয়ে MPU6050 পড়া (ধারণা)",
        code: `#include <Wire.h>

void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22);          // SDA=21, SCL=22
}

void loop() {
  Wire.beginTransmission(0x68); // MPU6050-এর ঠিকানা
  Wire.write(0x3B);             // ACCEL_XOUT_H রেজিস্টর
  Wire.endTransmission(false);
  Wire.requestFrom(0x68, 6);
  int16_t ax = (Wire.read() << 8) | Wire.read();
  Serial.println(ax / 16384.0, 3); // g এককে
  delay(50);
}`,
      },
      {
        type: "callout",
        tone: "tip",
        title: "হার্ডওয়্যার I2C/SPI বনাম সফটওয়্যার",
        text: "হার্ডওয়্যার পেরিফেরাল দ্রুত ও নির্ভরযোগ্য — পিন DAL/ESP32 ডেটাশিটে আগে দেখে নাও। ব্যস্ত প্রজেক্টে সফটওয়্যার I2C (Bit-bang) ধীর ও সেন্সিটিভ।",
      },
    ],
    quiz: [
      {
        id: "mc-2-1",
        question: "একই বাসে চারটি সেন্সর জুড়তে সবচেয়ে কম তার লাগে কোন প্রোটোকলে?",
        options: ["UART", "I2C", "শুধু PWM", "ADC"],
        answer: 1,
        explain: "I2C-তে SDA আর SCL — মাত্র দুইটি তারে ঠিকানা দিয়ে অনেক ডিভাইস জোড়া যায়।",
      },
      {
        id: "mc-2-2",
        question: "I2C বাসে দুইটি ডিভাইসের একই ঠিকানা থাকলে কী হবে?",
        options: ["দুইটিই ঠিকঠাক কাজ করবে", "ডেটা নষ্ট হবে, ঠিকানা বদলাতে হবে", "গতি দ্বিগুণ হবে", "কোনো সমস্যা নেই যদি ভোল্টেজ এক হয়"],
        answer: 1,
        explain: "একই ঠিকানায় দুই ডিভাইস উত্তর দিলে I2C ডেটা সংঘর্ষ হয়; AD0 পিন দিয়ে বা আলাদা বাসে সরিয়ে ঠিকানা বদলাতে হয়।",
      },
    ],
  },
  {
    slug: "mcu-esp32-project",
    level: 2,
    order: 3,
    title: "প্রজেক্ট: ESP32 দিয়ে বাধা এড়ানো রোবট ও WiFi নিয়ন্ত্রণ",
    summary: "আল্ট্রাসনিক দূরত্ব মাপা, সার্ভো দিয়ে পথ দেখা, FreeRTOS টাস্ক আর ওয়েবে কন্ট্রোল প্যানেল — একসাথে।",
    minutes: 14,
    kind: "theory",
    blocks: [
      {
        type: "p",
        text: "এই প্রজেক্টে স্তর ১-এর দুই-চাকা রোবটের সাথে যোগ হবে **চোখ** (আল্ট্রাসনিক সেন্সর), **ঘাড়** (সার্ভো), আর **মস্তিষ্কের একাধিক কাজ একসাথে** (FreeRTOS টাস্ক) — সাথে WiFi দিয়ে ব্রাউজার থেকে নিয়ন্ত্রণ।",
      },
      {
        type: "list",
        items: [
          "**আল্ট্রাসনিক (HC-SR04)**: TRIG-এ ১০ µs HIGH দিলে ECHO HIGH থাকে যত সময় লাগে — দূরত্ব = (সময় × 343 m/s) / ২",
          "**সার্ভো (SG90)**: ৫০ Hz PWM, পালস ১–২ ms → কোণ ০°–১৮০°; ১.৫ ms ≈ ৯০°",
          "**মোটর**: L298N/TB6612 চালিত, PWM দিয়ে গতি",
          "**ESP32 WiFi**: একই রাউটারে ফোন/কম্পিউটার থেকে ব্রাউজারে কন্ট্রোল পেজ খোলে",
        ],
      },
      {
        type: "formula",
        label: "আল্ট্রাসনিক দূরত্ব",
        expr: "d (cm) = echo_time_µs × 0.0343 / 2",
        note: "২০°C-তে শব্দের গতি ~343 m/s = 0.0343 cm/µs। ECHO ১০০০ µs HIGH থাকলে দূরত্ব ≈ ১৭ cm।",
      },
      {
        type: "steps",
        items: [
          { title: "দূরত্বের টাস্ক", text: "প্রতি ৫০ ms-এ সামনের দূরত্ব মাপো আর একটি shared ভেরিয়েবলে রাখো।" },
          { title: "চিন্তার টাস্ক", text: "বাধা ২৫ cm-এর কম হলে থামো; সার্ভো বাঁয়ে-ডানে ঘুরিয়ে দুপাশের ফাঁক মেপে যে দিকে বেশি ফাঁক সে দিকে ঘোরো।" },
          { title: "চালনার টাস্ক", text: "মোটরের লক্ষ্য গতি PWM-এ বদলাও, দুই চাকার পার্থক্য দিয়ে ঘোরাও।" },
          { title: "WiFi ওয়েব পেজ", text: "ESP32 একটি ছোট HTTP সার্ভার চালায়: GET /forward, /left, /right, /stop — ব্রাউজারে বাটন চাপলেই কমান্ড পৌঁছায়।" },
        ],
      },
      {
        type: "code",
        label: "ESP32: এক নজরে দূরত্ব মাপা",
        code: `const int TRIG = 5, ECHO = 18;

float readDistanceCm() {
  digitalWrite(TRIG, LOW);  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  unsigned long us = pulseIn(ECHO, HIGH, 25000); // 25 ms টাইমআউট
  return us * 0.0343 / 2.0;
}`,
      },
      {
        type: "callout",
        tone: "key",
        title: "কেন FreeRTOS টাস্ক?",
        text: "সেন্সর মাপা, মোটর চালানো আর WiFi পরিবেশন আলাদা টাস্কে রাখলে একটি আটকে গেলেও বাকিরা চলে। টাস্কের মধ্যে ডেটা দাও-নাও vTaskDelay আর ছোট shared state দিয়ে — delay()-নির্ভর বড় লুপ WiFi সার্ভারকে আটকে দেয়।",
      },
      {
        type: "callout",
        tone: "warn",
        title: "শক্তি আর ভোল্টেজ",
        text: "সার্ভো আর দুই মোটর একসাথে চললে কারেন্টের চাহিদা বাড়ে — আলাদা ব্যাটারি বা BEC ব্যবহার করো, আর ESP32-এর ৫V রেল নোইজি হলে আলাদা করে নাও।",
      },
    ],
    quiz: [
      {
        id: "mc-3-1",
        question: "ECHO পিন ১০০০ µs HIGH থাকলে বস্তুর দূরত্ব প্রায় কত?",
        options: ["৩৪ cm", "১৭ cm", "১০ cm", "৬৮ cm"],
        answer: 1,
        explain: "d = ১০০০ × ০.০৩৪৩ / ২ ≈ ১৭.২ cm — শব্দ যাওয়া-আসায় দুইবার পথ পাড়ি দেয়।",
      },
      {
        id: "mc-3-2",
        question: "সার্ভোকে ৯০° কোণে রাখতে PWM পালস কত হতে হবে?",
        options: ["০.৫ ms", "১.৫ ms", "২.৫ ms", "৫ ms"],
        answer: 1,
        explain: "সাধারণ সার্ভোতে ১ ms = ০°, ১.৫ ms = ৯০°, ২ ms = ১৮০°।",
      },
    ],
  },
];
