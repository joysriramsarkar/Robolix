# সূত্রপত্র: গণিত ও জ্যামিতি (Formula Sheet: Math & Geometry)

দ্রুত রিভিশনের জন্য মূল সূত্র। বিস্তারিত: [../01-mathematics/](../01-mathematics/)।

## ভেক্টর

$$\vec{a}\cdot\vec{b} = \|\vec a\|\|\vec b\|\cos\theta, \qquad \|\vec a \times \vec b\| = \|\vec a\|\|\vec b\|\sin\theta$$

- একক ভেক্টর: $\hat a = \vec a / \|\vec a\|$
- অভিক্ষেপ: $\text{proj}_{\vec b}\vec a = \frac{\vec a\cdot\vec b}{\|\vec b\|^2}\vec b$

## ম্যাট্রিক্স

$$\det(AB)=\det A \det B, \qquad (AB)^{-1} = B^{-1}A^{-1}$$

- ২×২ ইনভার্স: $\begin{bmatrix}a&b\\c&d\end{bmatrix}^{-1} = \frac{1}{ad-bc}\begin{bmatrix}d&-b\\-c&a\end{bmatrix}$
- নিজস্ব মান: $Av = \lambda v$ — স্থিতিশীলতা/প্রধান দিক

## ত্রিকোণমিতি

$$\sin^2\theta + \cos^2\theta = 1, \quad \tan\theta = \frac{\sin\theta}{\cos\theta}$$
$$\sin(A\pm B) = \sin A\cos B \pm \cos A\sin B$$
$$\text{atan2}(y,x) = \theta \in (-\pi,\pi]$$ (চার চতুর্ভুজের কোণ)

## জ্যামিতি

- দূরত্ব: $d = \sqrt{(x_2-x_1)^2 + (y_2-y_1)^2 + (z_2-z_1)^2}$
- বৃত্ত/গোলক: $C = 2\pi r$, $A = \pi r^2$; $V = \frac{4}{3}\pi r^3$
- লাইন-সেন্সর ওজনিং: $\text{pos} = \frac{\sum w_i x_i}{\sum w_i}$

## ঘূর্ণন (2D)

$$R(\theta) = \begin{bmatrix}\cos\theta & -\sin\theta\\ \sin\theta & \cos\theta\end{bmatrix}, \quad R^{-1} = R^T$$

## সম্ভাবনা (দ্রুত)

$$P(A\cup B) = P(A)+P(B)-P(A\cap B), \quad P(A|B) = \frac{P(B|A)P(A)}{P(B)}$$
$$\mu = \mathbb E[X], \quad \sigma^2 = \mathbb E[(X-\mu)^2]$$

**পরবর্তী:** [02-kinematics-formulas.md](02-kinematics-formulas.md) · **সম্পর্কিত:** [../01-mathematics/README.md](../01-mathematics/README.md)
