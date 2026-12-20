# সূত্রপত্র: প্ল্যানিং ও বিবিধ (Formula Sheet: Planning & Misc)

বিস্তারিত: [../09-slam-navigation/](../09-slam-navigation/)।

## A*

$$f(n) = g(n) + h(n)$$ — $g$ = অতিবাহিত খরচ, $h$ = অনুমানিত বাকি (অ্যাডমিসিবল হলে সেরা গ্যারান্টি)

## স্ট্যাক প্ল্যানিং (দ্রুত রূপ)

$$\text{score} = -\alpha\, d_{goal} + \beta\, v + \gamma\, d_{obstacle} - \delta\, discomfort$$

## সম্ভাব্য ক্ষেত্র (Potential field)

$$U_{att} = \tfrac{1}{2}k_{att}\, d_{goal}^2, \qquad U_{rep} = \tfrac{1}{2}k_{rep}\left(\frac{1}{d} - \frac{1}{d_0}\right)^2$$

## মোশন প্ল্যানিং জটিলতা (ইঙ্গিত)

| পদ্ধতি | প্রবণতা |
|---|---|
| গ্রিড A* | $O(b^d)$ — গ্রিডের আকার নির্ভর |
| RRT | $O(n \log n)$ — নমুনা সংখ্যা |

## সেন্সর/সময়

- স্টপ দূরত্ন: $d = v\,t_r + \frac{v^2}{2\mu g}$ ([../14-safety-standards-ethics/05-mobile-safety.md](../14-safety-standards-ethics/05-mobile-safety.md))
- সেন্সর রেট vs গতি: রেঞ্জ ≥ $v \times t_{cycle}$

## স্কোরিং (RoboGuru সিম)

$$\text{score} = 1000 - 8t - 15\,\text{collisions} - 300\,\overline{|err|}$$

## শক্তি/রেঞ্জ

$$E = P \cdot t, \qquad \text{range} \approx \frac{E_{battery}\,\eta}{P_{avg}}$$

## সাধারণ একক

| একক | রূপান্তর |
|---|---|
| ঘূর্ণন | ১ rpm = $\frac{2\pi}{60}$ rad/s ≈ ০.১০৪৭ rad/s |
| টর্ক | ১ N·m = ১০১.৯৭ gf·cm |
| চাপ | ১ bar = ১০⁵ Pa ≈ ১০ m পানির চাপ |
| ক্ষমতা | ১ hp ≈ ৭৪৬ W |

## সাংখ্যিক (দ্রুত)

- মিউ + ৩σ সীমা: ৯৯.৭% অন্তর্ভুক্ত
- RMSE: $\sqrt{\frac{1}{N}\sum e_i^2}$

**পূর্ববর্তী:** [05-sensor-formulas.md](05-sensor-formulas.md) · **সম্পর্কিত:** [../17-glossary/README.md](../17-glossary/README.md)
