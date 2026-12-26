import type { CategorySlug, DifficultyLevel } from './taxonomy';

export interface McqItem {
  id: string;
  category: CategorySlug;
  difficulty: DifficultyLevel;
  question: string;
  codeSnippet?: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export const mcqsData: McqItem[] = [
  // =========================================================================
  // 1. VERILOG & RTL DESIGN (verilog-rtl) — 6 Questions
  // =========================================================================
  {
    id: 'mcq-v-1',
    category: 'verilog-rtl',
    difficulty: 'beginner',
    question: 'Which procedural assignment operator should be used inside an edge-triggered sequential block (`always @(posedge clk)`) to accurately model flip-flops without simulation race conditions?',
    options: [
      'Blocking assignment (`=`)',
      'Non-blocking assignment (`<=`)',
      'Continuous assignment (`assign`)',
      'Procedural continuous `force` statement',
    ],
    correctIndex: 1,
    explanation: 'Non-blocking assignments (`<=`) evaluate all right-hand sides concurrently at the rising clock edge and schedule left-hand side register updates in the NBA queue at the end of the timestep, matching physical flip-flop transfer semantics.',
  },
  {
    id: 'mcq-v-2',
    category: 'verilog-rtl',
    difficulty: 'beginner',
    question: 'What is the simulation value at time `t = 0` of an uninitialized 4-state `reg [3:0] count;` versus an undriven `wire data;` in Verilog?',
    options: [
      '`count = 4\'b0000`, `data = 1\'b0`',
      '`count = 4\'bzzzz`, `data = 1\'bxxxx`',
      '`count = 4\'bxxxx`, `data = 1\'bz`',
      'Both initialize cleanly to logic `0`',
    ],
    correctIndex: 2,
    explanation: 'In IEEE 1364 Verilog, 4-state register variables (`reg`, `integer`) start at `X` (unknown) at simulation start, whereas undriven net types (`wire`) float at `Z` (high impedance).',
  },
  {
    id: 'mcq-v-3',
    category: 'verilog-rtl',
    difficulty: 'intermediate',
    question: 'What hardware structure is synthesized when `out` is assigned only inside `if (en)` within a combinational `always @(*)` block?',
    codeSnippet: `always @(*) begin
  if (en) out = d_in;
end`,
    options: [
      'Positive-edge triggered D flip-flop',
      'Combinational AND gate',
      'Transparent level-sensitive D-latch',
      'Tri-state output buffer',
    ],
    correctIndex: 2,
    explanation: 'Because `out` has no assignment when `en == 0`, Verilog semantics require `out` to hold its previous value while `en` is low. Synthesis therefore infers a level-sensitive latch controlled by `en`.',
  },
  {
    id: 'mcq-v-4',
    category: 'verilog-rtl',
    difficulty: 'intermediate',
    question: 'Evaluate the SystemVerilog replication and concatenation expression `{ {2{2\'b10}}, 3\'d5 }` as an 7-bit binary literal:',
    options: [
      '`7\'b1010101`',
      '`7\'b1010011`',
      '`7\'b1010110`',
      '`7\'b0101101`',
    ],
    correctIndex: 0,
    explanation: '`{2{2\'b10}}` expands to `4\'b1010`, and `3\'d5` in binary is `3\'b101`. Concatenating `{4\'b1010, 3\'b101}` yields `7\'b1010101`.',
  },
  {
    id: 'mcq-v-5',
    category: 'verilog-rtl',
    difficulty: 'advanced',
    question: 'Given `reg signed [3:0] x = 4\'b1010;` (`-6`), what is `x >>> 1` versus `x >> 1`?',
    options: [
      '`x >>> 1` = `4\'b1101` (`-3`), `x >> 1` = `4\'b0101` (`+5`)',
      '`x >>> 1` = `4\'b0101` (`+5`), `x >> 1` = `4\'b1101` (`-3`)',
      'Both evaluate to `4\'b1101` because `x` is signed',
      'Both evaluate to `4\'b0101` because shift fills with zeros',
    ],
    correctIndex: 0,
    explanation: 'Arithmetic right shift (`>>>`) preserves the sign bit (MSB `1`) for `signed` operands, yielding `4\'b1101` (`-3`). Logical right shift (`>>`) always zero-fills from the MSB, yielding `4\'b0101`.',
  },
  {
    id: 'mcq-v-6',
    category: 'verilog-rtl',
    difficulty: 'intermediate',
    question: 'What is the result of reduction XNOR `~^(4\'b1101)` in Verilog?',
    options: [
      '`1\'b1`',
      '`1\'b0`',
      '`4\'b0010`',
      '`1\'bx`',
    ],
    correctIndex: 1,
    explanation: 'Bitwise XOR reduction `^4\'b1101` computes `1 ^ 1 ^ 0 ^ 1 = 1\'b1` (odd parity). The reduction XNOR operator `~^` inverts that result, evaluating to `1\'b0` (even parity check).',
  },

  // =========================================================================
  // 2. STATIC TIMING ANALYSIS & CDC (sta-timing) — 6 Questions
  // =========================================================================
  {
    id: 'mcq-sta-1',
    category: 'sta-timing',
    difficulty: 'beginner',
    question: 'Which timing constraint specifies how long data must remain completely stable AFTER the active capture clock edge?',
    options: [
      'Setup time ($t_{setup}$)',
      'Clock-to-Q delay ($t_{cq}$)',
      'Hold time ($t_{hold}$)',
      'Propagation contamination delay ($t_{cd}$)',
    ],
    correctIndex: 2,
    explanation: 'Hold time ($t_{hold}$) is the minimum duration data must stay constant after the clock edge so the capture flip-flop master/slave latch closes cleanly without corruption.',
  },
  {
    id: 'mcq-sta-2',
    category: 'sta-timing',
    difficulty: 'intermediate',
    question: 'How does reducing the operating clock frequency (increasing $T_{clk}$) impact an existing **Hold time violation** on a synchronous register-to-register path?',
    options: [
      'Hold slack improves proportionally with the extra clock period',
      'Hold violation disappears once period exceeds $2 \\times t_{cq}$',
      'It has **zero** effect — hold checks do not depend on clock period $T_{clk}$',
      'It converts the hold failure into a setup violation',
    ],
    correctIndex: 2,
    explanation: 'Hold time checks verify that new data launched on edge $N$ does not race ahead and overwrite old data captured on the **same** edge $N$. Since launch and capture refer to the same clock edge, $T_{clk}$ cancels out of the inequality ($t_{cq} + t_{comb} \\ge t_{hold} + t_{skew}$).',
  },
  {
    id: 'mcq-sta-3',
    category: 'sta-timing',
    difficulty: 'intermediate',
    question: 'When positive clock skew ($T_{skew} = T_{capture} - T_{launch} > 0$) exists on a path, how are Setup and Hold slack affected?',
    options: [
      'Helps Setup slack; hurts Hold slack',
      'Hurts Setup slack; helps Hold slack',
      'Improves both Setup and Hold margins',
      'Degrades both Setup and Hold margins',
    ],
    correctIndex: 0,
    explanation: 'When the capture clock arrives slightly later ($T_{skew} > 0$), combinational data gets extra time to reach the capture flop (helping Setup), but newly launched data also has an easier time racing past the delayed capture edge (hurting Hold).',
  },
  {
    id: 'mcq-sta-4',
    category: 'sta-timing',
    difficulty: 'advanced',
    question: 'Why are multi-bit binary counters NEVER synchronized across asynchronous clock domains using simple parallel 2-FF synchronizers?',
    options: [
      '2-FF synchronizers consume excessive Block RAM resources',
      'Simultaneous multi-bit transitions experience wire skew, letting the destination clock sample illegal mixed bit combinations',
      'Binary counters can only operate with negative-edge resets',
      'Flip-flops cannot register vectors wider than 2 bits in CDC paths',
    ],
    correctIndex: 1,
    explanation: 'When binary `4\'b0111` transitions to `4\'b1000`, all 4 bits toggle concurrently. With trace skew and random metastability resolution per bit, the destination clock can latch impossible jump states like `4\'b1111` or `4\'b0000`. Use Gray code or handshake/FIFO protocols instead.',
  },
  {
    id: 'mcq-sta-5',
    category: 'sta-timing',
    difficulty: 'intermediate',
    question: 'What minimum FIFO depth is required if a write domain runs at `100 MHz` writing bursts of `80` words (80 words in 100 clocks, max rate back-to-back) while the read domain drains continuously at `50 MHz`?',
    options: [
      '20 entries',
      '40 entries',
      '64 entries',
      '80 entries',
    ],
    correctIndex: 1,
    explanation: 'Burst duration = `80 / 100 MHz = 0.8 us`. During `0.8 us`, the `50 MHz` read clock pops `0.8 us * 50 MHz = 40` words. The backlog buffered inside the FIFO at peak burst end is `80 - 40 = 40` entries (round up to next power-of-2 depth `64` in Gray-code hardware). Minimum theoretical FIFO depth = `40` entries.',
  },
  {
    id: 'mcq-sta-6',
    category: 'sta-timing',
    difficulty: 'advanced',
    question: 'What does an **Asynchronous Assert, Synchronous Deassert** Reset Synchronizer protect a circuit against?',
    options: [
      'Dynamic switching power spikes during standby mode',
      'Setup/Hold violations during combinational multiplication',
      'Reset recovery/removal violations causing flip-flops to release reset on different clock cycles',
      'Ground bounce across FPGA I/O banks',
    ],
    correctIndex: 2,
    explanation: 'An un-synchronized external reset releasing near a clock edge violates $t_{recovery}$ / $t_{removal}$, putting different FSM flip-flops in different cycles. A 2-FF reset bridge synchronizes the deassert edge cleanly to `posedge clk`.',
  },

  // =========================================================================
  // 3. VLSI FUNDAMENTALS (vlsi-fundamentals) — 6 Questions
  // =========================================================================
  {
    id: 'mcq-vlsi-1',
    category: 'vlsi-fundamentals',
    difficulty: 'beginner',
    question: 'In a static CMOS inverter, why is steady-state static DC power dissipation theoretically zero at logic `0` and logic `1`?',
    options: [
      'Because input gate oxide acts as an insulator blocking all gate current',
      'Because either the PMOS pull-up or NMOS pull-down transistor is strictly OFF, leaving no direct DC path from $V_{dd}$ to Ground',
      'Because $V_{dd}$ scales down to `0V` when inputs stop switching',
      'Because NMOS mobility cancels PMOS threshold voltage',
    ],
    correctIndex: 1,
    explanation: 'In static CMOS, the Pull-Up Network (PMOS) and Pull-Down Network (NMOS) are complementary: in steady logic states, one network conducts while the other is cut off, eliminating steady-state DC shoot-through current (ignoring tiny subthreshold leakage).',
  },
  {
    id: 'mcq-vlsi-2',
    category: 'vlsi-fundamentals',
    difficulty: 'intermediate',
    question: 'How does CMOS dynamic switching power ($P_{dyn}$) change if core supply voltage ($V_{dd}$) drops from `1.0V` down to `0.8V` while frequency stays constant?',
    options: [
      'Drops by 20%',
      'Drops by 36%',
      'Drops by 50%',
      'Drops by 64%',
    ],
    correctIndex: 1,
    explanation: 'Dynamic power follows $P_{dyn} = \\alpha C_L V_{dd}^2 f$. Reducing $V_{dd}$ to $0.8\\times$ scales power by $0.8^2 = 0.64$, which is a **36% reduction** ($1 - 0.64 = 0.36$).',
  },
  {
    id: 'mcq-vlsi-3',
    category: 'vlsi-fundamentals',
    difficulty: 'intermediate',
    question: 'Why are PMOS transistors typically sized `2x` to `2.5x` wider than NMOS transistors in a balanced symmetric CMOS inverter?',
    options: [
      'Because PMOS threshold voltage $|V_{th,p}|$ is larger than $V_{dd}$',
      'Because hole mobility ($\\mu_p$) in silicon is roughly `2-2.5x` lower than electron mobility ($\\mu_n$), so wider $W_p$ equalizes pull-up and pull-down strength',
      'To reduce parasitic gate capacitance $C_g$',
      'To increase subthreshold leakage current intentionally',
    ],
    correctIndex: 1,
    explanation: 'Electrons travel faster in silicon than holes ($\\mu_n \\approx 2.5 \\mu_p$). Sizing $W_p \\approx 2.5 W_n$ matches pull-up and pull-down on-resistance so $t_{PLH} \\approx t_{PHL}$ and switching threshold sits at $V_{dd}/2$.',
  },
  {
    id: 'mcq-vlsi-4',
    category: 'vlsi-fundamentals',
    difficulty: 'beginner',
    question: 'Under what biasing conditions does an N-channel enhancement MOSFET enter the **Saturation** region?',
    options: [
      '$V_{GS} < V_{th}$',
      '$V_{GS} \\ge V_{th}$ and $V_{DS} < V_{GS} - V_{th}$',
      '$V_{GS} \\ge V_{th}$ and $V_{DS} \\ge V_{GS} - V_{th}$',
      '$V_{GS} = 0$ and $V_{DS} > V_{dd}$',
    ],
    correctIndex: 2,
    explanation: 'Channel inversion occurs when $V_{GS} \\ge V_{th}$. Pinch-off near the drain begins once $V_{DS} \\ge V_{GS} - V_{th}$, entering Saturation where $I_D$ depends primarily on $(V_{GS}-V_{th})^2$.',
  },
  {
    id: 'mcq-vlsi-5',
    category: 'vlsi-fundamentals',
    difficulty: 'advanced',
    question: 'Which Back-End Physical Design step formally verifies that the drawn GDSII polygon layout electrically matches the synthesized gate-level Verilog netlist?',
    options: [
      'DRC (Design Rule Check)',
      'CTS (Clock Tree Synthesis)',
      'LVS (Layout Versus Schematic)',
      'EM (Electromigration Check)',
    ],
    correctIndex: 2,
    explanation: 'DRC validates geometric metal width/spacing foundry rules; **LVS** extracts devices and connectivity from the physical polygons and proves 1-to-1 electrical equivalence against the schematic/netlist.',
  },
  {
    id: 'mcq-vlsi-6',
    category: 'vlsi-fundamentals',
    difficulty: 'advanced',
    question: 'What primary physical issue drove semiconductor foundries below 16nm to migrate from Planar MOSFETs to 3D FinFETs and later Gate-All-Around (GAA) Nanosheets?',
    options: [
      'Short-channel effects (DIBL) and exponential off-state subthreshold leakage caused by weak planar gate control',
      'Inability of copper wires to handle voltages above 5V',
      'Complete breakdown of photolithography reflection beyond 28nm',
      'Elimination of gate oxide capacitance',
    ],
    correctIndex: 0,
    explanation: 'In ultra-short planar channels, the Drain electric field lowers the source barrier (DIBL), preventing the transistor from turning fully OFF. Multi-sided 3D gates (FinFET 3-side, GAA 4-side) restore steep subthreshold slope and low standby leakage.',
  },

  // =========================================================================
  // 4. SYSTEMVERILOG & VERIFICATION (systemverilog-uvm) — 6 Questions
  // =========================================================================
  {
    id: 'mcq-sv-1',
    category: 'systemverilog-uvm',
    difficulty: 'beginner',
    question: 'What compile/elaboration safeguard does SystemVerilog provide when a signal is declared as `logic` instead of `wire`?',
    options: [
      '`logic` automatically initializes registers to zero in ASIC silicon',
      '`logic` forbids multiple procedural or continuous drivers on the same net, flagging accidental contention at compile time',
      '`logic` can hold tri-state high-impedance bidirectional buses safely across two active drivers',
      '`logic` eliminates clock skew during synthesis',
    ],
    correctIndex: 1,
    explanation: '`logic` is strictly single-driver (outside tri-state buses where `wire` is required), so the compiler immediately catches accidental multi-driver contention instead of letting `X` slip into simulation.',
  },
  {
    id: 'mcq-sv-2',
    category: 'systemverilog-uvm',
    difficulty: 'intermediate',
    question: 'How does `always_comb` improve upon legacy Verilog-2001 `always @(*)`?',
    options: [
      '`always_comb` evaluates automatically at simulation time `0` even if inputs haven\'t toggled, checks signals inside called functions, and warns on inferred latches or external multi-drivers',
      '`always_comb` synthesizes directly into flip-flops if a reset is omitted',
      '`always_comb` permits non-blocking `<=` assignments cleanly',
      '`always_comb` skips evaluating if any input equals `1\'bx`',
    ],
    correctIndex: 0,
    explanation: 'IEEE 1800 guarantees `always_comb` runs once at time 0 after initial blocks, adds all signals read inside functions to sensitivity, forbids other processes from driving the same targets, and lets linters/simulators warn on latches.',
  },
  {
    id: 'mcq-sv-3',
    category: 'systemverilog-uvm',
    difficulty: 'intermediate',
    question: 'In SystemVerilog Assertions (SVA), what is the exact timing difference between overlapping (`|->`) and non-overlapping (`|=>`) implication?',
    codeSnippet: `property p1; @(posedge clk) a |-> b; endproperty
property p2; @(posedge clk) a |=> b; endproperty`,
    options: [
      '`p1` checks `b` in the SAME clock cycle `a` holds; `p2` checks `b` ONE clock cycle AFTER `a` holds',
      '`p1` checks `b` one cycle after `a`; `p2` checks `b` immediately on reset',
      '`|=>` requires `b` to stay high forever once `a` asserts',
      'They are identical unless `disable iff` is specified',
    ],
    correctIndex: 0,
    explanation: 'In SVA, `a |-> b` evaluates antecedent `a` and checks consequent `b` starting on that exact same clock tick. `a |=> b` is shorthand for `a |-> ##1 b` (one clock tick later).',
  },
  {
    id: 'mcq-sv-4',
    category: 'systemverilog-uvm',
    difficulty: 'intermediate',
    question: 'Why do SystemVerilog verification classes require a **Virtual Interface** (`virtual bus_if vif;`) to connect to a DUT?',
    options: [
      'Interfaces cannot contain `logic` signals unless declared `virtual`',
      'SystemVerilog `class` objects are dynamic software constructs created at runtime, while static module `interface` instances are structural hardware instantiated at elaboration',
      'Virtual interfaces run 10x faster in FPGA hardware emulation',
      'Virtual interfaces convert blocking `=` assignments into non-blocking `<=`',
    ],
    correctIndex: 1,
    explanation: 'You cannot instantiate a static hardware module or interface inside a dynamic OOP `class`. Holding a `virtual` interface handle lets dynamic verification drivers/monitors dereference static RTL pins at runtime.',
  },
  {
    id: 'mcq-sv-5',
    category: 'systemverilog-uvm',
    difficulty: 'advanced',
    question: 'In UVM (Universal Verification Methodology), what execution order do `build_phase` and `connect_phase` run across the component hierarchy?',
    options: [
      'Both run bottom-up (leaf drivers up to `uvm_test`)',
      '`build_phase` runs top-down (`uvm_test` creates env/agents/children); `connect_phase` runs bottom-up (ports connect cleanly after all children exist)',
      '`build_phase` consumes simulation time; `connect_phase` uses `#1` delays',
      'Phases run in random alphabetic order unless prioritized by `uvm_config_db`',
    ],
    correctIndex: 1,
    explanation: 'UVM runs `build_phase` top-down so parent components can override configs before constructing sub-components, and runs `connect_phase` bottom-up so TLM ports/exports bind cleanly from leaves upward.',
  },
  {
    id: 'mcq-sv-6',
    category: 'systemverilog-uvm',
    difficulty: 'advanced',
    question: 'In constrained-random verification, what occurs when an engineer modifies a `rand` variable using `solve a before b;`?',
    options: [
      'It changes the distribution probability density without shrinking the valid solution space',
      'It restricts valid solver solutions to values where `a > b`',
      'It forces `a` to be randomized without evaluating `constraint` blocks on `b`',
      'It breaks compilation if `a` and `b` are inside the same class',
    ],
    correctIndex: 0,
    explanation: 'Constraints normally treat all solutions uniformly across the full valid space. `solve a before b` forces the solver to pick `a` uniformly first, then satisfy `b`, altering conditional probabilities while preserving the exact legal solution set.',
  },

  // =========================================================================
  // 5. DIGITAL ELECTRONICS (digital-electronics) — 6 Questions
  // =========================================================================
  {
    id: 'mcq-dig-1',
    category: 'digital-electronics',
    difficulty: 'beginner',
    question: 'What is the 8-bit 2\'s complement binary representation of decimal `-19`?',
    options: [
      '`8\'b1001_0011`',
      '`8\'b1110_1100`',
      '`8\'b1110_1101`',
      '`8\'b0001_0011`',
    ],
    correctIndex: 2,
    explanation: '`+19` = `16 + 2 + 1` = `8\'b0001_0011`. Invert bits (1\'s complement) -> `8\'b1110_1100`. Add 1 -> `8\'b1110_1101`.',
  },
  {
    id: 'mcq-dig-2',
    category: 'digital-electronics',
    difficulty: 'beginner',
    question: 'How many 2-to-1 Multiplexers (with no external gates) are needed to construct a single 16-to-1 Multiplexer?',
    options: [
      '4 multiplexers',
      '8 multiplexers',
      '15 multiplexers',
      '16 multiplexers',
    ],
    correctIndex: 2,
    explanation: 'A balanced binary tree of 2:1 MUXes shrinks `16` inputs -> `8` -> `4` -> `2` -> `1`. Total = `8 + 4 + 2 + 1 = 15` multiplexers ($N - 1 = 16 - 1$).',
  },
  {
    id: 'mcq-dig-3',
    category: 'digital-electronics',
    difficulty: 'intermediate',
    question: 'Simplify the Boolean expression $F(A, B, C) = A\\bar{B} + AB + \\bar{A}B$ to its minimal Sum-of-Products form:',
    options: [
      '$A + B$',
      '$A \\cdot B$',
      '$\\bar{A} + B$',
      '$A \\oplus B$',
    ],
    correctIndex: 0,
    explanation: '$A\\bar{B} + AB = A(\\bar{B} + B) = A$. Then $A + \\bar{A}B = (A + \\bar{A})(A + B) = A + B$ via the Absorption/Distributive identity.',
  },
  {
    id: 'mcq-dig-4',
    category: 'digital-electronics',
    difficulty: 'intermediate',
    question: 'How many unused invalid states exist in a 5-bit Johnson (twisted ring) counter out of its total possible binary flip-flop states?',
    options: [
      '10 states',
      '22 states',
      '27 states',
      '32 states',
    ],
    correctIndex: 1,
    explanation: 'An N-bit Johnson counter uses $2N$ valid states out of $2^N$ total flip-flop combinations. For $N=5$: $2 \\times 5 = 10$ used states; unused states = $2^5 - 10 = 32 - 10 = 22$ unused states.',
  },
  {
    id: 'mcq-dig-5',
    category: 'digital-electronics',
    difficulty: 'intermediate',
    question: 'Which statement accurately distinguishes a **Mealy FSM** from a **Moore FSM** for a `101` overlapping sequence detector?',
    options: [
      'Moore outputs respond immediately when input `1` arrives on the same cycle; Mealy outputs lag by 1 clock cycle',
      'Mealy requires 3 states (reset, `1`, `10`) and asserts output on the clock cycle receiving final `1`, whereas Moore requires 4 states (`101` needs a dedicated final state)',
      'Moore FSMs cannot detect overlapping bit patterns',
      'Mealy FSMs always require more flip-flops than Moore FSMs',
    ],
    correctIndex: 1,
    explanation: 'Because a Mealy output depends on both current state AND present input, transitioning on the final `1` immediately asserts `detected` without storing a 4th dedicated state. Moore requires an extra state (`S_101`) so `detected` is purely state-driven.',
  },
  {
    id: 'mcq-dig-6',
    category: 'digital-electronics',
    difficulty: 'advanced',
    question: 'When adding two 8-bit signed 2\'s complement integers, how does hardware detect signed arithmetic **Overflow**?',
    options: [
      'Whenever Carry-Out (`C_out`) of the MSB equals `1`',
      'Whenever Carry-In into the MSB differs from Carry-Out of the MSB (`C_in_msb ^ C_out_msb == 1`)',
      'Whenever the Zero flag and Sign flag are both high',
      'Whenever adding two numbers with opposite signs',
    ],
    correctIndex: 1,
    explanation: 'Unsigned overflow checks `C_out == 1`. Signed 2\'s complement overflow occurs ONLY when two same-sign numbers yield an opposite-sign sum — mathematically identical to `carry_into_MSB ^ carry_out_of_MSB`.',
  },

  // =========================================================================
  // 6. FPGA & SYNTHESIS (fpga-architecture) — 6 Questions
  // =========================================================================
  {
    id: 'mcq-fpga-1',
    category: 'fpga-architecture',
    difficulty: 'beginner',
    question: 'Inside a modern Xilinx 7-Series/UltraScale FPGA, how many arbitrary boolean input variables can ONE single `LUT6` primitive evaluate?',
    options: [
      '2 inputs (NAND/NOR pair)',
      '4 inputs (16 SRAM configuration cells)',
      '6 inputs (64 SRAM configuration cells)',
      '16 inputs directly',
    ],
    correctIndex: 2,
    explanation: 'A `LUT6` stores a $2^6 = 64$-bit truth table inside volatile SRAM configuration bits, implementing any arbitrary combinational function of up to 6 variables in one lookup delay.',
  },
  {
    id: 'mcq-fpga-2',
    category: 'fpga-architecture',
    difficulty: 'intermediate',
    question: 'Why do Xilinx/AMD FPGA design guidelines recommend **synchronous active-high resets** inside fabric flip-flops instead of asynchronous active-low resets?',
    options: [
      'FPGA LUTs cannot synthesize inversions (`!rst_n`) cleanly',
      'ASIC-style async resets consume extra LUT routing or block synthesis of hard DSP48/BRAM registers and prevent folding logic into dedicated active-high SR pins',
      'Asynchronous resets double dynamic clock power on every clock edge',
      'Vivado throws a fatal bitstream error for `negedge rst_n`',
    ],
    correctIndex: 1,
    explanation: 'On Xilinx FPGAs, slice flip-flop control pins (`SR`) natively support synchronous active-high reset/set, and Block RAM / DSP48 input/pipeline registers only reset synchronously (async resets force logic into fabric LUT/FFs).',
  },
  {
    id: 'mcq-fpga-3',
    category: 'fpga-architecture',
    difficulty: 'intermediate',
    question: 'What happens if you attach an asynchronous combinational read (`assign rdata = mem[raddr];`) to a `4096 x 16` Verilog RAM array targeting an Artix-7 FPGA?',
    options: [
      'Vivado infers one single hard `BRAM36` tile automatically',
      'Synthesis cannot map combinational reads to synchronous hard BRAM tiles and builds the memory out of thousands of fabric LUTs (Distributed RAM) + giant MUXes',
      'Synthesis replaces `mem` cleanly with DSP48 slices',
      'The design runs faster because combinational reads save 1 cycle of latency',
    ],
    correctIndex: 1,
    explanation: 'FPGA Block RAM tiles are strictly clocked synchronous memories (`rdata <= mem[raddr]` inside `always @(posedge clk)`). Async reads disable BRAM inference and burn huge amounts of fabric LUTs.',
  },
  {
    id: 'mcq-fpga-4',
    category: 'fpga-architecture',
    difficulty: 'beginner',
    question: 'Which hard silicon block in an FPGA performs high-speed `25x18`-bit signed Multiply-Accumulate (`A * B + C`) operations without consuming fabric LUTs?',
    options: [
      'MMCM / PLL Clock Tile',
      'DSP48 Slice',
      'CARRY4 Fast Chain',
      'IOB (Input/Output Block)',
    ],
    correctIndex: 1,
    explanation: 'DSP48 slices contain dedicated hardwired signed multipliers, pre-adders, and 48-bit accumulators designed for FIR filters, FFTs, and matrix MAC pipelines at 450+ MHz.',
  },
  {
    id: 'mcq-fpga-5',
    category: 'fpga-architecture',
    difficulty: 'advanced',
    question: 'When constraining an external `125 MHz` clock in a Vivado `.xdc` file, which constraint defines an `8.0 ns` period with a 50% duty cycle on port `eth_rx_clk`?',
    options: [
      '`set_false_path -period 8.0 [get_ports eth_rx_clk]`',
      '`create_clock -period 8.000 -name eth_clk [get_ports eth_rx_clk]`',
      '`set_max_delay 8.0 -to [get_ports eth_rx_clk]`',
      '`derive_clock_uncertainty -period 125 [get_ports eth_rx_clk]`',
    ],
    correctIndex: 1,
    explanation: '`create_clock -period 8.000` defines a `1 / 8 ns = 125 MHz` primary clock (defaulting to `{0.000 4.000}` 50% duty cycle when `-waveform` is omitted).',
  },
  {
    id: 'mcq-fpga-6',
    category: 'fpga-architecture',
    difficulty: 'intermediate',
    question: 'Why does most modern FPGA silicon lose its programmed hardware circuit configuration immediately when power is removed?',
    options: [
      'FPGA LUTs and switch-matrix routing configurations reside in volatile **SRAM** memory cells reloaded from external SPI Flash at power-on',
      'FPGAs store hardware circuits inside internal DRAM capacitors',
      'Bitstreams decay due to clock jitter during power-off',
      'CMOS antifuses reset back to high impedance when cooled',
    ],
    correctIndex: 0,
    explanation: 'SRAM-based FPGAs store both LUT truth tables and interconnect routing switches in volatile SRAM bits, requiring a nonvolatile SPI Flash/SD card or JTAG download upon every power-up.',
  },

  // =========================================================================
  // 7. RTL BUG HUNT (rtl-bug-hunt) — 6 Questions
  // =========================================================================
  {
    id: 'mcq-bug-1',
    category: 'rtl-bug-hunt',
    difficulty: 'intermediate',
    question: 'In Verilog, if `sel === 1\'bx`, what output does `if (sel) y = a; else y = b;` assign?',
    options: [
      'Propagates `y = \'x` across all differing bits',
      'Keeps `y` frozen at its previous cycle value',
      'Evaluates `1\'bx` as false and silently takes the `else` branch (`y = b`) — known as X-optimism',
      'Triggers a runtime simulator fatal crash',
    ],
    correctIndex: 2,
    explanation: 'In Verilog procedural `if (cond)`, unknown `x` and high-Z `z` evaluate as falsy (`0`). Thus `if (1\'bx)` falls into the `else` branch and hides upstream initialization/CDC bugs!',
  },
  {
    id: 'mcq-bug-2',
    category: 'rtl-bug-hunt',
    difficulty: 'intermediate',
    question: 'Spot the hidden arithmetic bug when adding signed `a` (`-5`) and unsigned `b` (`+10`) below:',
    codeSnippet: `input wire signed [7:0] a;
input wire        [7:0] b;
output wire signed [8:0] sum;
assign sum = a + b;`,
    options: [
      '`sum` truncates to 7 bits before sign extension',
      'Mixing signed `a` and unsigned `b` forces BOTH operands to **unsigned** (`8\'hFB = 251`), giving `+261` instead of `+5`',
      '`assign` cannot operate on `signed` ports',
      '`a` and `b` must have unequal widths before addition',
    ],
    correctIndex: 1,
    explanation: 'IEEE Verilog states that an arithmetic operation is unsigned if ANY operand is unsigned. `a` (`-5`, bits `1111_1011`) becomes unsigned `251`, causing `sum` to become `+261` (`9\'d261`). Always wrap unsigned `b` as `$signed({1\'b0, b})`.',
  },
  {
    id: 'mcq-bug-3',
    category: 'rtl-bug-hunt',
    difficulty: 'beginner',
    question: 'What bug lurks in `always @(a or sel) y = sel ? a : b;` inside a combinational MUX?',
    options: [
      'Using `=` instead of `<=` produces a race condition',
      'Missing `b` in the sensitivity list causes RTL simulation to miss transitions on `b` while `sel == 0`, disagreeing with synthesized hardware',
      'Ternary operator `? :` cannot be used inside `always` blocks',
      'Sensitivity lists must always include `posedge clk`',
    ],
    correctIndex: 1,
    explanation: 'Because `b` is omitted from `@(a or sel)`, changes on `b` fail to wake up the procedural block in simulation while synthesis builds a full MUX. Replace with `always @(*)` or `always_comb`.',
  },
  {
    id: 'mcq-bug-4',
    category: 'rtl-bug-hunt',
    difficulty: 'advanced',
    question: 'Why does gating a clock with `assign gclk = clk & enable;` fail ASIC signoff?',
    options: [
      'AND gates cannot pass high-frequency square waves cleanly',
      'If `enable` changes or glitches while `clk == 1`, `gclk` emits clipped runt pulses violating flip-flop timing and introducing uncontrolled clock skew',
      '`gclk` converts sequential registers into combinational loops',
      '`enable` must be inverted before gating',
    ],
    correctIndex: 1,
    explanation: 'Raw combinational AND gates on clocks pass glitches directly whenever `enable` moves during the high phase of `clk`. ASIC designs use latch-based Integrated Clock Gating (ICG) cells that sample `enable` while `clk` is low.',
  },
  {
    id: 'mcq-bug-5',
    category: 'rtl-bug-hunt',
    difficulty: 'intermediate',
    question: 'Why should `casex` be banned from synthesizable RTL priority decoders in favor of `casez`?',
    options: [
      '`casex` ignores all branches after the `default` clause',
      '`casex` treats actual incoming `X` bits on request inputs as wildcards, causing false branch matches that mask real uninitialized `X` bugs',
      '`casez` automatically infers priority encoders whereas `casex` builds latches',
      '`casex` is unsupported by SystemVerilog simulators',
    ],
    correctIndex: 1,
    explanation: '`casex` treats both `z` and `x` in the expression as don\'t-cares. If an upstream reset bug leaves inputs at `4\'bxxxx`, `casex` matches the top priority pattern silently instead of flagging an `X` mismatch.',
  },
  {
    id: 'mcq-bug-6',
    category: 'rtl-bug-hunt',
    difficulty: 'beginner',
    question: 'Inspect this 8-bit adder: `wire [7:0] sum = a + b; wire carry = (a + b) >> 8;`. Why is `carry` ALWAYS `0` when `a` and `b` are 8-bit wires?',
    options: [
      'Because `(a + b)` inside `(a + b) >> 8` is self-determined as 8 bits wide, discarding bit 8 before right-shifting!',
      'Because `>> 8` divides by 256 in signed notation only',
      'Because `carry` must be assigned inside `always_comb`',
      'Because Verilog shifts evaluate left-to-right',
    ],
    correctIndex: 0,
    explanation: 'Inside `(a + b) >> 8`, the shift operator\'s right operand does not widen the left operand! Thus `a + b` evaluates at `max(width(a), width(b)) = 8` bits, truncates the carry bit immediately, and shifting 8 bits right by 8 yields `0`. Write `assign {carry, sum} = a + b;` instead.',
  },

  // =========================================================================
  // 8. SEMICONDUCTOR INTERVIEWS (interview-prep) — 6 Questions
  // =========================================================================
  {
    id: 'mcq-int-1',
    category: 'interview-prep',
    difficulty: 'beginner',
    question: 'In a Ready/Valid (`valid` / `ready`) AXI-style streaming handshake, when is data officially accepted by the downstream consumer?',
    options: [
      'Whenever `valid` is high, regardless of `ready`',
      'On every rising clock edge where BOTH `valid === 1` AND `ready === 1`',
      'On the falling edge after `valid` pulses high for 1 cycle',
      'Only when `valid` falls from 1 to 0',
    ],
    correctIndex: 1,
    explanation: 'Data transfer (beat completion) occurs exclusively on the active `posedge clk` where `valid && ready` is true. If `valid == 1` and `ready == 0`, the upstream sender must hold `valid` and `data` constant until `ready` asserts.',
  },
  {
    id: 'mcq-int-2',
    category: 'interview-prep',
    difficulty: 'intermediate',
    question: 'To cleanly design a 50% duty cycle Divide-by-3 (`f_clk / 3`) clock divider in Verilog using positive-edge and negative-edge flops, how do you form the final output?',
    options: [
      'AND together two mod-3 counters shifted by 1 full cycle',
      'Track a mod-3 counter on `posedge clk` (`pos_cnt`), register a half-cycle delayed copy on `negedge clk`, and OR the two overlapping 1-cycle active signals',
      'Divide by 6 using a standard binary counter',
      'Feed the clock through three cascaded inverters',
    ],
    correctIndex: 1,
    explanation: 'A `pos_cnt == 0` pulse lasts `1.0` clock period (`33.3%` of 3 cycles). Delaying it by `0.5` cycles via a `negedge clk` flop creates a second `1.0`-cycle pulse shifted by `0.5`. OR-ing them yields `1.5` cycles HIGH and `1.5` cycles LOW = exact **50% duty cycle** divide-by-3!',
  },
  {
    id: 'mcq-int-3',
    category: 'interview-prep',
    difficulty: 'intermediate',
    question: 'Which statement explains why One-Hot FSM state encoding (`3\'b001, 3\'b010, 3\'b100`) often outperforms Binary encoding inside FPGAs?',
    options: [
      'One-Hot uses fewer flip-flops for large FSMs with 16+ states',
      'Each state is decoded by testing a SINGLE flip-flop bit (`state[S_IDLE]`), yielding super-shallow next-state LUT logic and higher $f_{max}$ inside flop-rich FPGAs',
      'One-Hot makes asynchronous resets completely unnecessary',
      'Binary encoding cannot represent Moore state machines',
    ],
    correctIndex: 1,
    explanation: 'FPGAs have abundant flip-flops paired with every LUT. One-Hot encoding eliminates wide N-bit equality comparators in next-state logic, reducing critical-path LUT levels at the expense of 1 flip-flop per state.',
  },
  {
    id: 'mcq-int-4',
    category: 'interview-prep',
    difficulty: 'advanced',
    question: 'How do you transfer a **single-cycle fast pulse** safely from a `200 MHz` clock domain (`clk_fast`) into a slower `50 MHz` clock domain (`clk_slow`) without missing pulses?',
    options: [
      'Connect `pulse_in` directly through a standard 2-FF level synchronizer',
      'Invert `pulse_in` inside a toggle T-flip-flop in `clk_fast`, synchronize that toggled level across 2 FFs in `clk_slow`, then XOR stage 2 and stage 3 outputs (`q2 ^ q3`) to reconstruct a 1-cycle `clk_slow` pulse',
      'Increase the width of `clk_slow` using a PLL',
      'Use blocking assignments inside `clk_slow`',
    ],
    correctIndex: 1,
    explanation: 'A 1-cycle `200 MHz` (`5ns`) pulse can easily slip between two `50 MHz` (`20ns`) rising edges! Converting the pulse to a persistent **toggle edge** guarantees `clk_slow` catches the transition, and an edge-detector (`^`) turns it back into a clean 1-cycle pulse in the destination domain.',
  },
  {
    id: 'mcq-int-5',
    category: 'interview-prep',
    difficulty: 'intermediate',
    question: 'When multiplying a number by constant `10` in hardware RTL without using an expensive multiplier/DSP block, what shift-and-add identity is used?',
    options: [
      '`(x << 4) - (x << 2)`',
      '`(x << 3) + (x << 1)`',
      '`(x << 3) + x`',
      '`(x << 2) + (x << 1)`',
    ],
    correctIndex: 1,
    explanation: '$10x = 8x + 2x = (x \\ll 3) + (x \\ll 1)$. Shifts by constant powers of 2 cost zero logic gates (pure wire routing), leaving only a single lightweight adder!',
  },
  {
    id: 'mcq-int-6',
    category: 'interview-prep',
    difficulty: 'advanced',
    question: 'What is the hardware purpose of adding a **Skid Buffer** (register slice) on a Ready/Valid (`valid`/`ready`) pipeline interface?',
    options: [
      'To convert valid/ready buses into tri-state bidirectional pins',
      'To break combinational backward timing paths on `ready` while maintaining 100% full throughput (zero bubble cycles) via a 1-entry overflow storage register',
      'To double the clock frequency on the upstream producer',
      'To synchronize across two asynchronous clocks',
    ],
    correctIndex: 1,
    explanation: 'Registering `ready` directly drops throughput to 50% (or loses data in flight when backpressured). A skid buffer registers BOTH `valid/data` and `ready` cleanly by capturing 1 in-flight "skid" beat in a spare register whenever downstream stalls.',
  },
];
