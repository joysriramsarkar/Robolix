# সূত্রপত্র: ডাইনামিক্স (Formula Sheet: Dynamics)

বিস্তারিত: [../02-mechanics-dynamics/](../02-mechanics-dynamics/)।

## নিউটন-অয়লার

$$F = ma, \qquad \tau = I\alpha$$

$$\sum F = m\ddot{x}, \qquad \sum \tau = I\dot{\omega} + \omega \times (I\omega)$$

## ঘর্ষণ

$$F_f = \mu N \quad (\text{কুলম্ব}), \qquad F_{viscous} = b v$$

- স্ট্যাটিক $\mu_s$ > কাইনেটিক $\mu_k$

## গিয়ার

$$\frac{\omega_{out}}{\omega_{in}} = \frac{N_{in}}{N_{out}} = \frac{1}{G}, \qquad \tau_{out} = G \eta \tau_{in}$$

## মোটর মডেল (DC)

$$V = IR + K_e\omega, \qquad \tau = K_t I$$

$$\tau_{stall} = \frac{V}{R}K_t, \qquad \omega_{no-load} = \frac{V}{K_e}$$

## শক্তি/ক্ষমতা

$$KE = \tfrac{1}{2}mv^2 + \tfrac{1}{2}I\omega^2, \qquad P = \tau\omega = Fv = VI$$

## জড়তা (সাধারণ)

- সলিড সিলিন্ডার (অক্ষ): $I = \tfrac{1}{2}mr^2$
- পয়েন্ট ভর: $I = mr^2$
- সমান্তরাল অক্ষ উপপাদ্য: $I = I_c + md^2$

## কম্পন (এক-ডিগ্রি)

$$m\ddot{x} + c\dot{x} + kx = 0, \qquad \omega_n = \sqrt{\tfrac{k}{m}}, \qquad \zeta = \frac{c}{2\sqrt{km}}$$

- $\zeta < 1$ দোলনশীল; $\zeta = 1$ সমালোচনামূলক

## পেন্ডুলাম

$$T = 2\pi\sqrt{\frac{l}{g}} \quad (\text{ছোট দোলন})$$

## মাল্টিরোটর (সারাংশ)

$$F_{total} = \sum f_i, \qquad \tau = \sum r_i \times f_i$$ ([../22-aerial-underwater/02-multirotor-dynamics.md](../22-aerial-underwater/02-multirotor-dynamics.md))

**পরবর্তী:** [04-control-formulas.md](04-control-formulas.md) · **পূর্ববর্তী:** [02-kinematics-formulas.md](02-kinematics-formulas.md)
