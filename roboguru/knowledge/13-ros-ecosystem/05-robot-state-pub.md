# রোবোট স্টেট পাবলিশার ও URDF (Robot State Publisher & URDF)

**সংজ্ঞা:** রোবোটের **মডেল** (URDF) + **বর্তমান অবস্থা** (joint states) → সব লিঙ্কের ফ্রেম (tf)। প্রতিটি ROS সিস্টেমের কাঠামো।

## URDF (Unified Robot Description Format)

XML-এ রোবোটের গঠন:

```xml
<robot name="my_bot">
  <link name="base_link">  <visual/>, <collision/>, <inertial/> </link>
  <joint name="wheel_l" type="continuous">
    <parent link="base_link"/> <child link="wheel_l_link"/>
    <origin xyz="0 0.15 0.032" rpy="0 0 0"/> <axis xyz="0 1 0"/>
  </joint>
</robot>
```

| ট্যাগ | কাজ |
|---|---|
| link | শক্ত অংশ (visual/collision/inertial) |
| joint | সংযোগ (fixed, revolute, prismatic, continuous) |
| **inertial** | ভর/COM/জড়তা — সিমে বাধ্যতামূলক (সঠিক না হলে অবাস্তব) |

**Xacro:** ম্যাক্রো/ভেরিয়েবল দিয়ে URDF তৈরি (দোহী হাত, রিপিটিটিভ অংশ)।

## নোড

| নোড | কাজ |
|---|---|
| **robot_state_publisher** | URDF + /joint_states → tf |
| joint_state_publisher | GUI/ডিফল্ট জয়েন্ট মান (টেস্ট) |
| ড্রাইভার | প্রকৃত জয়েন্ট অবস্থা (এনকোডার) |

## সম্পূর্ণ স্ট্যাক

```
সেন্সর/ড্রাইভার → /joint_states → robot_state_publisher → /tf → RViz, প্ল্যানার, কন্ট্রোলার
```

## প্রকৌশল বাস্তবতা

1. **collision সরল রাখো** (বক্স/সিলিন্ডার) — সংঘর্ষ পরীক্ষা দ্রুত; visual বিস্তারিত।
2. **inertial সঠিক হতে হবে** — সিমে ডাইনামিক্স ভুল হলে প্রথমে এটাই দেখো।
3. **নামকরণ সুসংগত:** base_link, tool0, sensor_frame — মান পালন করো।
4. **check_urdf / urdf_tutorial** দিয়ে যাচাই; RViz-এ দেখো।
5. **ট্রি গঠন:** এক রুট (base_link), সাইকেল নয় — ট্রি যাচাই করো।

## সাধারণ ভুল

1. joint origin ভুল (সিমে লিঙ্ক ভাসে)।
2. inertial বাদ (সিমে ব্যর্থ/অস্থির)।
3. সেন্সর ফ্রেমের অবস্থান ভুল (ডেটা অন্য জায়গায়)।

## ব্যবহার

সিম, প্ল্যানিং, ভিজ্যুয়ালাইজেশন — সব শুরু এখান থেকে।

**পরবর্তী:** [06-ros2-tooling.md](06-ros2-tooling.md) · **পূর্ববর্তী:** [04-navigation2.md](04-navigation2.md)
