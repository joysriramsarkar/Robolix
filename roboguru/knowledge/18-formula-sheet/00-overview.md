# ১৮ · সূত্রপত্র — এক নজরে রোবোটিক্সের সূত্রসমূহ

পরীক্ষা/প্রজেক্ট/ইন্টারভিউয়ের দ্রুত রেফারেন্স। ব্যাখ্যা [০১ গণিত](../01-mathematics/00-overview.md)–[০৪ নিয়ন্ত্রণ](../04-control/00-overview.md) খণ্ডে।

## ১. ভেক্টর ও ম্যাট্রিক্স

$$\mathbf{a}\cdot\mathbf{b} = \|\mathbf{a}\|\|\mathbf{b}\|\cos\theta \qquad \mathbf{a}\times\mathbf{b} = \|\mathbf{a}\|\|\mathbf{b}\|\sin\theta\,\hat{n}$$

$$R^{-1} = R^{T},\quad \det(R)=1 \qquad R_z(\theta)=\begin{bmatrix}\cos\theta & -\sin\theta & 0\\ \sin\theta & \cos\theta & 0\\ 0&0&1\end{bmatrix}$$

সমজাতীয় রূপান্তর: $T = \begin{bmatrix} R & \mathbf{p}\\ \mathbf{0}^T & 1\end{bmatrix}$,  $T_{AC} = T_{AB}\,T_{BC}$,  $T^{-1} = \begin{bmatrix} R^T & -R^T\mathbf{p}\\ \mathbf{0}^T & 1\end{bmatrix}$

## ২. কিনেমেটিক্স

**FK:** $T_{0n} = T_{01}T_{12}\cdots T_{n-1,n}$ (DH ম্যাট্রিক্সের গুণফল)

**জ্যাকোবিয়ান:** $\mathbf{v} = J(\mathbf{q})\,\dot{\mathbf{q}}$,  রেভলিউট জয়েন্ট কলাম: $J_i = \begin{bmatrix} \mathbf{z}_{i-1}\times(\mathbf{p}_n - \mathbf{p}_{i-1})\\ \mathbf{z}_{i-1}\end{bmatrix}$

**IK (গ্রেডিয়েন্ট/জ্যাকোবিয়ান):** $\Delta\mathbf{q} = J^{+}\,\Delta\mathbf{x}$,  ড্যাম্পড: $J^{+} = J^{T}(JJ^{T} + \lambda^{2}I)^{-1}$

**নাল স্পেস:** $\dot{\mathbf{q}} = J^{+}\mathbf{v} + (I - J^{+}J)\,\dot{\mathbf{q}}_0$

**মোবাইল রোবোট (ডিফ):** $v = \frac{r}{2}(\omega_R + \omega_L)$,  $\omega = \frac{r}{L}(\omega_R - \omega_L)$

**ওডোমেট্রি আপডেট:** $x \mathrel{+}= v\cos\theta\, dt$,  $y \mathrel{+}= v\sin\theta\, dt$,  $\theta \mathrel{+}= \omega\, dt$

**অ্যাকারম্যান:** $\delta = \arctan\frac{L}{R}$

## ৩. ডায়নামিক্স

**টর্ক:** $\tau = I\alpha$,  **শক্তি:** $P = \tau\omega$,  **ক্ষমতা-ঘূর্ণন:** $P = \tau\omega$

**মোটর:** $\tau = K_t I$,  $e = K_e\omega$,  $K_t = K_e$ (SI এককে),  $\tau_{max} = \frac{\tau_{stall}}{GR}$

**ইলেকট্রিক্যাল লস:** $P_{loss} = I^{2}R$,  **ট্র্যাকশন সীমা:** $F \le \mu N$

## ৪. নিয়ন্ত্রণ

**PID:** $u(t) = K_p e + K_i\int e\,dt + K_d \frac{de}{dt}$

**ইউলার/সিম্পসন:** $u = K_p e + K_i T_s\sum e + K_d\frac{e - e_{prev}}{T_s}$,  ডি-ফিল্টার: $d_f = \alpha d_f + (1-\alpha)d$

**ল্যাপ্লেস ট্রান্সফার:** $G(s) = \frac{Y(s)}{U(s)}$; ক্লোজড লুপ: $T = \frac{G_c G_p}{1 + G_c G_p H}$

**দ্বিতীয় ক্রমের মানদণ্ড:** $\zeta = \frac{-\ln(\%OS/100)}{\sqrt{\pi^{2} + \ln^{2}(\%OS/100)}}$,  $t_s \approx \frac{4}{\zeta\omega_n}$ (2% ব্যান্ড)

**ফ্রিকোয়েন্সি রেসপন্স:** গেইন মার্জিন ও ফেজ মার্জিন (Bode) — স্থিতিশীলতার বাস্তব মাপ

**LQR:** $u = -Kx$,  $K = R^{-1}B^{T}P$,  $PA + A^{T}P - PBR^{-1}B^{T}P + Q = 0$ (Riccati)

**কালম্যান:** প্রেডিক্ট: $\hat{x}^- = A\hat{x} + Bu$, $P^- = APA^T + Q$; আপডেট: $K = P^-H^T(HP^-H^T + R)^{-1}$, $\hat{x} = \hat{x}^- + K(z - H\hat{x}^-)$, $P = (I-KH)P^-$

## ৫. সেন্সর

**ফিল্টার (RC, লো-পাস):** $y_k = y_{k-1} + \alpha(x_k - y_{k-1})$,  $\alpha = \frac{T_s}{RC + T_s}$

**কনভার্শন:** ভোল্টেজ → রিডিং: $r = \frac{V_{in}}{V_{ref}}(2^{n}-1)$; তাপমাত্রা (NTC): $\frac{1}{T} = \frac{1}{T_0} + \frac{1}{B}\ln\frac{R}{R_0}$

**IMU ইন্টিগ্রেশন:** $\theta_k = \theta_{k-1} + (\omega - b_g)dt$; ড্রিফট ~ $1^\circ$/মিনিট (MEMS)

**স্টেরিও গভীরতা:** $Z = \frac{fB}{d}$ (f = ফোকাল, B = বেসলাইন, d = disparity)

**লেন্স/প্রোজেকশন:** $u = f_x\frac{X}{Z} + c_x$,  $v = f_y\frac{Y}{Z} + c_y$

## ৬. পরিকল্পনা

**ইউক্লিডীয় দূরত্ব:** $d = \sqrt{(x_2-x_1)^2 + (y_2-y_1)^2}$; ম্যানহাটান/চেবিশেভ — গ্রিডে ব্যবহার

**অ্যাস্টার হিউরিস্টিক:** $f = g + h$; গ্রিডে $h = $ ম্যানহাটান (অনুমোদিত = নির্ভুল)

**RRT:** $\mathbf{q}_{new} = \mathbf{q}_{near} + \eta\frac{\mathbf{q}_{rand} - \mathbf{q}_{near}}{\|\mathbf{q}_{rand} - \mathbf{q}_{near}\|}$

**গতি মডেল (সমতল):** $\mathbf{x} = [x, y, \theta]^T$,  $\dot{\mathbf{x}} = [v\cos\theta,\ v\sin\theta,\ \omega]^T$

**DWA-তে গতি সীমা:** $v \in [v_c - \dot{v}T,\ v_c + \dot{v}T] \cap [v_{min}, v_{max}]$

## ৭. কিনেটিক্স ও শক্তি

**ভোল্টেজ ডিভাইডার:** $V_{out} = V_{in}\frac{R_2}{R_1+R_2}$

**ওহম/পাওয়ার:** $V = IR$,  $P = VI = I^2R = \frac{V^2}{R}$

**ব্যাটারি:** $E = V_{nom} \cdot C$ (Wh); সময় $\approx \frac{C}{I_{avg}}$ (ঘণ্টা)

**PWM গড় ভোল্টেজ:** $V_{avg} = D \cdot V_{supply}$ (D = duty 0–1)

## ৮. স্কোরিং/মেট্রিক (RoboGuru)

**চ্যালেঞ্জ স্কোর:** `score = 1000 − 8×time − 15×collisions − 3×mean|line_error|×100`

**লাইন সেন্সর ওজনযুক্ত ত্রুটি:** $e = \frac{\sum w_i s_i}{\sum s_i}$ (s_i = সেন্সর সিগন্যাল)

**PID লাইন ফলোয়ার কমান্ড:** $\omega = K_p e + K_d (e - e_{prev})$,  $v = v_{max}(1 - k|e|)$

**ওভারশুট:** $\%OS = \frac{y_{peak} - y_{ss}}{y_{ss}}\times 100$

## ৯. ছোট চিটশিট

| কাজ | সূত্র |
|---|---|
| রোটেশন যাচাই | $R^TR = I$, $\det R = 1$ |
| দুই ফ্রেমে দূরত্ব | $^{A}\mathbf{p} = {}^{A}R_{B}\,{}^{B}\mathbf{p} + {}^{A}\mathbf{p}_{B}$ |
| টর্ক → ফোর্স | $\tau = r \times F$ |
| কৌণিক গতি → রৈখিক | $v = \omega r$ |
| গিয়ার | $\tau_{out} = GR\cdot\tau_{in}\cdot\eta$,  $\omega_{out} = \omega_{in}/GR$ |
| স্টপিং দূরত্ব | $d = \frac{v^{2}}{2\mu g}$ |
| TTC | $TTC = \frac{d_{rel}}{v_{rel}}$ |
| ড্রিফট অনুমান | $\Delta x \approx v\cdot t\cdot\epsilon_{\theta}$ |

## ১০. একক (SI)

বল: N = kg·m/s² · টর্ক: N·m · শক্তি: J = N·m · ক্ষমতা: W = J/s · কৌণিক বেগ: rad/s · কম্পাঙ্ক: Hz · ঘূর্ণন: rpm = 2π/60 rad/s · চাপ: Pa = N/m²

> টিপস: সূত্র মুখস্থের চেয়ে **উৎপত্তি** মনে রাখো (প্রতিটি সূত্র একটি সাধারণ ধারণা থেকে এসেছে) —
> বিভ্রান্তিতে সূত্র আবার বের করা যায়, মুখস্থ ভুলে গেলে নয়।
