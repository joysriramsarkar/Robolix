# সূত্রপত্র: সেন্সর ও ফিল্টার (Formula Sheet: Sensors & Filtering)

বিস্তারিত: [../05-sensors-fusion/](../05-sensors-fusion/)।

## এনকোডার → দূরত্ব

$$d = \frac{\text{ticks}}{\text{PPR}} \cdot 2\pi r$$

## IMU

- ত্বরণ সমাকলন: $v = \int a\,dt$, $x = \int v\,dt$ (ড্রিফট বাড়ে)
- কোণ (গাইরো): $\theta = \int \omega\,dt$
- ভারসাম্য: $g = \sqrt{a_x^2+a_y^2+a_z^2} \approx 9.81$ (স্থিরে)

## GNSS

- স্থানাঙ্ক ত্রুটি: HDOP × UERE — RTK-তে cm স্কেল

## সেন্সর নয়েজ

$$\sigma_{total}^2 = \sigma_1^2 + \sigma_2^2 \ (\text{স্বাধীন সিরিজ})$$

## কালম্যান ফিল্টার

**প্রেডিক্ট:**
$$\hat{x}_{k|k-1} = F\hat{x}_{k-1}, \quad P_{k|k-1} = FP_{k-1}F^T + Q$$

**আপডেট:**
$$K_k = P_{k|k-1}H^T(HP_{k|k-1}H^T + R)^{-1}$$
$$\hat{x}_k = \hat{x}_{k|k-1} + K_k(z_k - H\hat{x}_{k|k-1})$$
$$P_k = (I - K_kH)P_{k|k-1}$$

## গড়/ফিল্টার

- সরল গড়: $\bar{x} = \frac{1}{N}\sum x_i$
- EMA: $y_k = \alpha x_k + (1-\alpha)y_{k-1}$
- লো-পাস RC: $f_c = \frac{1}{2\pi RC}$

## ফিউশন (ওজনিত)

$$\hat{x} = \frac{\sum w_i x_i}{\sum w_i}, \quad w_i \propto \frac{1}{\sigma_i^2}$$ (সবচেয়ে নির্ভুলের ওজন বেশি)

## রেঞ্জ সেন্সর

- সোনার: $d = \frac{v_{sound} \cdot t}{2}$ ($v \approx 343$ m/s বায়ুতে)
- লেজার: $d = \frac{c \cdot t}{2}$

**পরবর্তী:** [06-planning-misc.md](06-planning-misc.md) · **পূর্ববর্তী:** [04-control-formulas.md](04-control-formulas.md)
