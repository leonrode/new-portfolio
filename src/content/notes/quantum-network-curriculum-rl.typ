#let meta = (
  title: "notes on curriculum RL for noisy quantum networks",
  date: "2026-12-03",
  summary: "deriving Werner state fidelity decay and repeater link activation probabilities",
  tags: ("quantum networking", "reinforcement learning", "research notes"),
)

#set document(title: meta.title)
#set page(margin: 1in)
#set text(font: "New Computer Modern", size: 11pt)

#let ket(x) = $lr(|#x chevron.r)$
#let bra(x) = $lr(chevron.l #x|)$
#let id4 = $bb(1)_4$

= #meta.title

We consider the fidelity as a function of time of a Werner state produced between two nodes in quantum network.

A Werner state is a weighting between a clean, maximally-entangled Bell state and random noise. Its density matrix takes the form

$ rho(w) = w ket(Phi^+) bra(Phi^+) + (1 - w) id4 / 4 $

Here, $id4 / 4$ is defined as maximally mixed state on two qubits:

$
  id4 / 4 &= 1 / 4 ((ket(0) bra(0) + ket(1) bra(1)) times.o (ket(0) bra(0) + ket(1) bra(1))) \
  &= 1 / 4 (ket(0) bra(0) times.o ket(0) bra(0) + ket(0) bra(0) times.o ket(1) bra(1) + ket(1) bra(1) times.o ket(0) bra(0) + ket(1) bra(1) times.o ket(1) bra(1)) \
  &= 1 / 4 (ket(00) bra(00) + ket(01) bra(01) + ket(10) bra(10) + ket(11) bra(11)) \
  &= 1 / 4 mat(
    1, 0, 0, 0;
    0, 1, 0, 0;
    0, 0, 1, 0;
    0, 0, 0, 1;
  )
$

After a Werner state is generated between two links, its fidelity (w.r.t $ket(Phi^+) bra(Phi^+)$) deteriorates. If the generation is perfect, then the state immediately has fidelity 1, meaning that the Werner parameter satisfies $w = 1$. Over time, $w$ degrades to 0, at which point the state is indistinguishable from noise. We are interested in understanding the fidelity as a function of time, $f(t)$.

First, we determine the fidelity of the Werner state as a function of $w$. The fidelity of a state $rho$ with respect to $ket(Phi^+) bra(Phi^+)$ is given by $bra(Phi^+) rho ket(Phi^+)$. Thus for our Werner state specifically, we have

$
  f(w) &= bra(Phi^+) rho(w) ket(Phi^+) \
  &= bra(Phi^+) (w ket(Phi^+) bra(Phi^+) + (1 - w) id4 / 4) ket(Phi^+) \
  &= w + (1 - w) / 4 bra(Phi^+) id4 ket(Phi^+)
$

The expression $bra(Phi^+) id4 ket(Phi^+)$ simplifies as

$
  bra(Phi^+) id4 ket(Phi^+) &= 1 / 2 (bra(00) + bra(11))(ket(00) bra(00) + ket(01) bra(01) + ket(10) bra(10) + ket(11) bra(11))(ket(00) + ket(11)) \
  &= 1 / 2 (bra(00) + bra(11))(ket(00) + ket(11)) \
  &= 1 / 2 (1 + 1) \
  &= 1
$

Thus the fidelity becomes

$
  f(w) &= w + (1 - w) / 4 \
  &= (1 + 3w) / 4
$

Thus for $w = 0$, the fidelity is $1/4$, the expected fidelity between the maximally-mixed, information-less state $id4 / 4$ and a pure entangled state $ket(Phi^+)$. Note that it isn't zero because the maximally-mixed state can return $ket(Phi^+)$ as an output with probability $1/4$.

In networking models [REFERENCE], the Werner parameter $w$ decays with time $t$ as

$ w(t) = w_0 dot e^(-t / t_"coh") $

where $t_"coh"$ is the coherence time between the two quantum memories, and defines the time constant for the decay.

The fidelity as a function of time is then

$ f(t) = (1 + 3 w_0 e^(-t / t_"coh")) / 4 $

== Repeater

Now consider a setup in which we have three nodes $A, R, B$ forming a chain. Alice and Bob own $A, B$, respectively and node $R$ is a repeater. In this setup, $A$ and $B$ cannot directly generate a Werner state among themselves. They can only generate a Werner state with $R$. $R$ can then locally perform entanglement swapping, resulting in a "virtual" Werner state between $A$ and $B$.

There are a few requirements for the virtual link to generate. First, the virtual link can only be generated if both $A R$ and $R B$ links are present. Second,

== Probabilities

Given a link activation probability $p$ with decoherence time $m$, what is the probability that $i$ links are activated within $T$ time steps? We use a binomial distribution since we are dealing with repeated trials (activations) with binary outcomes (probability $p$ and $1 - p$).

Let $X$ be a random variable denoting the number of link activations within $T$ time steps. Then we seek $P(X = i)$ for $i in [0, T - 1]$. Then

$ P(X = i) = ("# possible timings for link activation") times ("probability of " i " links activating") $

An initial attempt suggests that the number of possible activation timings for $i$ links is $binom(T, i)$, however, since no activation attempt may occur for $m - 1$ time steps after activation, there are $(i - 1)(m - 1)$ fewer time steps to choose from. Thus

$ P(X = i) = binom(T - (i - 1)(m - 1), i) times ("probability of " i " links activating") $

The probability of $i$ links activating is not $p^i (1 - p)^(T - i)$, since attempts are halted for $m - 1$ time steps after each of the $i$ activations (for these time steps, $p = 0$). Instead, the probability would be $p^i (1 - p)^(T - i - (i - 1)(m - 1))$. One final issue is that if one of the links activates at $T - m + 1$, then the number of halted attempts is fewer than $m - 1$, and the exponent of $(1 - p)$ changes. The change only happens if a link happens to activate at or after the $(T - m + 1)$'th time step. Thus we must consider each possible time of the last link activation, call it $t$, independently. $t$ begins at the earliest possible time $(i - 1)m$, capturing the event in which links activate eagerly (at $m$ time step intervals, with no delay). It ends at $T - 1$, the final possible link activation time. Then the number of timings to select for $i - 1$ links in $t$ time steps is given in the binomial coefficient. $i$ successful trials occur, giving the $p^i$ factor. Then for each of the $i - 1$ links, there were $(m - 1)$ forced failures. Then, additional forced failures are deducted based on the interval between $t$ and $T - 1$. If $t$ sits exactly $m$ units from $T$, then $m - 1$ forced failures occurred. As $t$ increases, $T - t - 1$ forced failures occur. The $min$ term captures these two cases. With everything, we have

$
  P(X = i) = sum_(t = (i - 1)m)^(T - 1) binom(t - (i - 1)(m - 1), i - 1) times p^i (1 - p)^(T - i - (i - 1)(m - 1) - min(m - 1, T - t - 1))
$

for $0 <= i <= ceil(T / m)$. The expected value for the number of links that are activated within a $T$ step time period is then

$
  bb(E)[X] = sum_(i = 1)^ceil(T / m) sum_(t = (i - 1)m)^(T - 1) i times binom(t - (i - 1)(m - 1), i - 1) times p^i (1 - p)^(T - i - (i - 1)(m - 1) - min(m - 1, T - t - 1))
$

Credit to GPT 6.2 Astra for identifying a nice recurrence relation for $bb(E)[X]$ when parameterized by $T$:

$ bb(E)[X]_T = p(1 + bb(E)[X]_(T - m)) + (1 - p) bb(E)[X]_(T - 1) $

The recurrence helps to calculate the exact expectation value efficiently.
