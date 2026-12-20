# ওয়ার্কস্পেস ও প্যাকেজ (ROS Workspace & Packages)

**সংজ্ঞা:** ROS কোড সাজানোর পদ্ধতি — **ওয়ার্কস্পেস** (কাজের জায়গা) ও **প্যাকেজ** (একক ইউনিট)।

## কাঠামো

```
ws/ (colcon workspace)
├── src/           ← সোর্স প্যাকেজ (git রিপো)
│   ├── my_robot_bringup/    (লঞ্চ + কনফিগ)
│   ├── my_robot_driver/     (হার্ডওয়্যার)
│   └── my_robot_perception/ (অ্যালগরিদম)
├── build/         ← বিল্ড (অস্থায়ী)
├── install/       ← ইনস্টল (চালানোর জন্য)
└── log/
```

## প্যাকেজ নকশা

| প্যাকেজ | দায়িত্ব |
|---|---|
| **bringup** | লঞ্চ ফাইল, প্যারামিটার YAML — সিস্টেম একত্র করা |
| driver | সেন্সর/মোটর ইন্টারফেস |
| অ্যালগরিদম | পারসেপশন/প্ল্যানিং/কন্ট্রোল |
| msgs/srvs | কাস্টম বার্তা |
| টেস্ট | ইউনিট/ইন্টিগ্রেশন টেস্ট |

**নীতি:** এক প্যাকেজ = এক দায়িত্ব। সব একসাথে নয়।

## দৈনন্দিন কমান্ড

```bash
colcon build --symlink-install      # বিল্ড
source install/setup.bash           # এনভায়রনমেন্ট
ros2 launch my_robot_bringup robot.launch.py
ros2 topic list / echo / hz        # যাচাই
ros2 node list / info
ros2 param get / set
ros2 bag record / play             # রেকর্ড/রিপ্লে
```

## প্রকৌশল বাস্তবতা

- **ডিপেন্ডেন্সি:** package.xml-এ স্পষ্ট; বহিরাগত লাইব্রেরি rosdep দিয়ে।
- **কনফিগ-ড্রিভেন:** হার্ডওয়্যার প্যারামিটার YAML-এ, কোডে নয় (এক কোড, বহু রোবোট)।
- **টেস্ট:** launch_testing + pytest — CI-তে ([../12-design-manufacturing/10-production.md](../12-design-manufacturing/10-production.md))।
- **ভার্সন কন্ট্রোল:** প্রতিটি প্যাকেজ git-এ; রিলিজ শাখা/ট্যাগ।
- **মনোরেপো vs বহু রিপো:** ছোট টিমে এক রিপো সহজ।

## সাধারণ ভুল

1. সব কোড এক প্যাকেজে (বিশাল ফাইল)।
2. source ভুলে যাওয়া (পুরনো ইনস্টল চলছে!)।
3. বিল্ড আর্টিফ্যাক্ট git-এ যোগ (install/build বাদ দাও)।

## ব্যবহার

প্রতিটি ROS প্রকল্পের দৈনন্দিন স্বাস্থ্যবিধি।

**পরবর্তী:** [04-navigation2.md](04-navigation2.md) · **পূর্ববর্তী:** [02-ros2-core.md](02-ros2-core.md)
