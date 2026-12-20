import type { Lesson } from "./types";

export const levelSixLessons: Lesson[] = [
  {
    slug: "ros2-linux-basics",
    level: 6,
    order: 1,
    title: "Linux আর ROS 2: রোবটের অপারেটিং সিস্টেম",
    summary: "টার্মিনাল, প্যাকেজ আর ROS 2-এর চার মূল ধারণা — node, topic, service, action।",
    minutes: 12,
    kind: "theory",
    blocks: [
      {
        type: "p",
        text: "বড় রোবটে (রাস্পবেরি পাই, Jetson) চলে **Linux (Ubuntu)**। শুধু GUI ক্লিক নয়, টার্মিনালে কাজ করতে জানা দরকার। রোবটের বিভিন্ন অংশকে (ক্যামেরা, মোটর, পথ পরিকল্পনা) একসাথে কথা বলাতে ব্যবহৃত হয় **ROS 2** — একটি ওপেন-সোর্স রোবট মিডলওয়্যার।",
      },
      {
        type: "table",
        head: ["কমান্ড", "কাজ", "উদাহরণ"],
        rows: [
          ["ls, cd, pwd", "ফোল্ডার দেখা ও বদলানো", "cd ~/ros2_ws/src"],
          ["chmod +x", "স্ক্রিপ্ট চালানোর অনুমতি", "chmod +x my_node.py"],
          ["sudo apt install", "প্যাকেজ ইনস্টল", "sudo apt install ros-jazzy-desktop"],
          ["source install/setup.bash", "নতুন প্যাকেজ চেনানো", "প্রতিটি টার্মিনালে"],
          ["ros2 topic list", "সব টপিক দেখা", "কোন ডেটা বইছে"],
          ["ros2 topic echo /scan", "টপিকের ডেটা দেখা", "LiDAR-এর রিডিং"],
        ],
      },
      {
        type: "list",
        items: [
          "**Node** — একটি ছোট প্রোগ্রামের একক, একটি নির্দিষ্ট কাজ করে (যেমন ক্যামেরা ড্রাইভার)",
          "**Topic** — একমুখী বার্তার ধারা; publisher পাঠায়, subscriber শোনে (যেমন /cmd_vel, /scan, /odom)",
          "**Service** — প্রশ্ন-উত্তরের ডাক, একবারে একটি ফল (যেমন ম্যাপ সেভ করা)",
          "**Action** — দীর্ঘ কাজ যার অগ্রগতি আর বাতিলের সুযোগ আছে (যেমন “লক্ষ্যে যাও”)",
        ],
      },
      {
        type: "code",
        label: "টার্মিনাল: ROS 2 প্রস্তুতি ও কচ্ছপ পরীক্ষা",
        code: `# Ubuntu 24.04-এ ROS 2 Jazzy ইনস্টল (সংক্ষেপে)
sudo apt update && sudo apt install ros-jazzy-desktop
echo "source /opt/ros/jazzy/setup.bash" >> ~/.bashrc
source ~/.bashrc

# এক টার্মিনালে সিমুলেটর
ros2 run turtlesim turtlesim_node

# আরেক টার্মিনালে কমান্ড পাঠাও
ros2 topic pub --rate 1 /turtle1/cmd_vel geometry_msgs/msg/Twist \\
  "{linear: {x: 2.0}, angular: {z: 1.8}}"`,
      },
      {
        type: "callout",
        tone: "key",
        title: "কেন ROS 2?",
        text: "আগে প্রতিটি প্রজেক্টে নিজের যোগাযোগের কোড লিখতে হতো। ROS 2-তে ক্যামেরা, Nav2, MoveIt, SLAM-এর মতো প্রস্তুত প্যাকেজ প্লাগ-অ্যান্ড-প্লে: একটি প্যাকেজের আউটপুট টপিক অন্য প্যাকেজের ইনপুট। DDS মিডলওয়্যারের কারণে একই নেটওয়ার্কে একাধিক কম্পিউটারেও (রোবট + ল্যাপটপ) নোড কথা বলে।",
      },
      {
        type: "callout",
        tone: "tip",
        title: "শেখার ক্রম",
        text: "turtlesim → ros2 topic/service/action কমান্ড → নিজের প্রথম Python নোড → URDF রোবট মডেল → Gazebo সিমুলেশন → Nav2/SLAM। প্রতিটি ধাপে একটি ছোট লক্ষ্য ঠিক করে সেটি সম্পন্ন করো।",
      },
    ],
    quiz: [
      {
        id: "ro-1-1",
        question: "ROS 2-তে একমুখী ডেটার ধারাকে কী বলা হয়?",
        options: ["Service", "Topic", "Action", "Node"],
        answer: 1,
        explain: "Topic-এ publisher বার্তা পাঠায় আর subscriber শোনে; যেমন /cmd_vel-এ গতির কমান্ড।",
      },
      {
        id: "ro-1-2",
        question: "দীর্ঘ সময়ের কাজ যার অগ্রগতি জানা যায় আর মাঝপথে বাতিল করা যায়, তার জন্য কোনটি?",
        options: ["Topic", "Service", "Action", "Parameter"],
        answer: 2,
        explain: "Action দীর্ঘ কাজের জন্য: লক্ষ্য পাঠানো, feedback পাওয়া, ফলাফল আর বাতিল — তিনটিই সম্ভব।",
      },
    ],
  },
  {
    slug: "ros2-nodes-topics",
    level: 6,
    order: 2,
    title: "নিজের প্রথম ROS 2 নোড, TF2 আর URDF",
    summary: "Python-এ subscriber নোড লেখা, রোবটের অংশগুলোর গাছ (TF) আর URDF মডেল।",
    minutes: 14,
    kind: "theory",
    blocks: [
      {
        type: "p",
        text: "একটি ROS 2 নোড আসলে সাধারণ Python প্রোগ্রাম, শুধু `rclpy` লাইব্রেরি দিয়ে ROS-এর সাথে যুক্ত। নিচে একটি **subscriber নোড** যা `/cmd_vel` শুনে মোটরের কমান্ডে বদলায় — রোবটের সবচেয়ে দরকারি সেতু।",
      },
      {
        type: "code",
        label: "Python: /cmd_vel শোনা নোড",
        code: `import rclpy
from rclpy.node import Node
from geometry_msgs.msg import Twist

class CmdVelBridge(Node):
    def __init__(self):
        super().__init__("cmd_vel_bridge")
        self.create_subscription(Twist, "/cmd_vel", self.on_cmd, 10)

    def on_cmd(self, msg: Twist):
        v = msg.linear.x          # মি/সে
        w = msg.angular.z         # রেডিয়ান/সে
        left = v - w * 0.22       # wheelbase/2 = 0.22 মি
        right = v + w * 0.22
        self.get_logger().info(f"motors: {left:.2f}, {right:.2f}")

def main():
    rclpy.init()
    node = CmdVelBridge()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()

if __name__ == "__main__":
    main()`,
      },
      {
        type: "p",
        text: "নোডগুলোকে একসাথে চালু করতে **launch ফাইল** (Python) ব্যবহার করা হয়। আর রোবটের প্রতিটি অংশের অবস্থান (চাকা, ক্যামেরা, LiDAR, বেস) জানাতে লাগে **URDF** মডেল আর **TF2** — গাছের মতো সাজানো স্থানাঙ্কের সম্পর্ক: `map → odom → base_link → laser`।",
      },
      {
        type: "list",
        items: [
          "**package.xml + setup.py** — প্যাকেজের নাম, নির্ভরতা আর Python এন্ট্রি পয়েন্ট",
          "`colcon build --symlink-install` — ওয়ার্কস্পেস বিল্ড; এরপর `source install/setup.bash`",
          "**URDF**: লিংক (ভর, জড়তা, জ্যামিতি, রং) আর জয়েন্ট (ধরন, অক্ষ, সীমা)",
          "**robot_state_publisher** — URDF পড়ে TF প্রকাশ করে; `joint_state_publisher` জয়েন্টের কোণ দেয়",
          "**static_transform_publisher** — স্থির সম্পর্ক যেমন base_link → laser",
        ],
      },
      {
        type: "code",
        label: "URDF-এর একটি অংশ: চাকা",
        code: `<link name="left_wheel">
  <visual>
    <geometry><cylinder radius="0.035" length="0.02"/></geometry>
  </visual>
  <collision>
    <geometry><cylinder radius="0.035" length="0.02"/></geometry>
  </collision>
  <inertial><mass value="0.05"/></inertial>
</link>

<joint name="left_wheel_joint" type="continuous">
  <parent link="base_link"/>
  <child link="left_wheel"/>
  <origin xyz="0.0 0.12 0.035" rpy="-1.5708 0 0"/>
  <axis xyz="0 1 0"/>
</joint>`,
      },
      {
        type: "callout",
        tone: "warn",
        title: "TF ভুলের সবচেয়ে সাধারণ কারণ",
        text: "URDF-এ চাকার অক্ষ (axis) বা origin ভুল দিকে থাকলে RViz-এ চাকা ঘোরার বদলে দোলে। মাপগুলো আসল চ্যাসিসের সাথে মিলিয়ে দেখো, আর RViz-এ robot_state_publisher চালিয়ে যাচাই করো।",
      },
      {
        type: "callout",
        tone: "tip",
        title: "RViz2 ও rqt_graph",
        text: "RViz2-তে URDF চালিয়ে TF দেখার পাশাপাশি `rqt_graph` দিয়ে কোন নোড কোন টপিকে যুক্ত তা ছবিতে দেখা যায় — ডিবাগিংয়ে খুব কাজে দেয়।",
      },
    ],
    quiz: [
      {
        id: "ro-2-1",
        question: "মোবাইল রোবটে TF2 গাছের সঠিক ক্রম কোনটি?",
        options: [
          "laser → map → odom → base_link",
          "map → odom → base_link → laser",
          "base_link → map → laser → odom",
          "odom → laser → map → base_link",
        ],
        answer: 1,
        explain: "মানচিত্রে রোবটের আনুমানিক অবস্থান odom, তার ভেতরে রোবটের দেহ base_link, তার সাথে সেন্সর laser — এটাই স্বাভাবিক গাছ।",
      },
      {
        id: "ro-2-2",
        question: "Twist বার্তায় linear.x আর angular.z কী নির্দেশ করে?",
        options: [
          "সামনের গতি আর ঘোরার হার",
          "চাকার টর্ক আর ভোল্টেজ",
          "ক্যামেরার রেজোলিউশন",
          "ব্যাটারির শতাংশ",
        ],
        answer: 0,
        explain: "linear.x সামনে-পেছনের গতি (মি/সে) আর angular.z উল্লম্ব অক্ষে ঘোরার হার (রেডিয়ান/সে)।",
      },
    ],
  },
  {
    slug: "ros2-nav2-slam",
    level: 6,
    order: 3,
    title: "প্রজেক্ট: Nav2, SLAM আর সিমুলেশন দিয়ে স্বয়ংক্রিয় AMR",
    summary: "নিজের URDF রোবটকে Gazebo-তে নামিয়ে SLAM দিয়ে ম্যাপ বানানো আর Nav2 দিয়ে লক্ষ্যে পাঠানো।",
    minutes: 18,
    kind: "theory",
    blocks: [
      {
        type: "p",
        text: "এবারের প্রজেক্টে স্তর ১–৫-এর সবকিছু একসাথে: URDF চেসিস + দুই চাকা + LiDAR, সিমুলেটরে (Gazebo) চলা, SLAM দিয়ে ম্যাপ তৈরি, আর **Nav2** দিয়ে “এই বিন্দুতে যাও” কমান্ড — সব ROS 2-তে।",
      },
      {
        type: "steps",
        items: [
          { title: "রোবট মডেল", text: "একটি diff-drive URDF বানাও (চাকা, ক্যাস্টার, LiDAR, IMU), `ros2_control` দিয়ে চাকা চালানোর প্লাগইন যোগ করো।" },
          { title: "সিমুলেশন সেটআপ", text: "Gazebo-তে একটি ছোট ঘর (কয়েকটি দেয়াল আর বাধা) বসিয়ে রোবট স্পন করো; `ros_gz_bridge` দিয়ে /scan, /odom, /cmd_vel সেতু বানাও।" },
          { title: "SLAM দিয়ে ম্যাপ", text: "`slam_toolbox` চালাও, রোবটকে হাতে (teleop) ঘুরিয়ে পুরো ঘর ঢেকে দাও, তারপর `ros2 run nav2_map_server map_saver_cli -f my_map` দিয়ে ম্যাপ সেভ করো।" },
          { title: "Nav2 কনফিগার", text: "map_server, AMCL (localization), planner_server (global path), controller_server (DWB), behavior_server — প্যারামিটার ফাইল তৈরি করো।" },
          { title: "লক্ষ্যে পাঠাও", text: "RViz2-তে “2D Goal Pose” ক্লিক করো (অথবা `NavigateToPose` action কল করো) — রোবট বাধা এড়িয়ে লক্ষ্যে পৌঁছাবে।" },
        ],
      },
      {
        type: "table",
        head: ["Nav2 অংশ", "কাজ", "মূল দক্ষতা"],
        rows: [
          ["AMCL", "ম্যাপে রোবটের অবস্থান অনুমান (particle filter)", "localization"],
          ["planner_server", "বিশ্ব ম্যাপে পথ (A*/Smac)", "global planning"],
          ["controller_server", "স্থানীয়ভাবে বাধা এড়িয়ে পথ অনুসরণ (DWB/MPPI)", "local control"],
          ["behavior_server", "আটকে গেলে ঘোরা, পিছিয়ে আসা, পুনরুদ্ধার", "recovery"],
          ["slam_toolbox", "অনলাইনে ম্যাপ বানানো (SLAM)", "mapping"],
        ],
      },
      {
        type: "callout",
        tone: "key",
        title: "Nav2 “ভালো” হলে বুঝবে কীভাবে?",
        text: "লক্ষ্যে পৌঁছানোই শেষ কথা নয়: পথ মসৃণ নাকি ঝাঁকুনিপূর্ণ, দরজা বা কোণা ঘেঁষে না গিয়ে নিরাপদ দূরত্ব রাখে কি না, আটকে পড়লে নিজে থেকে পুনরুদ্ধার করে কি না, আর একই কমান্ডে বারবার একরকম ফল দেয় কি না।",
      },
      {
        type: "callout",
        tone: "warn",
        title: "সিমুলেশন আর বাস্তবের ফারাক",
        text: "সিমুলেশনেই চাকার স্লিপ, সেন্সরের নয়েজ আর দেরি (latency) অল্প-অল্প বাড়িয়ে দেখো। বাস্তব রোবটে শেষ ধাপ সবসময় আলাদা: বাস্তব দেয়ালে AMCL, ব্যাটারি ভোল্টেজ আর মেঝের ঘর্ষণ — সিমুলেশন পাস করা মানেই বাস্তবে পাস নয়।",
      },
    ],
    quiz: [
      {
        id: "ro-3-1",
        question: "Nav2-তে AMCL কোন কাজ করে?",
        options: [
          "মোটরের গতি নিয়ন্ত্রণ",
          "বানানো ম্যাপে রোবটের অবস্থান অনুমান",
          "ক্যামেরার ছবি সংরক্ষণ",
          "ম্যাপ সেভ করা",
        ],
        answer: 1,
        explain: "AMCL (Adaptive Monte Carlo Localization) LiDAR আর ওডোমেট্রি মিলিয়ে ম্যাপে রোবটের অবস্থান (x, y, θ) অনুমান করে।",
      },
      {
        id: "ro-3-2",
        question: "SLAM দিয়ে ম্যাপ বানানোর সময় সবার আগে কী দরকার?",
        options: [
          "আগে থেকে বানানো নিখুঁত ম্যাপ",
          "রোবটকে চালিয়ে (teleop) পুরো এলাকা ঢেকে সেন্সরের ডেটা সংগ্রহ",
          "শুধু ব্যাটারি চার্জ",
          "ইন্টারনেট সংযোগ",
        ],
        answer: 1,
        explain: "SLAM ম্যাপ আর অবস্থান একসাথে বানায়; রোবট যত জায়গা ঘুরে সেন্সর দিয়ে দেখে তত ম্যাপ সম্পূর্ণ হয়।",
      },
    ],
  },
];
