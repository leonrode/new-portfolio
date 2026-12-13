---
title: "Quantum Repeater Placement: Speedup and Sensitivity"
date: "2026-12-11"
summary: "An exploration of optimal quantum repeater placement and a derivation of asymptotic generation speedups and placement tolerances."
tags: ["quantum networking", "quantum repeaters", "entanglement distribution", "optimization"]
---

# Introduction

Quantum networks consist of quantum memories sitting some physical distance apart from each other. They are linked by some physical medium and they can communicate by generating entangled pairs (EPs) with each memory holding half of the pair. However, generating an EP between memories becomes exponentially more difficult as the distance between them grows. To make generating EPs easier, a repeater is placed between the endpoint memories so that EP generation no longer has to cross the full distance. A natural question arises: where should a network designer place the repeater to minimize the expected time required to establish end-to-end entanglement? 

In this note, we first derive the intuitive result that the repeater should be placed in the middle under idealized conditions. Then, we derive an asymptotic speedup factor in generating EPs obtained when using a repeater, and show that the speedup grows exponentially with endpoint distance. In contrast, the speedup obtained by generating individual EPs in parallel as opposed to sequentially asymptotically approaches a constant as distance grows. Lastly, we derive an asymptotic expression for the latency penalty induced when the repeater is _not_ placed in the middle of the two memories, and show that for a fixed, non-zero relative displacement from the middle, the penalty grows exponentially with the optical depth between the endpoints.

These results provide insight into repeater placement and placement tolerances in quantum network design.

---

Let memories $u$ and $v$ be distance $||u-v||$ apart, and let the probability of successfully generating an entangled pair for a given generation attempt be $p_(u v) = e^(-gamma||u-v||)$ for some constant $gamma >0$ decided by the physical medium.

Let $T_(u v) in bb(Z)^+ $ be the random variable representing the time to generate entanglement between $u$ and $v$. We assume that generation attempts are independent, take a constant amount of time, and succeed with constant $p_(u v)$. Under these assumptions, $T_(u v)$ follows a geometric distribution, and $bb(E)[T_(u v)]$ is
$$
bb(E)[T_(u v)] = 1/p_(u v) = e^(gamma||u-v||).
$$

As a sanity check, we observe that the expected time increases exponentially with distance, as expected. Now what happens if we place a repeater $r$ in between $u$ and $v$? Does the presence of this repeater change $bb(E)[T_(u v)]$? Does the change depend on where between $u$ and $v$ the repeater is positioned?

Let $T_(u r)$  and $T_(r v)$ be random variables denoting the time needed to generate an EP between $u$ and $r$, and $r$ and $v$, respectively. We assume that the independent EP generations can occur simultaneously, generated EPs have unlimited coherence time, and that entanglement swapping at $r$ is deterministic and instantaneous. Under these conditions,

$$
T_(u v) = max{T_(u r), T_(r v)},
$$

since an EP between $u v$ is established as soon as the second intermediate EP is generated. Therefore,

$$
bb(E)[T_(u v)] = bb(E)[max{T_(u r), T_(r v)}].
$$

Note that $T_(u r)$ and $T_(r v)$ are not necessarily i.i.d: they are independent but need not be identical. Their distribution depends on where the repeater is located. 
If the repeater is located in the middle, then

$$
p_(u r) = p_(r v) = e^(-gamma||u-v||\/2),
$$

but we can more generally parameterize the repeater location with $0 ≤ d ≤ 1$, giving

$$
p_(u r) &= e^(-gamma d||u-v||) \
p_(r v) &= e^(-gamma (1-d)||u-v||).
$$

Let $f_(u r)$ and $f_(r v)$ be the PMFs of $T_(u r)$ and $T_(r v)$ respectively. Then 
$$
f_(u r) (t) &= P(T_(u r) = t) = (1-p_(u r))^(t-1) p_(u r) \
f_(r v) (t) &= P(T_(r v) = t) = (1-p_(r v))^(t-1) p_(r v).
$$

Their CDFs are then
$$
F_(u r) (t) &= P(T_(u r) ≤ t) = 1-(1- p_(u r))^t \
F_(r v) (t) &= P(T_(r v) ≤ t) = 1-(1-p_(r v))^t.
$$

The intuition goes as follows: Note that $P(T ≤ t) = 1-P(T > t)$, where $T$ is either random variable. Then $P(T > t)$ represents the scenarios where EP generation attempts fail (with probability $(1-p)$) at least $t$ times, giving $P(T > t) =(1-p)^t$, hence $P(T ≤ t) = 1-(1-p)^t$.

By the definition of expectation followed by the tail-sum identity

$$
bb(E)[T_(u v)] = sum_(t = 0)^infinity t dot P(T_(u v) = t) = sum_(t = 0)^infinity (1 - F_(u v) (t)),
$$

where $F_(u v)$ is the CDF of the distribution for $T_(u v)$. Since $T_(u r)$ and $T_(r v)$ are independent,
$$
F_(u v) (t) &= P(T_(u v) ≤ t) \ 
&= P(T_(u r) ≤ t, T_(r v) ≤ t) \ &= P(T_(u r) ≤ t) P(T_(r v) ≤ t) \ &= F_(u r) (t) F_(r v) (t),
$$

giving
$$
bb(E) [T_(u v)] &= sum_(t = 0)^infinity [1 - F_(u r) (t) F_(r v) (t)] \
&= sum_(t = 0)^infinity [1 - (1 - (1 - p_(u r))^t)(1-(1-p_(r v))^t)] \
&= sum_(t = 0)^infinity [(1-p_(u r))^t + (1-p_(r v))^t - (1-p_(u r))^t (1-p_(r v))^t] \
&= 1/p_(u r) + 1/p_(r v) - 1/(1 - (1-p_(u r))(1-p_(r v))) \
&= 1/p_(u r) + 1/p_(r v) + 1/(p_(u r) p_(r v) - p_(u r) - p_(r v)).
$$

Substituting the parameterized expressions for $p_(u r)$ and $p_(r v)$ gives

$$
bb(E) [T_(u v)] &= e^(gamma d||u-v||) + e^(gamma (1-d)||u-v||) + 1/(e^(-gamma||u-v||) - e^(-gamma d||u-v||) - e^(-gamma(1-d)||u-v||)).
$$

We use `sympy` to solve for the value of $d$ that provides the minimum expected time. Doing so gives $d^* = 1\/2$ and a minimum expected time of 

$$
bb(E) [T_(u v)] (d^*) = 2 e^(gamma||u-v||\/2) - (e^(gamma||u-v||))/(2e^(gamma||u-v||\/2) - 1).
$$

The second term is the time we save, $t_"saved"$, by generating the links in parallel instead of sequentially:

$$
t_"saved" = (e^(gamma||u-v||))/(2e^(gamma||u-v||\/2) - 1).
$$

For a fixed attenuation coefficient $gamma$, the time saved increases as $||u-v||$ grows, i.e. as $u$ and $v$ are further apart. However, the proportion of this time saved to the overall expected generation time without the parallelization,

$$
t_"saved" / (bb(E) [T_(u v)]_"sequential"),
$$

asymptotically reaches a constant $1/4$. This means that the parallel generation of links only provides a constant-factor improvement to generation time over sequential generation, as opposed to an asymptotically increasing one.

Additionally, note that at its optimal location, $d^star = 1/2$, the expected generation time in parallel scales as $~ 3/2 e^(gamma||u-v||\/2)$, meaning that the speedup obtained from introducing a repeater as opposed to directly generating the link $u v$ is

$$
"speedup factor" = (bb(E) [T_(u v)]_"no repeater") / (bb(E) [T_(u v)]_"repeater") ~ 2/3 e^(gamma||u-v||\/2),
$$

i.e. the speedup scales exponentially with $||u-v||$. In other words, a repeater is most useful if it is put between the two nodes of maximum pairwise distance. Note that there may be a different repeater position that better serves more than two nodes, i.e. in a larger network, this local optimization is not necessarily global to the network.

We can also measure how much it costs in terms of expected EP generation time if you put the repeater off-center, by finding the ratio of the expected time at some other $d$ is compared to $d^* = 1\/2$:

$$
"penalty factor" = R(d) = (bb(E) [T_(u v)]_"repeater" (d)) / (bb(E) [T_(u v)]_"repeater" (d^*)).
$$

Here, we plot $R$ as a function of both $d$ and optical depth $c=gamma||u-v||$:

![Repeater Placement Penalty Factor vs. d and c = gamma||u-v||](/notes/repeater-positioning/image.png)

The plot suggests that the penalty for putting a repeater off-center is higher if $gamma||u-v||$ is high. To put this analytically, note that for regime $c -> infinity$,  

$$
e^(c d) + e^(c(1-d)) ~ cases(e^(c d)", "& d > 1\/2, e^(c(1-d))", "& d < 1\/2) = e^(c max{d, 1-d}).
$$

Thus,
$$
bb(E) [T_(u v)] (d) ~ e^(c max{d, 1-d})
$$

as $c -> infinity$, giving
$$
R(d)  ~ (e^(c max{d, 1-d})) / (3/2 e^(c\/2)) = 2/3 e^(c max{d - 1\/2, 1\/2 - d}) = 2/3 e^(c abs(d-1\/2)) = 2/3 e^(gamma||u-v||abs(d-1\/2)).
$$

Thus for any fixed, non-zero relative displacement from the midpoint, the penalty for the placement grows exponentially in $gamma||u-v||$ in the large $gamma||u-v||$ regime.

---

### AI Use Acknowledgement

ChatGPT 6.2 was used to polish language, verify the derivations, and write the code for symbolic computation using `sympy` and for generating the plots using `matplotlib`. It also inspired and assisted in the analytic derivation in the high $c$ regime at the end of this note.