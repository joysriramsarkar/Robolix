# গুরুত্বপূর্ণ পেপার (Key Papers)

রোবোটিক্সের মোড় ঘোরানো গবেষণা — পড়ার তালিকা।

## ক্লাসিক

| পেপার | এলাকা |
|---|---|
| Shannon (1948) — A Mathematical Theory of Communication | তথ্য |
| Kalman (1960) — A New Approach to Linear Filtering | ফিল্টার |
| RRT (LaValle 1998) — Rapidly-exploring Random Trees | প্ল্যানিং |
| SLAM ভিত্তি (Smith, Cheeseman 1986/90) | SLAM |
| Rapidly-exploring Random Trees (উপরে) + PRM (Kavraki 1996) | প্ল্যানিং |

## সেন্সর/SLAM

| পেপার | অবদান |
|---|---|
| FastSLAM (Montemerlo 2002) | পার্টিকেল SLAM |
| ORB-SLAM (Mur-Artal 2015) | ভিজ্যুয়াল SLAM স্ট্যান্ডার্ড |
| LOAM (Zhang & Singh 2014) | LiDAR ওডোমেট্রি/SLAM |
| VINS-Mono (Qin 2018) | ভিজ্যুয়াল-ইনারশিয়াল |

## কন্ট্রোল/শেখা

| পেপার | অবদান |
|---|---|
| DDP/iLQR | ট্রাজেক্টরি অপটিমাইজেশন |
| TRPO/PPO (Schulman) | স্থিতিশীল RL |
| DQN (Mnih 2015), AlphaGo (Silver 2016) | ডিপ RL |
| GAIL (Ho & Ermon 2016) | ইমিটেশন লার্নিং |

## আধুনিক (২০২০-এর দশক)

| পেপার | অবদান |
|---|---|
| Transformer (Vaswani 2017) | অ্যাটেনশন |
| CLIP, ViT, DETR | ভিশন-ভাষা/ভিশন ট্রান্সফর্মার |
| Diffusion Policy (Chi 2023) | ম্যানিপুলেশন পলিসি |
| RT-1/RT-2 (Google) | রোবোট ট্রান্সফর্মার |
| 3D Gaussian Splatting | নিউরাল রেন্ডারিং/ম্যাপিং |

## পড়ার কৌশল (দ্রুত)

1. **অ্যাবস্ট্র্যাক্ট → ফিগার → উপসংহার** — তারপর প্রয়োজন হলে পুরো ([05-reading-strategies.md](05-reading-strategies.md))।
2. **সিটেশন গ্রাফ:** কাকে অনুসরণ করেছে — পাঠ্যক্রম তৈরি হয়।
3. **কোড/ডেটা থাকলে রিপ্লে** — পেপারের চেয়ে বেশি শেখায়।

**পরবর্তী:** [03-courses.md](03-courses.md) · **পূর্ববর্তী:** [01-textbooks.md](01-textbooks.md)
