# সূত্রপত্র: কন্ট্রোল (Formula Sheet: Control)

বিস্তারিত: [../04-control/](../04-control/)।

## PID

$$u(t) = K_p e(t) + K_i \int e\,dt + K_d \frac{de}{dt}$$

- ডিস্ক্রিট: $u_k = K_p e_k + K_i T \sum e + K_d \frac{e_k - e_{k-1}}{T}$
- অ্যান্টি-ওয়াইন্ডআপ: ইন্টিগ্রাল সীমা / ফিডব্যাক

## প্রথম ক্রম (first-order)

$$\tau \dot{y} + y = u \Rightarrow y(t) = 1 - e^{-t/\tau} \ (\text{step})$$

- ৬৩% সময় = $\tau$

## স্টেট-স্পেস

$$\dot{x} = Ax + Bu, \qquad y = Cx + Du$$

- স্থিতিশীলতা: $A$-এর সব নিজস্ব মানের বাস্তব অংশ < ০

## LQR

$$u = -Kx, \qquad K = R^{-1}B^TP$$ (Riccati সমাধান)

## MPC (সংক্ষিপ্ত)

$$\min_{u} \sum_{k=0}^{N} \left( \|x_k - x_{ref}\|_Q^2 + \|u_k\|_R^2 \right) \quad \text{s.t. constraints}$$

## ফোর্স/ইমপেড্যান্স

$$M\ddot{x} + B\dot{x} + Kx = F_{ext}$$ ([../20-manipulation/06-force-control.md](../20-manipulation/06-force-control.md))

## ট্র্যাকিং (Pure Pursuit)

$$\kappa = \frac{2\sin\alpha}{L}$$ (L = লুকআহেড দূরত্ব, α = কোণ)

## ডিস্ক্রিট কন্ট্রোল

- স্যাম্পলিং: $T_s \le \frac{1}{10 \cdot f_{bandwidth}}$ — অনুভূত গতিশীলতার চেয়ে ১০× দ্রুত
- সময় বিলম্ব ≈ অতিরিক্ত ফেজ — স্থিতিশীলতা কমায়

## স্থিতিশীলতা দ্রুত পরীক্ষা

- লুপ গেইন মার্জিন > ৬ dB, ফেজ মার্জিন > ৩০° (নিয়মমাফিক)

**পরবর্তী:** [05-sensor-formulas.md](05-sensor-formulas.md) · **পূর্ববর্তী:** [03-dynamics-formulas.md](03-dynamics-formulas.md)
