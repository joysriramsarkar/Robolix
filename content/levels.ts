export interface LevelOutline {
  id: number;
  title: string;
  tagline: string;
  duration: string;
  status: "open" | "soon";
  topics: string[];
  project: string;
  hardware: string;
}

export const levels: LevelOutline[] = [
  {
    id: 0,
    title: "ভিত্তি",
    tagline: "রোবটের ভাষা: গণিত, গতি আর প্রথম কোড",
    duration: "৩–৪ সপ্তাহ",
    status: "open",
    topics: [
      "সেন্সর–চিন্তা–কাজের চক্র",
      "ভেক্টর ও দিক",
      "ত্রিকোণমিতি ও কোণ",
      "গতি, ঘূর্ণন ও টর্ক",
      "Python বেসিক",
    ],
    project: "সিমুলেটরে চলা প্রথম লাইন ফলোয়ার রোবট",
    hardware: "কোনো হার্ডওয়্যার লাগবে না — ফোন বা কম্পিউটারই যথেষ্ট",
  },
  {
    id: 1,
    title: "ইলেকট্রনিক্স",
    tagline: "বিদ্যুৎকে বশে আনা: সার্কিট, সেন্সর, মোটর",
    duration: "৪ সপ্তাহ",
    status: "open",
    topics: [
      "ভোল্টেজ, কারেন্ট, রেজিস্ট্যান্স",
      "ওহমের সূত্র",
      "ব্রেডবোর্ড ও সোল্ডারিং",
      "মোটর ড্রাইভার ও PWM",
      "LED, রেজিস্টর, ট্রানজিস্টর",
      "মাল্টিমিটার ও নিরাপত্তা",
    ],
    project: "ব্রেডবোর্ডে দুই চাকার মোটর চালানো",
    hardware: "স্টার্টার কিট: Arduino Uno, L298N, দুই মোটর, সেন্সর, ব্রেডবোর্ড",
  },
  {
    id: 2,
    title: "মাইক্রোকন্ট্রোলার",
    tagline: "রোবটের মস্তিষ্ক: Arduino থেকে ESP32",
    duration: "৫ সপ্তাহ",
    status: "open",
    topics: [
      "GPIO, ADC, PWM",
      "I2C, SPI, UART",
      "টাইমার ও ইন্টারাপ্ট",
      "FreeRTOS বেসিক",
      "C/C++ প্যাটার্ন",
    ],
    project: "বাধা এড়িয়ে চলা রোবট + WiFi নিয়ন্ত্রণ",
    hardware: "ESP32, MPU6050, আল্ট্রাসনিক সেন্সর, সার্ভো",
  },
  {
    id: 3,
    title: "মেকানিক্স ও অ্যাকচুয়েশন",
    tagline: "শরীর ও পেশি: গিয়ার, চাকা, রোবট আর্ম",
    duration: "৫ সপ্তাহ",
    status: "open",
    topics: [
      "গিয়ার ও টর্ক হিসাব",
      "চ্যাসিস ডিজাইন",
      "3D প্রিন্টিং ও CAD",
      "সার্ভো ও স্টেপার",
      "BLDC ও ESC",
      "ফরওয়ার্ড/ইনভার্স কাইনেমেটিক্স",
    ],
    project: "৩-DOF রোবট আর্ম",
    hardware: "সার্ভো, স্টেপার মোটর, 3D প্রিন্টার বা প্রিন্টিং সার্ভিস",
  },
  {
    id: 4,
    title: "রোবট কন্ট্রোল",
    tagline: "রোবটকে স্থির ও দ্রুত রাখা: PID ও সেন্সর ফিউশন",
    duration: "৫ সপ্তাহ",
    status: "open",
    topics: [
      "খোলা বনাম বন্ধ লুপ",
      "PID কন্ট্রোলার",
      "এনকোডার ও ওডোমেট্রি",
      "IMU ফিউশন",
      "ডিফারেন্সিয়াল ড্রাইভ",
      "Kalman ফিল্টার",
    ],
    project: "PID লাইন ফলোয়ার ও ব্যালান্সিং রোবট",
    hardware: "এনকোডার মোটর, MPU6050, দ্রুতগতির চ্যাসিস",
  },
  {
    id: 5,
    title: "অ্যালগরিদম ও নেভিগেশন",
    tagline: "পথ খোঁজা শেখা: ম্যাপ, প্ল্যানিং, ভিশন",
    duration: "৫ সপ্তাহ",
    status: "open",
    topics: [
      "BFS, DFS, Dijkstra, A*",
      "গ্রিড ম্যাপ ও প্ল্যানিং",
      "লোকালাইজেশন",
      "SLAM-এর ভিত্তি",
      "OpenCV ও ক্যামেরা ক্যালিব্রেশন",
    ],
    project: "গোলকধাঁধা সমাধানকারী ও অবজেক্ট ট্র্যাকিং রোবট",
    hardware: "ক্যামেরা (ফোনের ক্যামেরাও চলবে), রাস্পবেরি পাই (ঐচ্ছিক)",
  },
  {
    id: 6,
    title: "রোবটিক্স সফটওয়্যার",
    tagline: "প্রফেশনাল টুলবক্স: Linux, ROS 2, সিমুলেশন",
    duration: "৬ সপ্তাহ",
    status: "open",
    topics: [
      "Linux কমান্ড লাইন",
      "ROS 2 নোড, টপিক, সার্ভিস",
      "TF2 ও URDF",
      "Gazebo / Isaac Sim",
      "NAV2 ও MoveIt 2",
    ],
    project: "সিমুলেশনে NAV2 নেভিগেশন ও MoveIt আর্ম প্ল্যানিং",
    hardware: "যেকোনো কম্পিউটার (Ubuntu ডকারে); পরে রাস্পবেরি পাই",
  },
  {
    id: 7,
    title: "বুদ্ধিমত্তা",
    tagline: "রোবটের চোখ ও বুদ্ধি: পারসেপশন, RL, SLAM",
    duration: "৬ সপ্তাহ",
    status: "open",
    topics: [
      "সেন্সর ফিউশন: EKF, UKF",
      "কম্পিউটার ভিশন ও YOLO",
      "রিইনফোর্সমেন্ট লার্নিং দিয়ে কন্ট্রোল",
      "VSLAM ও ORB-SLAM3",
      "সিম-টু-রিয়েল",
    ],
    project: "ক্যামেরা দেখে বস্তু তোলা আর্ম ও RL-নিয়ন্ত্রিত ব্যালান্সিং রোবট",
    hardware: "GPU (বা ক্লাউড), ডেপথ ক্যামেরা, Jetson (ঐচ্ছিক)",
  },
  {
    id: 8,
    title: "বিশ্বমান",
    tagline: "পূর্ণাঙ্গ সিস্টেম, প্রতিযোগিতা ও পোর্টফোলিও",
    duration: "চলমান",
    status: "open",
    topics: [
      "অটোনমাস মোবাইল রোবট",
      "৬-DOF আর্ম ও ম্যানিপুলেশন",
      "কোয়াড্রুপেড বা ড্রোন",
      "রিসার্চ পেপার ও রিপ্রোডাকশন",
      "রোবট প্রতিযোগিতা",
      "ওপেন সোর্স কন্ট্রিবিউশন",
    ],
    project: "একাধিক পূর্ণাঙ্গ রোবট + যাচাইযোগ্য সার্টিফিকেট",
    hardware: "প্রজেক্ট অনুযায়ী: Jetson, LiDAR, 3D প্রিন্টার, সার্ভো",
  },
];

export function getLevel(id: number): LevelOutline | undefined {
  return levels.find((level) => level.id === id);
}

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export function toBn(value: number | string): string {
  return String(value).replace(/\d/g, (digit) => BN_DIGITS[Number(digit)]);
}
