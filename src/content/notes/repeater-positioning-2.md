---
title: "Quantum Repeater Placement II: Geometric Medians to Minimum Enclosing Circles"
date: "2026-12-13"
summary: "An analytical characterization of optimal quantum repeater placement in low- and high-attenuation regimes, with finite-attenuation guarantees.""
tags: ["quantum networking", "quantum repeaters", "entanglement distribution", "optimization"]
---
#let vec(n) = $accent(#n, arrow)$
#let norm(x) = $lr(||#x||)$

# Introduction

In a [previous blog post](https://leonro.de/notes/repeater-positioning), we explored how to position a quantum repeater between two memories such that the expected entangled pair (EP) generation time is minimized.
In this post, we'll extend this to three or more memories. We find out how the optimal position of a single repeater depends on the attenuation coefficient and analytically characterize its position in both the low- and high-attenuation regimes. We also show that the result generalizes to larger $N$. 

We also upper bound 

---

Consider three quantum memories $u$, $v$, and $w$ whose positions are confined to a 2D Cartesian plane. We previously found an expression for the expected value of the time to generate an EP between two memories $u$ and $v$, $T_(u v)$ as

$$
bb(E)[T_(u v)] = e^(gamma||u - v||).
$$

We found that placing a repeater some relative distance $d$ away from $i$ changed the expected generation time to

$$
bb(E)[T_(u v)] = e^(gamma d norm(u-v)) + e^(gamma(1-d) norm(u-v)) + 1/(e^(-gamma norm(u-v)) - e^(-gamma d norm(u - v)) - e^(-gamma(1-d) norm(u-v))),
$$

and that the optimal position for the repeater was at $d^* = 1\/2$, i.e. exactly in between the nodes. For a more general position of memories $vec(u), vec(v)$ and repeater $vec(r)$, we have

$$
bb(E)[T_(u v)](vec(r)) = e^(gamma norm(vec(u) - vec(r))) + e^(gamma norm(vec(v) - vec(r))) + 1/(e^(-gamma norm(vec(u) - vec(r))) e^(-gamma norm(vec(r) - vec(v))) - e^(-gamma norm(vec(u) - vec(r))) - e^(-gamma norm(vec(v) - vec(r))))
$$

These results were obtained under the idealized assumptions of independent and simultaneous  elementary link generation, unlimited memory coherence time, deterministic and instantaneous entanglement swapping, and homogeneous $gamma$ across the network.

When adding a third memory, we become interested in minimizing the average latency of EP generation across the three-node network, where the memories are each only linked to the repeater. Thus our objective function finds the optimal repeater position $vec(r)^*$ for this latency function $T(vec(r))$:

$$
vec(r)^* &= op(arg min, limits: #true)_(vec(r) in bb(R)^2) T(vec(r)) \ 
&= op(arg min, limits: #true)_(vec(r) in bb(R)^2) {bb(E)[T_(u v)](vec(r)) + bb(E)[T_(u w)](vec(r)) + bb(E)[T_(w v)](vec(r))}.
$$

We use the `scipy.optimize` module to determine $vec(r)^*$. The optimization works using [differential evolution](https://docs.scipy.org/doc/scipy/reference/generated/scipy.optimize.differential_evolution.html), which stochastically searches for an approximation of the global minimum of an objective function. First consider the simple case of a right triangle, i.e.

$$
vec(u) &= (0, 0) \
vec(v) &= (a, 0) \
vec(w) &= (0, a)
$$

![](/notes/repeater-positioning-2/t2.png)

```
Distance from node u to optimal repeater: 2.6868
Distance from node v to optimal repeater: 3.6360
Distance from node w to optimal repeater: 3.6360
```

But this is for a fixed $gamma = 0.5$. Recall that $gamma$ and the length of a link $abs(l)$ together determine the optical depth $c = gamma abs(l)$. Our objective function depends on $c$, not just $gamma$ or $abs(l)$ alone. So far, our optimization
held $gamma$ fixed when determining the optimal repeater position. What if we varied $gamma$? One would think the best repeater position should depend on $gamma$. And it does:


![](/notes/repeater-positioning-2/t3.png)

At $gamma = 100$, $vec(r)^*$ approaches the circumcenter of the triangle formed by the memories' convex hull, and at $gamma$ near zero, $vec(r)^*$ lies near what's known as the Fermat point of the triangle, otherwise known as the geometric median, defined as the point that minimizes the sum of the distances to each vertex. 

If we consider an obtuse triangle, then we get a more interesting path for $vec(r)^*$:

![](/notes/repeater-positioning-2/t4.png)

Here, $vec(r)^*$ no longer lies at the circumcenter, but at the center of the [minimum enclosing circle](https://en.wikipedia.org/wiki/Smallest-circle_problem) (MEC) containing the memories. It turns out that the center of the MEC of a right or acute triangle is the same as the circumcenter.

This suggests an interesting behavior in both the $gamma -> 0$ and $gamma -> infinity$ regimes that we can try to determine analytically.

### $gamma -> 0$ regime

Recall the Taylor expansion of $e^(gamma L) = 1 + gamma L + O(L^2 gamma^2)$. We can write $bb(E) [T_(u v)](vec(r))$ as 

$$
bb(E)[T_(u v)](vec(r)) &approx 1 + norm(vec(u) - vec(r))gamma + 1 + norm(vec(v) - vec(r)) gamma \ &+ 1/(1 - gamma(norm(vec(u) - vec(r)) + norm(vec(v) - vec(r))) - (1 - gamma norm(vec(u) - vec(r))) - (1 - gamma (norm(vec(r) - vec(v))))) \ &+ O(gamma^2) \
&approx 2 + (norm(vec(u) - vec(r)) + norm(vec(v)- vec(r))) gamma - 1 + O(gamma^2) \
&= 1 + (norm(vec(u) - vec(r)) + norm(vec(v)- vec(r))) gamma + O(gamma^2)
$$

For all three memories, we then have 

$$
T(vec(r)) &= bb(E)[T_(u v)](vec(r)) + bb(E)[T_(u w)](vec(r)) + bb(E)[T_(w v)](vec(r)) \ &approx 3 + 2 gamma (norm(vec(u) - vec(r)) + norm(vec(v) - vec(r)) +  norm(vec(w) - vec(r))) &+ O(gamma^2)
$$

as a first-order approximation of the total expected EP generation time across the three memory network. Hence if you want to minimize $T(vec(r))$, you need to minimize the second term on the RHS, which is the sum of distances between the repeater and each vertex, exactly the definition of the Fermat point!

### $gamma -> infinity$ regime

The experiment plots suggested that for $gamma -> infinity$, the optimal placement is at the MEC of the triangle. A property of the MEC of three points is that the center of the MEC is so that the distance between the center to the farthest vertex of the triangle is minimized.



To show that $T(vec(r))$ is minimized when $vec(r)$ equals the center of the MEC, we show that a small deviation from the MEC center increases $T(vec(r))$ in the $gamma -> infinity$ limit. Let $N (vec(r))$ be the maximum distance from an arbitrary repeater position $vec(r)$ to the triangle's vertices, i.e. 

$$
N (vec(r)) = max_(i in {u, v, w}) n_i (vec(r)),
$$

where $n_i (vec(r)) = norm(vec(i) - vec(r))$ for $vec(i) in {vec(u), vec(v), vec(w)}$.

Then the MEC center is 

$$
vec(r)_"MEC" = op(arg min, limits: #true)_vec(r) N(vec(r))
$$

and the optimal repeater position is 

$$
vec(r)^* = op(arg min, limits: #true)_vec(r) T(vec(r))
$$

We seek to prove that 

$$
lim_(gamma -> infinity) vec(r)^* = vec(r)_"MEC"
$$


Then for any perturbation, $vec(delta)$, from the MEC center, the following holds:

$$
N(vec(r)_"MEC" + vec(delta)) = N(vec(r)_"MEC") + epsilon_vec(delta)
$$

for some error $epsilon_vec(delta) ≥ 0$, with equality when $abs(vec(delta)) = 0$. Recall that $T_(i j) = max{T_(i r), T_(r j)}$. We then obtain $T_(i j) ≤ T_(i r) + T_(r j)$, such that $bb(E)[T_(i j)](vec(r)) ≤ e^(gamma n_i) + e^(gamma n_j) ≤ 2 e^(gamma N(vec(r)))$. Over all three memory pairs, we then have $T (vec(r)) ≤ 6 e^(gamma N(vec(r)))$. Since the vertex whose distance is $N(vec(r))$ is present in two of these three pairs, $T(vec(r)) ≥ 2e^(gamma N(vec(r)))$. Combining these inequalities gives

$$
2 e^(gamma N(vec(r))) ≤ T(vec(r)) ≤ 6e^(gamma N(vec(r))).
$$

Now introduce the perturbation $vec(r)_"MEC" -> vec(r)_"MEC" + vec(delta)$, giving $N(vec(r)_"MEC") -> N(vec(r)_"MEC") + epsilon_vec(delta)$:

$$
2 e^(gamma (N(vec(r)_"MEC") + epsilon_vec(delta))) ≤ T(vec(r)_"MEC" + vec(delta)) ≤ 6e^(gamma (N(vec(r)_"MEC") + epsilon_vec(delta)))
$$



Dividing the inequalities, we get

$$
1/3 e^(gamma epsilon_vec(delta)) ≤ T(vec(r)_"MEC" + vec(delta)) / T(vec(r)_"MEC") ≤ 3e^(gamma epsilon_vec(delta))
$$

Consider the specific perturbation that goes from $vec(r)_"MEC"$ to $vec(r)^*$, $vec(delta)^*$. We show that the error term $epsilon_(vec(delta)^*)$ vanishes as $gamma -> infinity$. By definition, $vec(delta)^* =  vec(r)^* - vec(r)_"MEC"$. Then, since the perturbation brings $vec(r)_"MEC"$ to the optimal repeater location, $T(vec(r)^*) ≤ T(vec(r)_"MEC")$, so that
$$
T(vec(r)^*) / T(vec(r)_"MEC") &≤ 1 \
T(vec(r)_"MEC" + vec(delta)^*) / T(vec(r)_"MEC") &≤ 1.
$$


Then we can establish the following compound inequality:

$$
1/3 e^(gamma epsilon_(vec(delta)^*)) ≤ T(vec(r)_"MEC" + vec(delta)^*) / T(vec(r)_"MEC") ≤ 1 
$$

giving

$$
1/3 e^(gamma epsilon_(vec(delta)^*)) &≤ 1 \
0 ≤ epsilon_(vec(delta)^*) ≤ (ln 3) / gamma
$$

Then by the squeeze theorem,

$$
lim_(gamma -> infinity) epsilon_(vec(delta)^*) = 0
$$

Since $epsilon_(vec(delta)^*) = N(vec(r)^*) - N(vec(r)_"MEC")$,
$$
lim_(gamma -> infinity) [N(vec(r)^*) - N(vec(r)_"MEC")] &= 0 \
lim_(gamma -> infinity) N(vec(r)^*) &= N(vec(r)_"MEC")
$$

where we used $lim_(gamma -> infinity) N(vec(r)_"MEC") = N(vec(r)_"MEC")$. Since $N(vec(r))$ is continuous, coercive, and has a unique minimum at the MEC center, convergence of the objective $N(vec(r))$ implies convergence of the parameter $vec(r)$, i.e. 
$$
lim_(gamma -> infinity) op(arg min, limits: #true)_vec(r) T(vec(r)) = vec(r)_"MEC"
$$
as required.


It turns out that these results apply to any number of vertices $N≥3$ and in 3D as well, replacing the minimum enclosing circle with the minimum enclosing ball. The objective function for larger $N$ becomes

$$
T(vec(r)) = sum_(1 ≤ i < j ≤ N) bb(E)[T_(i j)] (vec(r)),
$$

the $gamma -> 0$ expansion becomes

$$
T(vec(r)) = binom(N, 2) + gamma(N-1) sum_(i = 1)^N norm(vec(i) - vec(r)) + O(gamma^2)
$$

and the $gamma -> infinity$ bounds become

$$
(N-1)e^(gamma M(vec(r))) ≤ T (vec(r)) ≤ N(N-1) e^(gamma M(vec(r)))
$$

for 
$$
M(vec(r)) = max_(1 ≤ i ≤ N) norm(vec(i) - vec(r))
$$

This results in the bound

$$
0 ≤ M(vec(r)^*) - M(vec(r)_"MEC") ≤ (ln N) / gamma
$$

Recall that the optimal repeater position converges to the MEC center as $\gamma \to \infty$. For finite $\gamma$, however, the optimal repeater position may deviate from the MEC center, increasing the maximum elementary link length in exchange for reducing overall EP generation latency. The increase in the maximum link length relative to the MEC radius is bounded above by $(\ln N)/\gamma$. Thus, as attenuation increases, the amount by which the maximum link length can be sacrificed in pursuit of lower overall latency decreases.

A few examples with $N in {4, 10, 30}$:

![Optimal Repeater Placement vs Attenuation](/notes/repeater-positioning-2/tg.png)




---

### AI Use Acknowledgement

ChatGPT 6.2 was used to polish language, verify the derivations, and write the code for the optimization using `scipy` and for generating the plots using `matplotlib`. It assisted in refining and clarifying the proof of minimization of the objective function at the MEC.
