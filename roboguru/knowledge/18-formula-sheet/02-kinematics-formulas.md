# সূত্রপত্র: কিনেম্যাটিক্স (Formula Sheet: Kinematics)

বিস্তারিত: [../03-kinematics/](../03-kinematics/)।

## 2D ডিফ ড্রাইভ

$$v = \frac{r(\omega_R + \omega_L)}{2}, \qquad \omega = \frac{r(\omega_R - \omega_L)}{L}$$

$$x_{k+1} = x_k + v\cos\theta\,dt, \quad y_{k+1} = y_k + v\sin\theta\,dt, \quad \theta_{k+1} = \theta_k + \omega\,dt$$

## হোমোজেনিয়াস রূপান্তর

$$T = \begin{bmatrix} R & p \\ 0 & 1 \end{bmatrix}, \qquad T_{AC} = T_{AB}T_{BC}$$

## 2D ঘূর্ণন + স্থানান্তর

$$p' = R(\theta)p + t$$

## DH প্যারামিটার → ট্রান্সফর্ম

$$T_i = R_z(\theta_i)T_z(d_i)T_x(a_i)R_x(\alpha_i)$$

## জ্যাকোবিয়ান

$$\dot{x} = J(q)\dot{q}, \qquad F = J^T(q)\tau$$

- সিঙ্গুলারিটি: $\det J \to 0$

## স্টেরিও দূরত্ব

$$Z = \frac{f \cdot B}{d}$$ (f = ফোকাল, B = বেসলাইন, d = disparity)

## ক্যামেরা

$$u = f_x \frac{X}{Z} + c_x, \quad v = f_y\frac{Y}{Z} + c_y$$

## মোবাইল রোবোট কিনেম্যাটিক মডেল (সাধারণ)

$$\dot{\xi} = \begin{bmatrix}\cos\theta & 0\\ \sin\theta & 0\\ 0 & 1\end{bmatrix} \begin{bmatrix}v\\ \omega\end{bmatrix}$$

## ট্রাজেক্টরি (প্যারাবলিক)

$$s(t) = s_0 + v_0 t + \tfrac{1}{2}at^2, \qquad v^2 = v_0^2 + 2a(s - s_0)$$

**পরবর্তী:** [03-dynamics-formulas.md](03-dynamics-formulas.md) · **পূর্ববর্তী:** [01-math-geometry.md](01-math-geometry.md)
