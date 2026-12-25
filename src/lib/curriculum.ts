import type { LabDefinition, LabId, PredictionChoice } from "./types";

export const LABS: LabDefinition[] = [
  {
    id: "mechanics",
    order: 1,
    title: "Deep-Space Inertia",
    shortTitle: "Space Inertia",
    discipline: "Newtonian Mechanics",
    researchCitation: "Hestenes, Wells & Swackhamer (1992), Force Concept Inventory",
    prevalenceStat: "74% of intro physics students predict curved or decaying motion",
    problemSummary:
      "Students pass F = ma formula exams while still believing an invisible 'impetus' fades out whenever an engine turns off.",
    predictionQuestion:
      "A cargo probe drifts steadily to the right in deep space (no gravity, no air). Its side thruster fires straight UPWARD for 2 seconds, then shuts off completely. Sketch the path the probe follows AFTER the thruster shuts off!",
    predictionContext:
      "Drag directly from the glowing CUTOFF point on the oscilloscope canvas below—or pick a quick trajectory preset. Our geometric classifier will simulate YOUR exact drawn law.",
    inputKind: "sketch-trajectory",
    choices: [
      {
        id: "impetus-decay",
        label: "Curves back toward horizontal as the upward push fades away",
        shortTitle: "Impetus Decay",
        description:
          "The probe rises at first, then bends back toward its original horizontal path as the thruster's effect wears off.",
        isCorrect: false,
        misconceptionId: "fci-impetus-decay",
        misconceptionName: "Impetus Decay Fallacy",
        faultSummary:
          "Your mental model treats velocity as a fuel that 'leaks' away without a continuous engine—an Earth-friction habit imported into empty space.",
        lawViolated: "Newton's First Law (Conservation of Momentum in Zero Net Force)",
        prevalenceNote: "Held by ~62% of pre-instruction physics students (FCI Item 8).",
      },
      {
        id: "force-hijack",
        label: "Turns sharply upward (90°), replacing the original horizontal motion",
        shortTitle: "Force Hijack",
        description:
          "The upward thruster overrides the rightward drift, so the probe moves straight upward after the burn.",
        isCorrect: false,
        misconceptionId: "fci-dominant-force",
        misconceptionName: "Dominant-Force Override",
        faultSummary:
          "Your mental model lets the newest force erase existing perpendicular momentum instead of adding vectors independently.",
        lawViolated: "Vector Superposition of Independent Velocity Components",
        prevalenceNote: "Held by ~18% of introductory mechanics learners.",
      },
      {
        id: "force-equals-velocity",
        label: "Stops moving shortly after the thruster shuts off",
        shortTitle: "Force = Velocity",
        description:
          "Once no force is acting on the probe, motion cannot continue and the probe coasts to a halt.",
        isCorrect: false,
        misconceptionId: "fci-force-velocity",
        misconceptionName: "Aristotelian Force-Velocity Conflation",
        faultSummary:
          "Your mental model equates net force with velocity (F ∝ v) rather than acceleration (F = ma).",
        lawViolated: "Newton's First & Second Laws (F = ma, not F = mv)",
        prevalenceNote: "Classic Aristotelian pre-Newtonian intuition.",
      },
      {
        id: "newtonian-diagonal",
        label: "Travels in a straight diagonal line forever at constant speed",
        shortTitle: "Straight Diagonal",
        description:
          "The probe keeps both its rightward speed and the newly gained upward speed, locking into a straight diagonal path.",
        isCorrect: true,
        misconceptionId: "none",
        misconceptionName: "Newtonian Inertial Model",
        faultSummary:
          "Your prediction matches Newtonian mechanics: with zero net force after cutoff, both vx and vy remain constant.",
        lawViolated: "None — consistent with Newton's First Law",
        prevalenceNote: "Only ~20–26% of students choose this before conceptual-conflict labs.",
      },
    ],
    realityPrincipleTitle: "Zero Net Force Preserves Both Velocity Components",
    realityPrincipleFormula: "F_net = 0  ⇒  dv_x/dt = 0  and  dv_y/dt = 0",
    realityExplanation:
      "During the 2-second burn, upward thrust accelerates vy from 0 while vx stays untouched. The instant the thruster stops, net force drops to zero—so nothing exists in vacuum to shrink either vx or vy. Our intuition misfires because on Earth, air drag and friction silently apply an opposing force.",
    feynmanPrompt:
      "Explain in 1–2 plain sentences WHY the probe moves in a straight diagonal line after the thruster turns off—and why our everyday intuition expects it to bend or slow down.",
    feynmanSampleStrong:
      "Because there is no net force or air friction in deep space after cutoff, both the horizontal and upward velocity components stay constant, producing a straight diagonal path.",
    causalLinks: [
      {
        id: "zero-net-force",
        label: "Zero net force / vacuum",
        promptHint: "Mention that no net force, friction, or air drag acts after shutoff.",
        patterns: [
          "no force",
          "no net force",
          "zero force",
          "net force is zero",
          "zero net force",
          "no friction",
          "air friction",
          "no air",
          "vacuum",
          "no drag",
          "nothing stops",
          "nothing slows",
          "unopposed",
        ],
      },
      {
        id: "vector-persistence",
        label: "Both vx & vy persist",
        promptHint: "Explain that both the original rightward speed and gained upward speed remain constant.",
        patterns: [
          "both",
          "horizontal and vertical",
          "rightward and upward",
          "vx",
          "vy",
          "components",
          "constant velocity",
          "stay constant",
          "remains constant",
          "keeps its",
          "inertia",
          "momentum",
        ],
      },
      {
        id: "straight-resultant",
        label: "Straight diagonal trajectory",
        promptHint: "Connect constant velocity components to a straight diagonal line (not curving back).",
        patterns: [
          "straight",
          "diagonal",
          "constant direction",
          "doesn't curve",
          "does not curve",
          "linear path",
          "resultant",
        ],
      },
    ],
    transferQuestion: {
      scenario:
        "Transfer Check: A puck glides North across frictionless ice at 4 m/s. A brief gust of wind pushes it East for 1 second, then stops completely. What happens next?",
      options: [
        {
          id: "t-curve-north",
          label: "It curves back toward North as the East push wears off.",
          isCorrect: false,
          explanation:
            "That's impetus decay again—without friction, the Eastward velocity component never wears off.",
        },
        {
          id: "t-straight-ne",
          label: "It glides in a straight Northeast line indefinitely at constant speed.",
          isCorrect: true,
          explanation:
            "Correct! Both Northward and Eastward velocity components persist unchanged with zero net force.",
        },
        {
          id: "t-pure-east",
          label: "It switches to moving purely East.",
          isCorrect: false,
          explanation:
            "The East gust only changes Eastward velocity; it cannot erase the puck's existing Northward momentum.",
        },
      ],
    },
  },
  {
    id: "bayesian",
    order: 2,
    title: "Rare-Disease Paradox",
    shortTitle: "Bayesian Paradox",
    discipline: "Probability & Reasoning",
    researchCitation: "Eddy (1982) & Gigerenzer (2003), Base-Rate Neglect in Medical Diagnosis",
    prevalenceStat: "85% of medical students & clinicians overestimate posterior odds by 8x+",
    problemSummary:
      "Even trained doctors confuse 'test accuracy when sick' with 'probability of being sick given a positive test' when a condition is rare.",
    predictionQuestion:
      "A screening test is 95% sensitive (catches 95% of sick people) and has a 10% false-positive rate on healthy people. The condition affects 1% of the population (10 in 1,000). A random patient tests POSITIVE. What is the probability they actually have the condition?",
    predictionContext:
      "Drag the prediction slider to your intuitive percentage before seeing the 1,000-person cohort breakdown.",
    inputKind: "probability-slider",
    realityPrincipleTitle: "False Positives From a Huge Healthy Base Swamps a Rare Condition",
    realityPrincipleFormula: "P(D | +) = (0.01 × 0.95) / (0.01 × 0.95 + 0.99 × 0.10) ≈ 8.8%",
    realityExplanation:
      "Out of 1,000 people, only 10 are sick (~9.5 test positive). Meanwhile 990 are healthy—and 10% of 990 produces 99 false alarms! Out of ~108.5 total positive results, only 9.5 are truly sick (8.8%). Visualizing natural frequencies out of 1,000 instantly cures the illusion.",
    feynmanPrompt:
      "Explain in 1–2 plain sentences WHY a 95%-accurate test still yields less than a 10% chance of actually having the disease when the disease is rare.",
    feynmanSampleStrong:
      "Because 99% of people are healthy, even a 10% false-positive rate creates far more false alarms (99) than true cases from the tiny sick group (about 10), so most positive results come from healthy people.",
    causalLinks: [
      {
        id: "base-rate-size",
        label: "Rare base rate / large healthy group",
        promptHint: "Point out that the disease is rare (1%) so the healthy population is vastly larger (99%).",
        patterns: [
          "rare",
          "base rate",
          "prevalence",
          "99%",
          "990",
          "mostly healthy",
          "many more healthy",
          "healthy people",
          "tiny",
          "1%",
          "small number of sick",
        ],
      },
      {
        id: "false-positives-outnumber",
        label: "False positives outnumber true positives",
        promptHint: "Compare the count of false positives (~99) against true positives (~9.5).",
        patterns: [
          "false positive",
          "false alarm",
          "outnumber",
          "more false",
          "swamp",
          "99",
          "most positive",
          "overwhelm",
          "exceed",
        ],
      },
      {
        id: "conditional-ratio",
        label: "True positives divided by all positives",
        promptHint: "Note that the chance depends on the ratio of true positives out of ALL positive results.",
        patterns: [
          "ratio",
          "fraction",
          "total positive",
          "all positive",
          "most positive",
          "positive results come from",
          "out of",
          "among those who test positive",
          "share of positive",
          "proportion",
          "bayes",
        ],
      },
    ],
    transferQuestion: {
      scenario:
        "Transfer Check: An automated plagiarism detector flags 99% of real cheaters and falsely flags 5% of honest essays. In a school where only 0.5% of essays actually cheat, what happens to most flagged essays?",
      options: [
        {
          id: "t-99-guilty",
          label: "About 99% of flagged essays are real cheaters because the detector is 99% accurate.",
          isCorrect: false,
          explanation:
            "That confuses P(Flag | Cheat) with P(Cheat | Flag) and ignores the 99.5% honest base rate.",
        },
        {
          id: "t-mostly-false",
          label: "Over 90% of flagged essays are actually honest students (false alarms).",
          isCorrect: true,
          explanation:
            "Correct! Out of 1,000 essays, ~5 are cheaters (~5 flagged) while 995 are honest (~50 falsely flagged), so ~91% of flags are false alarms.",
        },
        {
          id: "t-50-50",
          label: "Roughly 50% are cheaters and 50% are honest.",
          isCorrect: false,
          explanation:
            "50 false positives vs. 5 true positives is a 10-to-1 ratio, not 50/50.",
        },
      ],
    },
  },
  {
    id: "calculus",
    order: 3,
    title: "Slope vs. Accumulation",
    shortTitle: "Rate vs. Total",
    discipline: "Calculus & Change",
    researchCitation: "Bezuidenhout (1998) & Orton (1983), Rate-Accumulation Conflation",
    prevalenceStat: "68% of Calculus I students pick the rate peak instead of the zero-crossing",
    problemSummary:
      "Learners confuse 'how fast something is flowing IN' with 'how full the tank is', assuming total volume drops the moment inflow slows down.",
    predictionQuestion:
      "A smart reservoir starts with 40 kL of water. The graph shows its NET FLOW RATE r(t) over 10 hours: inflow peaks at t = 2.5 h (+20 kL/h), slows down while staying positive until t = 6.0 h (0 kL/h), then drains negatively from 6 to 10 h. Click directly on the graph to pin the exact time t when the reservoir is FULLEST!",
    predictionContext:
      "Look closely at the vertical axis: it measures flow RATE (kL per hour), not water volume (kL). Click or drag anywhere along the curve to drop your prediction pin.",
    inputKind: "graph-pin",
    choices: [
      {
        id: "peak-rate",
        label: "t = 2.5 h — right at the highest peak of the curve",
        shortTitle: "Rate Peak (t = 2.5 h)",
        description:
          "The curve reaches its highest point at t = 2.5 h, so the tank must be fullest there.",
        isCorrect: false,
        misconceptionId: "calc-peak-conflation",
        misconceptionName: "Graph-as-Picture / Value-Rate Conflation",
        faultSummary:
          "Your mental model reads the rate graph as if it were the volume itself—causing your simulated tank to magically lose water while positive inflow is still pouring in!",
        lawViolated: "Fundamental Theorem of Calculus (V'(t) = r(t) > 0 means V(t) is still rising)",
        prevalenceNote: "Selected by ~68% of first-year calculus students.",
      },
      {
        id: "steepest-drop",
        label: "t = 4.2 h — where the curve slopes downward most steeply",
        shortTitle: "Inflection (t = 4.2 h)",
        description:
          "The biggest change in the graph happens halfway down the slope.",
        isCorrect: false,
        misconceptionId: "calc-derivative-confusion",
        misconceptionName: "Second-Derivative Extremum Confusion",
        faultSummary:
          "Your mental model confuses maximum deceleration of flow (r'' = 0) with maximum accumulated total.",
        lawViolated: "First-Derivative Test for Accumulation Extrema",
        prevalenceNote: "Common among students juggling f, f', and f''.",
      },
      {
        id: "zero-crossing",
        label: "t = 6.0 h — right where the flow rate crosses from positive to negative",
        shortTitle: "Zero-Crossing (t = 6.0 h)",
        description:
          "As long as r(t) > 0, water is still being added. Volume peaks the exact moment flow hits 0 before turning negative.",
        isCorrect: true,
        misconceptionId: "none",
        misconceptionName: "Signed-Area Accumulation Model",
        faultSummary:
          "Your prediction matches calculus reality: positive flow keeps adding volume even while slowing down, peaking at r(t) = 0.",
        lawViolated: "None — consistent with the Fundamental Theorem of Calculus",
        prevalenceNote: "Distinguishes true rate comprehension from pattern-matching peaks.",
      },
      {
        id: "end-time",
        label: "t = 10.0 h — at the very end of the 10-hour window",
        shortTitle: "End Time (t = 10 h)",
        description: "Water accumulates throughout the entire interval up to the end.",
        isCorrect: false,
        misconceptionId: "calc-ignore-sign",
        misconceptionName: "Unsigned Accumulation Fallacy",
        faultSummary:
          "Your mental model ignores that negative flow (r(t) < 0) after t = 6 h removes water from the reservoir.",
        lawViolated: "Signed Area Property of Definite Integrals",
        prevalenceNote: "Occurs when negative rate values are treated as 'slower addition'.",
      },
    ],
    realityPrincipleTitle: "Slowing Inflow Is Still Inflow Until Rate Crosses Zero",
    realityPrincipleFormula: "V(t) = V₀ + ∫₀ᵗ r(u) du   ⇒   V_max occurs where r(t) changes + to −",
    realityExplanation:
      "Between t = 2.5 h and t = 6.0 h, the flow rate decreases from +20 to 0 kL/h—meaning the faucet is being turned down, NOT turned into a drain. Every positive kL/h still adds positive area to the tank until t = 6.0 h, when outflow finally begins.",
    feynmanPrompt:
      "Explain in 1–2 plain sentences WHY the tank keeps getting fuller between t = 2.5 h and t = 6.0 h even though the flow-rate graph is going downward.",
    feynmanSampleStrong:
      "Even though the flow rate is slowing down after 2.5 hours, the rate is still positive, so water is still pouring into the tank until the rate crosses zero at 6 hours and begins draining.",
    causalLinks: [
      {
        id: "positive-rate",
        label: "Rate is still positive (> 0)",
        promptHint: "State that r(t) remains positive (above zero) between 2.5 h and 6.0 h.",
        patterns: [
          "still positive",
          "above zero",
          "> 0",
          "greater than zero",
          "positive flow",
          "positive rate",
          "still flowing in",
          "still pouring",
          "still entering",
        ],
      },
      {
        id: "still-adding",
        label: "Slowing inflow still adds volume",
        promptHint: "Clarify that slowing down inflow still increases total volume (accumulates area).",
        patterns: [
          "still add",
          "still fill",
          "still rising",
          "still increas",
          "keeps adding",
          "accumulat",
          "adds water",
          "more water",
          "area under",
        ],
      },
      {
        id: "zero-turning-point",
        label: "Draining only starts at zero-crossing",
        promptHint: "Identify t = 6 h (zero crossing / negative flow) as the moment volume starts dropping.",
        patterns: [
          "crosses zero",
          "hits zero",
          "reaches zero",
          "becomes negative",
          "turns negative",
          "below zero",
          "draining",
          "outflow",
          "t = 6",
          "6 hours",
          "6.0",
        ],
      },
    ],
    transferQuestion: {
      scenario:
        "Transfer Check: A startup's monthly net cashflow (profit per month) drops from +$50k in January to +$10k in April, hits $0 in May, and becomes -$20k in June. In which month is the startup's bank account balance HIGHEST?",
      options: [
        {
          id: "t-jan",
          label: "January, because monthly profit peaked at +$50k.",
          isCorrect: false,
          explanation:
            "January had the fastest growth rate, not the highest bank balance—February through April still added positive cash!",
        },
        {
          id: "t-may",
          label: "May, right before monthly cashflow turns negative.",
          isCorrect: true,
          explanation:
            "Correct! Positive monthly profit keeps raising total cash until cashflow crosses zero in May.",
        },
        {
          id: "t-june",
          label: "June, because the company operated the longest.",
          isCorrect: false,
          explanation:
            "Negative cashflow (-$20k) in June drains cash from the May peak.",
        },
      ],
    },
  },
  {
    id: "complexity",
    order: 4,
    title: "The Scaling Cliff",
    shortTitle: "Scaling Cliff",
    discipline: "CS Algorithms",
    researchCitation: "Gal-Ezer & Zur (2004), Algorithmic Efficiency Misconceptions in CS",
    prevalenceStat: "71% of novice programmers anchor on small-n benchmark speed",
    problemSummary:
      "Developers pick an O(n²) routine because it runs 4× faster on a 1,000-item test—forgetting that quadratic growth detonates latency at production scale.",
    predictionQuestion:
      "On a small benchmark of n = 1,000 users, Algorithm A (O(n²)) finishes in 10 ms while Algorithm B (O(n log n)) finishes in 40 ms (4× slower!). Your app suddenly scales 100× to n = 100,000 users. How do their runtimes compare now?",
    predictionContext:
      "Input size n increases by a factor of 100 (from 1,000 to 100,000). Think about how many operations each algorithm performs.",
    inputKind: "choices",
    choices: [
      {
        id: "linear-extrapolation",
        label: "A stays 4× faster (~1 second vs. ~4 seconds)",
        shortTitle: "Linear Scaling (4× faster)",
        description:
          "100× more data means 100× more work for both algorithms, so A keeps its 4× lead.",
        isCorrect: false,
        misconceptionId: "cs-linear-extrapolation",
        misconceptionName: "Linear Extrapolation Fallacy",
        faultSummary:
          "Your mental model scales every algorithm linearly (100× n ⇒ 100× time), hiding the 10,000× quadratic explosion that crashes production!",
        lawViolated: "Asymptotic Quadratic Scaling ((100n)² = 10,000 × n²)",
        prevalenceNote: "The #1 intuition trap causing real-world database & API outages.",
      },
      {
        id: "roughly-tied",
        label: "They become roughly tied (~5–10 seconds each)",
        shortTitle: "Roughly Tied",
        description:
          "Algorithm A slows down somewhat faster, closing the initial gap to a tie.",
        isCorrect: false,
        misconceptionId: "cs-mild-penalty",
        misconceptionName: "Underestimated Superlinear Growth",
        faultSummary:
          "Your mental model underestimates how violently n² diverges past the crossover point (n ≈ 5,200).",
        lawViolated: "Dominance of Higher-Order Growth Terms",
        prevalenceNote: "Common when reasoning intuitively without computing the crossover ratio.",
      },
      {
        id: "quadratic-explosion",
        label: "A collapses to ~100 seconds while B finishes in ~6.7 seconds (~15× faster!)",
        shortTitle: "Quadratic Cliff (~15× slower)",
        description:
          "100× input multiplies O(n²) work by 100² = 10,000× (100 s), while O(n log n) only grows ~167× (~6.7 s).",
        isCorrect: true,
        misconceptionId: "none",
        misconceptionName: "Asymptotic Growth Model",
        faultSummary:
          "Your prediction captures asymptotic dominance: constant factors lose completely once n passes the crossover threshold.",
        lawViolated: "None — consistent with asymptotic complexity analysis",
        prevalenceNote: "Essential for engineering resilient software systems.",
      },
      {
        id: "hardware-fixes-it",
        label: "A becomes slower, but a 5× faster CPU makes A beat B again",
        shortTitle: "Hardware Rescue",
        description:
          "Upgrading the server hardware easily restores Algorithm A's benchmark lead.",
        isCorrect: false,
        misconceptionId: "cs-hardware-anchoring",
        misconceptionName: "Constant-Factor Hardware Illusion",
        faultSummary:
          "Your mental model assumes a 5× hardware speedup beats a 15× asymptotic gap—and at n = 1,000,000 the gap explodes to 125×!",
        lawViolated: "Invariance of Asymptotic Dominance Under Constant Speedups",
        prevalenceNote: "Frequently seen in premature micro-optimization debates.",
      },
    ],
    realityPrincipleTitle: "Asymptotic Order Always Overwhelms Constant Factors",
    realityPrincipleFormula: "T_A(100n) = 10,000 · T_A(n)   vs.   T_B(100n) ≈ 167 · T_B(n)",
    realityExplanation:
      "At n = 1,000, A's tiny constant factor hides its O(n²) nature. By n ≈ 5,200, B overtakes A. At n = 100,000, A performs 10,000× more operations (100,000 ms = 100 s) while B only scales by 100 × log₂(100,000)/log₂(1,000) ≈ 166.7× (6.67 s). Even a 10× faster CPU can't save A.",
    feynmanPrompt:
      "Explain in 1–2 plain sentences WHY Algorithm A wins at 1,000 items yet catastrophically loses at 100,000 items.",
    feynmanSampleStrong:
      "At small input sizes Algorithm A has smaller setup overhead, but when n increases 100 times, O(n²) work squares to 10,000 times as many operations while O(n log n) only grows about 167 times, overwhelming the initial lead.",
    causalLinks: [
      {
        id: "small-overhead",
        label: "Small-n constant factor advantage",
        promptHint: "Explain why A looked faster initially (lower constant factor / setup overhead at small n).",
        patterns: [
          "constant",
          "overhead",
          "small",
          "1,000",
          "1000",
          "setup",
          "initially",
          "at first",
          "startup",
        ],
      },
      {
        id: "quadratic-squaring",
        label: "100× input ⇒ 10,000× quadratic work",
        promptHint: "Show that O(n²) squares the scale factor (100² = 10,000×).",
        patterns: [
          "square",
          "10,000",
          "10000",
          "n^2",
          "n²",
          "quadratic",
          "multiplies by itself",
          "exponentially faster growth",
          "grows much faster",
        ],
      },
      {
        id: "asymptotic-crossover",
        label: "Growth order beats initial lead",
        promptHint: "Note that O(n log n) grows much more gently (~167×) and overtakes A past the crossover point.",
        patterns: [
          "n log n",
          "overtake",
          "crossover",
          "cross",
          "dominate",
          "outweigh",
          "overwhelm",
          "167",
          "slower growth",
          "scales better",
        ],
      },
    ],
    transferQuestion: {
      scenario:
        "Transfer Check: You double the number of database rows from 50,000 to 100,000. A nested-loop O(n²) join query previously took 3 seconds. Approximately how long will it take now?",
      options: [
        {
          id: "t-6s",
          label: "About 6 seconds (2× the rows ⇒ 2× the time).",
          isCorrect: false,
          explanation:
            "That's linear extrapolation—nested loops compare every row against every row!",
        },
        {
          id: "t-12s",
          label: "About 12 seconds (2× the rows ⇒ 2² = 4× the time).",
          isCorrect: true,
          explanation:
            "Correct! Doubling n multiplies an O(n²) workload by 2² = 4, jumping from 3 s to ~12 s.",
        },
        {
          id: "t-3.5s",
          label: "About 3.5 seconds, because modern CPUs cache extra rows.",
          isCorrect: false,
          explanation:
            "Caching alters constant factors but cannot prevent a 4× increase in pair comparisons.",
        },
      ],
    },
  },
];

export function getLabById(id: LabId): LabDefinition {
  const found = LABS.find((l) => l.id === id);
  if (!found) throw new Error(`Unknown lab id: ${id}`);
  return found;
}

export function classifyBayesianPrediction(predictedPercent: number): {
  isCorrect: boolean;
  choice: PredictionChoice;
} {
  if (predictedPercent <= 18) {
    return {
      isCorrect: true,
      choice: {
        id: "bayes-calibrated",
        label: `${predictedPercent}% (Near true posterior 8.8%)`,
        shortTitle: "Bayesian Calibrated",
        description: "Recognized that rare base rate produces far more false positives than true cases.",
        isCorrect: true,
        misconceptionId: "none",
        misconceptionName: "Bayesian Base-Rate Reasoning",
        faultSummary:
          "Your prediction accounts for the 1% base rate—avoiding the trap that catches 85% of clinicians.",
        lawViolated: "None — calibrated to Bayes' Theorem",
        prevalenceNote: "Only ~15% of respondents intuitively estimate below 18%.",
      },
    };
  }
  if (predictedPercent >= 70) {
    return {
      isCorrect: false,
      choice: {
        id: "bayes-prosecutor",
        label: `${predictedPercent}% (Prosecutor's Fallacy)`,
        shortTitle: "Base-Rate Neglect",
        description: "Anchored directly on the 95% test sensitivity while ignoring the 1% prevalence.",
        isCorrect: false,
        misconceptionId: "bayes-inverse-fallacy",
        misconceptionName: "Base-Rate Neglect (Inverse Fallacy)",
        faultSummary: `For ${predictedPercent}% of positive tests to be truly sick, either the disease would have to infect ~${Math.min(
          98,
          Math.round((predictedPercent * 0.1) / (0.95 * (100 - predictedPercent) + predictedPercent * 0.1) * 100)
        )}% of everyone—or the test could only allow 1 false alarm per 1,000 healthy people!`,
        lawViolated: "Bayes' Theorem: P(D | +) ≠ P(+ | D)",
        prevalenceNote: "Documented in >80% of physicians by Eddy (1982) and Gigerenzer (2003).",
      },
    };
  }
  return {
    isCorrect: false,
    choice: {
      id: "bayes-midpoint",
      label: `${predictedPercent}% (Compromise Heuristic)`,
      shortTitle: "Partial Base-Rate Discount",
      description: "Discounted from 95% somewhat, but still severely underestimated healthy false alarms.",
      isCorrect: false,
      misconceptionId: "bayes-underweighting",
      misconceptionName: "Base-Rate Underweighting",
      faultSummary: `Even at ${predictedPercent}%, your mental model assumes far fewer healthy false positives than the 99 false alarms generated by 990 healthy people.`,
      lawViolated: "Proportional Weighting of Prior Odds vs. Likelihood Ratio",
      prevalenceNote: "Common 'split-the-difference' heuristic when reasoning in abstract percentages.",
    },
  };
}
