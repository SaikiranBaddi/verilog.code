import type { CategorySlug, DifficultyLevel, TrackSlug } from './taxonomy';

export interface CourseLesson {
  id: string;
  title: string;
  duration: string;
  summary: string;
  markdown: string;
  revisionPoints: string[];
  relatedMcqCategory: CategorySlug;
  relatedInterviewIds: string[];
}

export interface CourseModule {
  id: string;
  title: string;
  duration: string;
  summary: string;
  lessons: CourseLesson[];
}

export interface CourseItem {
  slug: string;
  title: string;
  category: CategorySlug;
  level: DifficultyLevel;
  tracks: TrackSlug[];
  duration: string;
  tagline: string;
  description: string;
  learningOutcomes: string[];
  modules: CourseModule[];
  relatedProjectSlugs: string[];
}

export const coursesData: CourseItem[] = [
  {
    slug: 'verilog-rtl-masterclass',
    title: 'Verilog HDL & Synthesizable RTL Masterclass',
    category: 'verilog-rtl',
    level: 'beginner',
    tracks: ['beginner-vlsi', 'rtl-design', 'fpga-engineering'],
    duration: '8 Hours',
    tagline: 'From your first Verilog module to glitch-free Moore FSMs, ALUs, and self-checking testbenches.',
    description: 'Complete self-paced engineering guide to Verilog HDL. Learn hardware concurrency, wire vs reg, IEEE event queue scheduling for blocking (=) vs non-blocking (<=), latch prevention, synthesizable FSM templates, and simulation testbenches.',
    learningOutcomes: [
      'Write clean ANSI-style Verilog modules with parameterized ports and widths',
      'Explain why wire vs reg differs cleanly from synthesis flip-flop inference',
      'Prevent simulation race conditions and understand Active vs NBA event regions',
      'Design latch-free combinational decoders, priority encoders, and N-bit ALUs',
      'Implement deterministic 3-process Moore & Mealy Finite State Machines',
      'Verify designs with clock generators, self-checking tasks, and VCD waveform dumps',
    ],
    relatedProjectSlugs: ['parametric-8bit-alu', 'traffic-light-moore-fsm', 'round-robin-bus-arbiter'],
    modules: [
      {
        id: 'verilog-m1',
        title: 'Module 1: Hardware Mindset, Modules & Data Types',
        duration: '2.5 Hours',
        summary: 'Understand parallel hardware execution vs software loops, ANSI module ports, wire vs reg, and Verilog operators.',
        lessons: [
          {
            id: 'hdl-mindset-modules',
            title: '1.1 HDL Concurrency & ANSI Module Architecture',
            duration: '35 min',
            summary: 'Why Verilog describes simultaneous hardware blocks, simulation vs synthesis, and ANSI module syntax.',
            relatedMcqCategory: 'verilog-rtl',
            relatedInterviewIds: ['int-wire-reg-logic', 'int-sim-synthesis-mismatch'],
            markdown: `# 1. Hardware Mindset vs Software Execution

Unlike Python or C — which step sequentially instruction-by-instruction on a single CPU thread — **Verilog HDL describes physical electronic hardware operating concurrently in parallel**. Every continuous \`assign\`, instantiated sub-module, and \`always\` block on a chip is electrically alive at the same exact nanosecond.

## 2. The 4 Abstraction Levels

| Abstraction Level | Primary Construct | Typical Purpose | Synthesizable? |
| :--- | :--- | :--- | :--- |
| **Behavioral / RTL** | \`always @(posedge clk)\`, \`if/case\` | Production chip & FPGA source code | **Yes** (within coding rules) |
| **Dataflow** | \`assign y = (a & b) \\| c;\` | Combinational glue logic equations | **Yes** |
| **Gate Level** | \`nand g1(y, a, b);\` | Post-synthesis netlists from EDA tools | **Yes** |
| **Switch Level** | \`nmos n1(out, in, gate);\` | Low-level transistor modeling | Rarely |

## 3. Clean ANSI Module Structure

Always declare port direction, net/variable kind, and bit width directly inside the module header, and connect sub-modules using **Named Port Mapping** (\`.port(signal)\`) instead of positional lists:

\`\`\`verilog:full_adder.v
module full_adder (
  input  wire a,
  input  wire b,
  input  wire cin,
  output wire sum,
  output wire cout
);
  assign sum  = a ^ b ^ cin;
  assign cout = (a & b) | (b & cin) | (a & cin);
endmodule
\`\`\`

## 4. Common Beginner Mistakes
- Putting time delays like \`#10\` inside RTL modules intended for synthesis (synthesis tools strip \`#delay\` silently!).
- Using positional instantiation \`full_adder fa(x, y, z, s, c)\`: reordering a port later breaks connections silently with zero compiler errors.`,
            revisionPoints: [
              'All modules and continuous assignments run concurrently in parallel hardware.',
              'Named port instantiation (.port(signal)) eliminates silent pin-swap bugs.',
              'Avoid #delay and initial blocks inside synthesizable ASIC RTL.',
            ],
          },
          {
            id: 'wire-vs-reg-operators',
            title: '1.2 Wire vs Reg, Vectors & Crucial Operators',
            duration: '40 min',
            summary: 'Debunking the wire vs reg myth, bit slicing, reduction operators, replication, and shift semantics.',
            relatedMcqCategory: 'verilog-rtl',
            relatedInterviewIds: ['int-wire-reg-logic'],
            markdown: `# 1. Wire vs Reg: The Most Misunderstood Pair

A common beginner trap is thinking \`reg\` always turns into a physical D Flip-Flop. **It does not!**

- **\`wire\` (Net):** Represents a physical copper trace driven continuously by \`assign\` or sub-module outputs. It stores zero state and floats to \`z\` when undriven.
- **\`reg\` (Variable):** Simply a procedural storage target required whenever a signal sits on the left-hand side inside an \`always\` or \`initial\` block.
  - Inside \`always @(*)\`, a \`reg\` synthesizes into **combinational logic gates / wires**.
  - Inside \`always @(posedge clk)\`, a \`reg\` synthesizes into **edge-triggered D Flip-Flops**.

## 2. Operator Summary With Hardware Pitfalls

\`\`\`verilog:operators_demo.v
wire [3:0] a = 4'b1010;
wire [3:0] b = 4'b1100;

wire [3:0] bw_and   = a & b;          // Bitwise: 4'b1000
wire       log_and  = a && b;         // Logical: 1'b1 (both non-zero!)
wire       red_xor  = ^a;             // Reduction parity: 1^0^1^0 = 1'b0
wire [7:0] sign_ext = {{4{a[3]}}, a}; // Replication sign extension: 8'b1111_1010
\`\`\`

> **Pitfall Alert:** Never confuse bitwise \`&\` with logical \`&&\`. Evaluating \`4'b1010 && 4'b0101\` gives \`1'b1\` (true && true), whereas bitwise \`4'b1010 & 4'b0101\` gives \`4'b0000\`!`,
            revisionPoints: [
              'wire drives continuously via assign; reg stores targets assigned inside procedural blocks.',
              'Reduction operators collapse an N-bit vector down to a 1-bit parity/OR/AND flag.',
              'Replication syntax is {N{expr}} — e.g. {{4{in[3]}}, in} for 4-to-8 sign extension.',
            ],
          },
        ],
      },
      {
        id: 'verilog-m2',
        title: 'Module 2: Procedural Blocks, Scheduling & Latch Prevention',
        duration: '2.5 Hours',
        summary: 'Deep dive into blocking vs NBA event queues, combinational completeness, and arithmetic width pitfalls.',
        lessons: [
          {
            id: 'blocking-vs-nonblocking',
            title: '2.1 Blocking (=) vs Non-Blocking (<=) Execution Semantics',
            duration: '45 min',
            summary: 'Understand Active vs NBA simulator queues and why blocking assignments inside clocked always blocks break pipelines.',
            relatedMcqCategory: 'verilog-rtl',
            relatedInterviewIds: ['int-blocking-nba'],
            markdown: `# 1. Why Execution Semantics Matter

In Verilog, every \`always\` block models concurrent hardware triggers, yet statements *inside* a \`begin ... end\` block follow procedural ordering rules governed by **blocking (\`=\`)** or **non-blocking (\`<=\`)** operators.

## 2. Side-by-Side Hardware Synthesis Proof

Compare building a 2-stage pipeline shift register from \`d\` -> \`q1\` -> \`q2\`:

\`\`\`verilog:pipe_comparison.v
// BUGGY: Uses blocking '=' inside sequential clocked always!
// Synthesizes to ONLY ONE register because q2 reads the updated q1 immediately!
always @(posedge clk) begin
  q1 = d;
  q2 = q1;
end

// CORRECT: Uses non-blocking '<='!
// Both RHS values (d and OLD q1) sample concurrently before either updates -> 2 Flip-Flops!
always @(posedge clk) begin
  q1 <= d;
  q2 <= q1;
end
\`\`\`

## 3. Golden Synthesis Rules
1. Use **blocking (\`=\`)** in combinational \`always @(*)\` / \`always_comb\` blocks.
2. Use **non-blocking (\`<=\`)** in sequential \`always @(posedge clk)\` / \`always_ff\` blocks.
3. Never mix \`=\` and \`<=\` on target registers within the same block.`,
            revisionPoints: [
              'Blocking = updates LHS immediately in Active queue; Non-blocking <= commits in NBA queue.',
              'Use <= in sequential blocks to prevent cycle-collapse and inter-block race conditions.',
            ],
          },
          {
            id: 'combinational-latch-prevention',
            title: '2.2 Combinational Design, ALUs & Zero-Latch Discipline',
            duration: '45 min',
            summary: 'How incomplete conditionals infer transparent latches, and writing latch-free priority encoders and ALUs.',
            relatedMcqCategory: 'rtl-bug-hunt',
            relatedInterviewIds: ['int-inferred-latches'],
            markdown: `# 1. What Causes an Inferred Latch?

If an \`always @(*)\` combinational block specifies what an output equals when \`cond == 1\`, **without** specifying what happens when \`cond == 0\`, Verilog requires the signal to remember its old state — forcing synthesis to insert a **transparent latch**!

\`\`\`verilog:priority_enc_clean.v
module priority_enc_4to2 (
  input  wire [3:0] req,
  output reg  [1:0] code,
  output reg        valid
);
  always @(*) begin
    // Safe top defaults erase latch risk across EVERY downstream branch!
    code  = 2'b00;
    valid = 1'b1;

    if      (req[3]) code = 2'b11;
    else if (req[2]) code = 2'b10;
    else if (req[1]) code = 2'b01;
    else if (req[0]) code = 2'b00;
    else             valid = 1'b0;
  end
endmodule
\`\`\`

## 2. Sensitivity List Completeness
Always write \`always @(*)\` (or SystemVerilog \`always_comb\`) instead of manual lists like \`always @(req[3] or req[2])\`, so missing signals never desynchronize simulation from gates.`,
            revisionPoints: [
              'Assign default values to ALL outputs on the first lines inside always @(*).',
              'Include default: inside every case statement.',
            ],
          },
        ],
      },
      {
        id: 'verilog-m3',
        title: 'Module 3: Sequential Logic, FSMs & Verification Testbenches',
        duration: '3 Hours',
        summary: 'Resets, parameterized counters, 3-process Moore/Mealy FSMs, and self-checking Verilog testbenches.',
        lessons: [
          {
            id: 'fsm-design-testbenches',
            title: '3.1 Synthesizable 3-Process FSMs & Self-Checking Testbenches',
            duration: '50 min',
            summary: 'Build clean parameterized Finite State Machines and verify them with clock/reset tasks and assertions.',
            relatedMcqCategory: 'interview-prep',
            relatedInterviewIds: ['int-moore-mealy-fsm', 'int-sequence-detector-1011'],
            markdown: `# 1. The 3-Process Finite State Machine Standard

Partitioning an FSM into three clear blocks avoids glitches, clarifies timing boundaries, and makes waveforms effortless to inspect:
1. **State Register (\`always @(posedge clk)\`)**: Updates \`state <= next_state;\` exclusively with non-blocking \`<=\`.
2. **Next-State Logic (\`always @(*)\`)**: Pure combinational \`case (state)\` computing \`next_state\`.
3. **Output Logic**: Either combinational Moore \`case (state)\` or registered lookahead outputs for ultra-clean external pins.

\`\`\`verilog:seq_101_moore.v
module seq_101_moore (
  input  wire clk,
  input  wire rst_n,
  input  wire din,
  output wire detected
);
  localparam [1:0] S_IDLE = 2'd0, S_1 = 2'd1, S_10 = 2'd2, S_101 = 2'd3;
  reg [1:0] state, next_state;

  always @(posedge clk or negedge rst_n) begin
    if (!rst_n) state <= S_IDLE;
    else        state <= next_state;
  end

  always @(*) begin
    next_state = S_IDLE;
    case (state)
      S_IDLE: next_state = din ? S_1   : S_IDLE;
      S_1:    next_state = din ? S_1   : S_10;
      S_10:   next_state = din ? S_101 : S_IDLE;
      S_101:  next_state = din ? S_1   : S_10; // Overlap preserved cleanly!
      default: next_state = S_IDLE;
    endcase
  end

  assign detected = (state == S_101);
endmodule
\`\`\`

## 2. Writing a Self-Checking Testbench
Drive inputs cleanly on negative edges (or \`@ (posedge clk); sig <= val;\` NBA) so the DUT captures stable signals with zero setup race, and compare expected results automatically instead of manually eyeballing waveforms.`,
            revisionPoints: [
              'Moore outputs depend purely on state; Mealy outputs react immediately to inputs.',
              'Always preserve overlapping sequence tails when returning from terminal match states.',
              'Use $dumpfile + $dumpvars for VCD debugging alongside automated $display/$fatal checks.',
            ],
          },
        ],
      },
    ],
  },

  {
    slug: 'vlsi-cmos-fundamentals',
    title: 'VLSI Fundamentals, CMOS Physics & ASIC Design Flow',
    category: 'vlsi-fundamentals',
    level: 'beginner',
    tracks: ['beginner-vlsi'],
    duration: '6 Hours',
    tagline: 'Bridge silicon physics to industrial ASIC tapeouts: MOSFET regions, CMOS VTC, power scaling & P&R.',
    description: 'Master silicon engineering fundamentals from semiconductor doping and MOSFET equations to static CMOS inverters, dynamic/leakage power optimization, and the full RTL-to-GDSII physical design flow.',
    learningOutcomes: [
      'Trace semiconductor evolution from SSI chips through billion-transistor SoCs',
      'Analyze NMOS and PMOS cutoff, linear/triode, and saturation IV characteristics',
      'Evaluate static CMOS inverter Voltage Transfer Curves (VTC) and noise margins',
      'Quantify dynamic, short-circuit, and subthreshold leakage power dissipation',
      'Walk cleanly through Front-End Synthesis/DFT and Back-End Floorplanning, CTS & LVS',
    ],
    relatedProjectSlugs: ['riscv-rv32i-single-cycle'],
    modules: [
      {
        id: 'vlsi-m1',
        title: 'Module 1: Semiconductors, MOSFETs & CMOS Logic Gates',
        duration: '3 Hours',
        summary: 'Silicon crystal doping, MOSFET terminal operation, static CMOS pull-up/pull-down duality, and transistor sizing.',
        lessons: [
          {
            id: 'mosfet-regions-cmos',
            title: '1.1 MOSFET Physics, Regions & Static CMOS Inverters',
            duration: '50 min',
            summary: 'How gate bias forms an inversion channel, linear vs saturation math, and why complementary CMOS burns zero static DC power.',
            relatedMcqCategory: 'vlsi-fundamentals',
            relatedInterviewIds: ['int-pipelining-critical-path', 'int-low-power-icg'],
            markdown: `# 1. Why Complementary CMOS Dominates Silicon

Before CMOS, NMOS-only logic burned steady DC current whenever outputs sat at logic \`0\`. **Complementary MOS (CMOS)** pairs an active **PMOS Pull-Up Network (PUN)** connected to $V_{dd}$ with a **dual NMOS Pull-Down Network (PDN)** connected to Ground ($V_{ss}$).

In steady logic states:
- When \`In = 0\`: PMOS is ON (Linear), NMOS is OFF (Cutoff) -> \`Out = VDD\` cleanly with zero DC current.
- When \`In = 1\`: NMOS is ON (Linear), PMOS is OFF (Cutoff) -> \`Out = GND\` cleanly with zero DC current.

## 2. NMOS I-V Operating Regimes

| Operating Mode | Terminal Conditions | Channel Behavior |
| :--- | :--- | :--- |
| **Cutoff** | $V_{GS} < V_{th}$ | No inversion channel; only tiny subthreshold leakage flows |
| **Linear / Triode** | $V_{GS} \\ge V_{th}, \\quad V_{DS} < V_{GS} - V_{th}$ | Continuous resistive channel from Source to Drain |
| **Saturation** | $V_{GS} \\ge V_{th}, \\quad V_{DS} \\ge V_{GS} - V_{th}$ | Channel pinches off near Drain; acts as quadratic current source |

## 3. Building Complementary CMOS Gates
Remember **Duality**:
- **NMOS PDN** passes strong \`0\`s: **Series** NMOS = NAND pull-down (\`A & B\`), **Parallel** NMOS = NOR pull-down (\`A | B\`).
- **PMOS PUN** passes strong \`1\`s: Dual topology — **Parallel** PMOS for NAND, **Series** PMOS for NOR!
Because CMOS networks invert naturally, **2-input NAND** takes \`4\` transistors, whereas **2-input AND** takes \`6\` (NAND + Inverter).`,
            revisionPoints: [
              'PMOS connects in parallel for NAND and series for NOR; NMOS does the opposite.',
              'Size PMOS ~2.0x to 2.5x wider than NMOS to match rise and fall edge delays.',
              'Dynamic power scales quadratically with supply voltage: P_dyn = alpha * C_L * Vdd^2 * f.',
            ],
          },
        ],
      },
      {
        id: 'vlsi-m2',
        title: 'Module 2: Industrial ASIC Flow — RTL to GDSII Tapeout',
        duration: '3 Hours',
        summary: 'Logic synthesis, DFT scan insertion, floorplanning, Clock Tree Synthesis (CTS), routing, and physical DRC/LVS signoff.',
        lessons: [
          {
            id: 'asic-flow-signoff',
            title: '2.1 Front-End Synthesis to Back-End CTS & Tapeout',
            duration: '45 min',
            summary: 'Step-by-step lifecycle converting verified RTL + SDC constraints into foundry GDSII photomasks.',
            relatedMcqCategory: 'vlsi-fundamentals',
            relatedInterviewIds: ['int-dft-scan-chains', 'int-fpga-vs-asic'],
            markdown: `# 1. The Complete ASIC Design Pipeline

Every modern SoC goes through two tightly verified worlds before wafer fabrication:

1. **Front-End Design:** Architecture -> Verilog/SV RTL -> Lint/CDC -> UVM Verification -> **Logic Synthesis** (maps RTL + SDC timing constraints + \`.lib\` cells into a Gate-Level Netlist) -> **DFT Scan Insertion** & Formal Equivalence Checking (LEC).
2. **Back-End Physical Design (P&R):** **Floorplanning** (die outline, macro SRAM placement, VDD/VSS power grid) -> **Standard Cell Placement** -> **Clock Tree Synthesis (CTS)** (inserts balanced buffer trees for low skew) -> **Global & Detailed Routing** (M1–M12 metal layers).
3. **Signoff:** Final RC parasitic extraction -> **PrimeTime STA** across PVT corners -> **DRC** (foundry geometric rules) + **LVS** (layout electrically matches netlist) -> **GDSII Tapeout**!`,
            revisionPoints: [
              'Clock Tree Synthesis (CTS) inserts clock buffers ONLY after standard cell placement finishes.',
              'DRC verifies foundry polygon geometry rules; LVS verifies physical netlist equivalence.',
            ],
          },
        ],
      },
    ],
  },

  {
    slug: 'digital-logic-foundations',
    title: 'Digital Electronics, Boolean Simplification & Sequential Logic',
    category: 'digital-electronics',
    level: 'beginner',
    tracks: ['beginner-vlsi', 'fpga-engineering'],
    duration: '5.5 Hours',
    tagline: 'Two\'s complement arithmetic, Gray K-Maps, combinational blocks, flip-flops & synchronous counters.',
    description: 'Build an unshakable foundation in digital logic: number bases, signed overflow, De Morgan minimization, Karnaugh maps, combinational blocks (Muxes, Adders, Encoders), flip-flop timing, and registers/counters.',
    learningOutcomes: [
      'Compute Two\'s complement arithmetic and check signed overflow cleanly',
      'Minimize 4-variable Boolean functions with Gray-ordered Karnaugh Maps and Don\'t Cares',
      'Build Adders, Priority Encoders, Multiplexers, and Comparators from truth tables',
      'Master SR, D, T, and JK Flip-Flop excitation tables and counter design',
    ],
    relatedProjectSlugs: ['traffic-light-moore-fsm', 'parametric-8bit-alu'],
    modules: [
      {
        id: 'dig-m1',
        title: 'Module 1: Number Systems, Boolean Laws & K-Maps',
        duration: '2.5 Hours',
        summary: 'Two\'s complement signed arithmetic, De Morgan duality, and K-map prime implicant optimization.',
        lessons: [
          {
            id: 'twos-comp-kmaps',
            title: '1.1 Two\'s Complement, Overflow & 4-Var K-Map Grouping',
            duration: '45 min',
            summary: 'Why hardware uses 2s complement over sign-magnitude and how Gray-ordered K-Maps minimize gates.',
            relatedMcqCategory: 'digital-electronics',
            relatedInterviewIds: ['int-sequence-detector-1011'],
            markdown: `# 1. Why Two's Complement Arithmetic Wins

In **Two's Complement**, an $N$-bit signed vector spans $-2^{N-1}$ through $+2^{N-1} - 1$ (e.g., 8-bit signed runs from \`-128\` to \`+127\`). Addition and subtraction share the **exact same ripple/CLA adder hardware**!
- Negate \`x\`: invert every bit (\`~x\`) and add \`1\`.
- **Signed Overflow Detection:** Adding two negative numbers that yields positive MSB \`0\`, or two positive numbers yielding negative MSB \`1\`, sets overflow = \`carry_into_MSB ^ carry_out_of_MSB\`.

## 2. Karnaugh Map Column Ordering
Always label 2-variable K-Map axes in **Gray code**: \`00, 01, 11, 10\` so physically touching squares differ by **exactly 1 variable** (turning \`AB + AB'\` into \`A\`).`,
            revisionPoints: [
              'Signed overflow occurs when adding same-sign operands wraps past the MSB range.',
              'K-map groups must be rectangular powers of two (1, 2, 4, 8, 16) including edge wrap-around.',
            ],
          },
        ],
      },
      {
        id: 'dig-m2',
        title: 'Module 2: Flip-Flops, Shift Registers & Counters',
        duration: '3 Hours',
        summary: 'Latches vs edge-triggered flip-flops, D/T/JK equations, SISO/SIPO/PIPO registers, and Johnson counters.',
        lessons: [
          {
            id: 'flip-flops-counters',
            title: '2.1 Flip-Flop Excitation Tables, Ring & Johnson Counters',
            duration: '50 min',
            summary: 'Understanding master-slave edge capture, synchronous vs ripple counters, and twisted Johnson ring modulo counts.',
            relatedMcqCategory: 'digital-electronics',
            relatedInterviewIds: ['int-rtl-mod-n-counter', 'int-edge-detector'],
            markdown: `# 1. Latches vs Flip-Flops

- **Level-Sensitive Latch:** Transparent while \`Enable == 1\` (passes input straight through to \`Q\`). Dangerous in synchronous loops!
- **Edge-Triggered Flip-Flop:** Master-Slave dual-latch pair where one latch captures while the other isolates, updating \`Q\` **exclusively** on the instant rising/falling clock edge!

## 2. Ring vs Johnson Counters

| Architecture | Feedback Connection | Distinct Valid States ($N$ bits) | Unused States |
| :--- | :--- | :--- | :--- |
| **Ring Counter** | Non-inverted: \`D_0 = Q_{N-1}\` | $N$ states | $2^N - N$ |
| **Johnson Counter** | Inverted: \`D_0 = ~Q_{N-1}\` | $2N$ states (glitch-free Gray-like!) | $2^N - 2N$ |`,
            revisionPoints: [
              'Master-slave flip-flops sample only on active clock edges, isolating cycles.',
              'An N-bit Johnson counter generates 2N states with single-bit transitions per clock.',
            ],
          },
        ],
      },
    ],
  },

  {
    slug: 'systemverilog-verification-uvm',
    title: 'SystemVerilog for RTL Design & Digital Verification (SVA/UVM)',
    category: 'systemverilog-uvm',
    level: 'intermediate',
    tracks: ['verification-sv-uvm', 'rtl-design'],
    duration: '7 Hours',
    tagline: 'Bridge Verilog to IEEE 1800: always_ff/always_comb, interfaces, SVA assertions, coverage & UVM.',
    description: 'Modern verification and clean SystemVerilog design practices: intent-enforcing always_ff/always_comb, modport interfaces, race-free clocking blocks, SystemVerilog Assertions (SVA), functional covergroups, and UVM testbench components.',
    learningOutcomes: [
      'Replace error-prone wire/reg declarations with compile-checked SystemVerilog logic and enums',
      'Eliminate testbench-vs-DUT races using interface clocking blocks and virtual interfaces',
      'Verify protocol handshakes cycle-accurately using SVA overlapping and non-overlapping properties',
      'Navigate UVM build/connect/run phases, sequences, drivers, scoreboards, and TLM analysis ports',
    ],
    relatedProjectSlugs: ['axi4-lite-slave-regs', 'round-robin-bus-arbiter'],
    modules: [
      {
        id: 'sv-m1',
        title: 'Module 1: Clean SystemVerilog Synthesis & Interfaces',
        duration: '3.5 Hours',
        summary: 'logic, enum, struct, always_comb/always_ff, interfaces, modports, and clocking blocks.',
        lessons: [
          {
            id: 'sv-design-upgrades',
            title: '1.1 Intent-Specific Blocks (`always_comb` / `always_ff`) & Modports',
            duration: '45 min',
            summary: 'Eliminate legacy Verilog latch and multi-driver bugs natively using SystemVerilog compile checks.',
            relatedMcqCategory: 'systemverilog-uvm',
            relatedInterviewIds: ['int-sv-interface-clocking', 'int-axi4-valid-ready-rules'],
            markdown: `# 1. Why Industry Switched to SystemVerilog RTL

Legacy Verilog allowed accidental multi-drivers and incomplete \`@(...)\` lists silently. **SystemVerilog** introduces strict hardware intent keywords:
- **\`always_comb\`**: Runs once at simulation time \`0\`, captures function internals automatically, and forbids external drivers.
- **\`always_ff\`**: Tells linters and synthesis explicitly that **flip-flops** must be inferred — non-blocking \`<=\` expected.
- **\`always_latch\`**: Documents intentional level-sensitive latches explicitly when needed in low-power ICG cells!`,
            revisionPoints: [
              'Use wire only for bidirectional tri-state inout buses; use logic everywhere else.',
              'Clocking blocks enforce #1step input sampling and post-edge driving.',
            ],
          },
        ],
      },
      {
        id: 'sv-m2',
        title: 'Module 2: SVA Assertions, Functional Coverage & UVM Architecture',
        duration: '3.5 Hours',
        summary: 'Concurrent protocol assertions, covergroups, constrained random testing, and UVM phased testbench architecture.',
        lessons: [
          {
            id: 'sva-uvm-essentials',
            title: '2.1 SVA Sequences, Covergroups & UVM Component Phasing',
            duration: '55 min',
            summary: 'Write protocol monitors with SVA implications and connect dynamic UVM drivers/scoreboards via TLM ports.',
            relatedMcqCategory: 'systemverilog-uvm',
            relatedInterviewIds: ['int-sva-overlap-past', 'int-uvm-factory-tlm', 'int-sv-code-vs-func-cov'],
            markdown: `# 1. Concurrent SVA Protocol Checking

Instead of writing fragile \`fork/join\` verification timers for every bus rule, embed concurrent SVA assertions inside your bus interface:

\`\`\`systemverilog:axi_asserts.sv
// Once valid rises without ready, valid & payload MUST hold steady next clock!
property p_hold_until_ready;
  @(posedge aclk) disable iff (!aresetn)
  (valid && !ready) |=> (valid && $stable(data));
endproperty
assert property (p_hold_until_ready);
\`\`\`

## 2. UVM Hierarchy Execution Order
- **\`build_phase\`** (function, 0-time): Top-down (\`uvm_test\` -> \`env\` -> \`agent\` -> \`driver/monitor\`).
- **\`connect_phase\`** (function, 0-time): Bottom-up (binds \`monitor.ap\` to \`scoreboard.export\`).
- **\`run_phase\`** (task, consumes time): Parallel execution driving randomized \`uvm_sequence_item\` stimulus.`,
            revisionPoints: [
              'Use |-> for same-cycle assertion consequences and |=> for 1-cycle delayed consequences.',
              'Code coverage tracks RTL lines; Functional coverage tracks spec requirements.',
            ],
          },
        ],
      },
    ],
  },

  {
    slug: 'fpga-vivado-synthesis',
    title: 'FPGA Hardware Architecture, Synthesis & Vivado XDC Constraints',
    category: 'fpga-architecture',
    level: 'intermediate',
    tracks: ['fpga-engineering'],
    duration: '5 Hours',
    tagline: 'Design RTL tailored for silicon slices: LUT6 truth tables, Block RAM inference, DSP48 & XDC.',
    description: 'Understand how Verilog compiles down into physical Artix/UltraScale FPGA fabric. Master 6-input LUT structures, CARRY4 fast adders, BRAM36 inference rules, DSP48 MAC blocks, and Vivado XDC timing constraints.',
    learningOutcomes: [
      'Trace how boolean equations pack cleanly into 64-bit SRAM LUT6 configuration cells',
      'Write BRAM-compatible synchronous dual-port memory modules without burning fabric LUTs',
      'Distinguish ASIC async active-low resets from FPGA-friendly synchronous active-high resets',
      'Write primary clock, IO pin, and clock-group XDC constraints cleanly in Vivado',
    ],
    relatedProjectSlugs: ['uart-tx-rx-controller', 'sync-dual-port-bram'],
    modules: [
      {
        id: 'fpga-m1',
        title: 'Module 1: Inside the FPGA Fabric & Vivado Design Flow',
        duration: '5 Hours',
        summary: 'LUT6s, CLBs, BRAM inference, DSP48 slices, reset best practices, and bitstream deployment.',
        lessons: [
          {
            id: 'fpga-architecture-xdc',
            title: '1.1 LUT6s, Block RAM Inference & Essential XDC Constraints',
            duration: '50 min',
            summary: 'Match your Verilog templates to physical hard BRAM and DSP blocks while constraining clocks accurately.',
            relatedMcqCategory: 'fpga-architecture',
            relatedInterviewIds: ['int-fpga-vs-asic', 'int-reset-sync-async'],
            markdown: `# 1. The 7-Step FPGA Implementation Flow

\`RTL (.v/.sv)\` -> \`Behavioral Simulation\` -> **\`Synthesis (LUT/FF Netlist)\`** -> \`Implementation (Place & Route)\` -> \`Timing Signoff (WNS >= 0)\` -> **\`Bitstream (.bit)\`** -> \`JTAG / SPI Flash Boot\`.

## 2. Why Coding Style Directly Changes Resource Usage
- **Synchronous Read -> Hard BRAM:** Writing \`rdata <= mem[raddr];\` inside \`always @(posedge clk)\` packs 36 Kb into 1 single hard Block RAM macro. Writing combinational \`assign rdata = mem[raddr];\` forces thousands of fabric LUTRAM cells!
- **Synchronous Active-High Reset:** FPGA flip-flops natively feature dedicated active-high \`SR\` reset inputs; avoid putting \`if (!rst_n)\` across huge pipeline DSP registers unless necessary.`,
            revisionPoints: [
              'Each LUT6 acts as a 64-bit programmable truth table SRAM implementing any 6-variable function.',
              'Negative Worst Negative Slack (WNS < 0) after P&R means hardware can glitch randomly on board.',
            ],
          },
        ],
      },
    ],
  },

  {
    slug: 'sta-cdc-architecture',
    title: 'Static Timing Analysis (STA) & Clock Domain Crossing (CDC)',
    category: 'sta-timing',
    level: 'advanced',
    tracks: ['rtl-design', 'beginner-vlsi', 'fpga-engineering'],
    duration: '6 Hours',
    tagline: 'Master Setup/Hold inequalities, positive/negative clock skew, metastability MTBF & Gray Async FIFOs.',
    description: 'Deep-dive timing signoff and cross-clock architecture: trace launch-to-capture waveforms, calculate setup & hold slack, resolve timing violations, prevent CDC metastability glitches, and build industrial Gray-code Async FIFOs.',
    learningOutcomes: [
      'Derive and solve Setup and Hold inequalities with clock skew and PLL jitter included',
      'Diagnose why lowering clock frequency never resolves Hold violations',
      'Design single-bit 2-FF synchronizers, fast-to-slow pulse toggle bridges, and reset synchronizers',
      'Construct power-of-2 Asynchronous Dual-Clock FIFOs using Gray-code pointers',
    ],
    relatedProjectSlugs: ['async-dual-clock-fifo'],
    modules: [
      {
        id: 'sta-m1',
        title: 'Module 1: Setup/Hold Timing Signoff & Metastability CDC',
        duration: '6 Hours',
        summary: 'Launch/Capture timing math, positive vs negative clock skew, MTBF, and Gray-code Async FIFO verification.',
        lessons: [
          {
            id: 'sta-cdc-deepdive',
            title: '1.1 Setup/Hold Slack Equations, Clock Skew & Async FIFOs',
            duration: '60 min',
            summary: 'Exact inequalities, skew direction effects, and Gray pointer wrap-around Full/Empty detection.',
            relatedMcqCategory: 'sta-timing',
            relatedInterviewIds: ['int-setup-hold-fixes', 'int-metastability-cdc', 'int-async-fifo-design'],
            markdown: `# 1. The Launch-to-Capture Timing Contract

Every synchronous flip-flop pair must guarantee:
1. **Setup Margin (Next Clock Edge):** Data launched at edge $0$ settles at Capture before edge $1$ minus $t_{setup}$:
   $$T_{cq(max)} + T_{comb(max)} + T_{setup} \\le T_{clk} + T_{skew} - T_{jitter}$$
2. **Hold Margin (Same Clock Edge):** Fresh data launched at edge $0$ does NOT corrupt the capture flop while holding edge $0$'s previous value:
   $$T_{cq(min)} + T_{comb(min)} \\ge T_{hold} + T_{skew}$$

Notice how $T_{skew} > 0$ **helps Setup** (adds time to RHS) while **hurting Hold** (raises Hold requirement)!

## 2. Asynchronous FIFO Depth Sizing Trick
When a \`100 MHz\` writer bursts \`100\` contiguous words (\`1 word per clock\`, \`1.0 us\` total) into a FIFO drained continuously at \`80 MHz\`, the reader pops \`80\` words during that \`1.0 us\` burst -> minimum buffer backlog = \`100 - 80 = 20\` entries -> round up cleanly to a **\`32\`-entry** Gray-code power-of-2 FIFO!`,
            revisionPoints: [
              'Positive skew eases Setup checks and tightens Hold checks.',
              'Only 1-bit signals or 1-bit-changing Gray vectors may cross 2-FF CDC synchronizers.',
              'Full in Gray code compares inverted top 2 MSBs with equal remaining lower bits.',
            ],
          },
        ],
      },
    ],
  },

  {
    slug: 'rtl-bug-hunt-lab',
    title: 'RTL Bug Hunt Lab: Synthesis Traps & Simulation Hazards',
    category: 'rtl-bug-hunt',
    level: 'intermediate',
    tracks: ['rtl-design', 'verification-sv-uvm'],
    duration: '4 Hours',
    tagline: 'Spot X-optimism, silent bit truncation, casex masking, raw clock gating & broken CDCs before tapeout.',
    description: 'Interactive debugging curriculum modeled directly on real silicon bugs: analyze subtle Verilog code that passes naive tests yet fails synthesis, gate-level simulation, or production silicon.',
    learningOutcomes: [
      'Spot X-optimism hidden inside procedural if-else mux statements',
      'Catch silent unsigned promotion when mixing signed and unsigned signals',
      'Prevent clk & enable clock gating glitches and raw async reset wakeups',
      'Identify why casex masks legitimate upstream X initialization failures',
    ],
    relatedProjectSlugs: ['round-robin-bus-arbiter'],
    modules: [
      {
        id: 'bug-m1',
        title: 'Module 1: Classic RTL Synthesis & Simulation Traps',
        duration: '4 Hours',
        summary: 'Deep analysis of real Verilog bugs seen in tapeout post-mortems and semiconductor technical rounds.',
        lessons: [
          {
            id: 'x-optimism-width-traps',
            title: '1.1 X-Optimism, Casex Hazards & Signed Coercion Bugs',
            duration: '45 min',
            summary: 'Why simulator truth tables treat X asymmetrically in procedural ifs vs ternary muxes.',
            relatedMcqCategory: 'rtl-bug-hunt',
            relatedInterviewIds: ['int-sim-synthesis-mismatch', 'int-inferred-latches'],
            markdown: `# 1. The Silent Killer: X-Optimism

When \`sel\` is an uninitialized \`1'bx\`, compare how two logically "equivalent" Verilog constructs react:
- **Procedural \`if (sel) out = a; else out = b;\`:** Treats \`1'bx\` as **false** and silently passes \`b\` downstream — hiding broken reset bugs!
- **Ternary \`assign out = sel ? a : b;\`:** Compares bit-by-bit; wherever \`a[i] !== b[i]\`, outputs \`x\`, propagating corruption loudly just like real silicon!

## 2. Mixed Signed + Unsigned Trap
Adding \`signed [7:0] a\` (\`-5\`) and unsigned \`[7:0] b\` (\`+10\`) without casting forces Verilog to evaluate the **entire** addition as unsigned! Wrap \`b\` explicitly via \`$signed({1'b0, b})\` before arithmetic.`,
            revisionPoints: [
              'Replace procedural if-else muxes on control lines with ternary ? : or SV case explicit checks.',
              'Ban casex permanently; use casez or priority if chains.',
            ],
          },
        ],
      },
    ],
  },

  {
    slug: 'semiconductor-interview-prep',
    title: 'Semiconductor Interview Prep: RTL Coding & Microarchitecture',
    category: 'interview-prep',
    level: 'advanced',
    tracks: ['rtl-design', 'verification-sv-uvm'],
    duration: '6 Hours',
    tagline: 'Crack Intel, NVIDIA, Qualcomm, AMD, and Apple hardware interviews with real whiteboard RTL problems.',
    description: 'Focused interview preparation covering high-frequency whiteboard RTL problems: 50% duty divide-by-3 clock dividers, edge detectors, Ready/Valid skid buffers, round-robin arbiters, and 5-stage RISC-V hazards.',
    learningOutcomes: [
      'Write clean 50% duty-cycle odd clock dividers using posedge + negedge phase ORing',
      'Eliminate combinational backward loops on Valid/Ready buses using single-entry Skid Buffers',
      'Trace operand forwarding and 1-cycle load-use stalls in 5-stage RISC-V CPU pipelines',
      'Construct starvation-free Round-Robin Arbiters with parallel thermometer masks',
    ],
    relatedProjectSlugs: ['riscv-rv32i-single-cycle', 'round-robin-bus-arbiter', 'async-dual-clock-fifo'],
    modules: [
      {
        id: 'int-m1',
        title: 'Module 1: Whiteboard RTL & Handshake Patterns',
        duration: '6 Hours',
        summary: 'Practice the exact whiteboarding coding patterns asked in ASIC Design & Architecture interviews.',
        lessons: [
          {
            id: 'odd-clock-divider-skid',
            title: '1.1 Odd Clock Dividers, Edge Detectors & Skid Buffers',
            duration: '55 min',
            summary: 'Master divide-by-3 50% duty cycle math, synchronous pulse edge detection, and full-throughput valid/ready pipelines.',
            relatedMcqCategory: 'interview-prep',
            relatedInterviewIds: ['int-rtl-arbiter-round-robin', 'int-riscv-forwarding-hazard', 'int-axi4-valid-ready-rules'],
            markdown: `# 1. 50% Duty Cycle Divide-by-3 Clock Divider

Notice an odd divider (\`N=3\`) needs \`1.5\` cycles high and \`1.5\` cycles low. Combine a \`posedge clk\` modulo-3 counter flag \`p_pulse\` (high at \`cnt == 0\`) with a \`negedge clk\` flop delaying \`p_pulse\` by \`0.5\` cycles (\`n_pulse\`):

\`\`\`verilog:div_by_3.v
module div_by_3 (
  input  wire clk,
  input  wire rst_n,
  output wire clk_div3
);
  reg [1:0] cnt;
  reg       n_delay;

  always @(posedge clk or negedge rst_n) begin
    if (!rst_n)          cnt <= 2'd0;
    else if (cnt == 2'd2) cnt <= 2'd0;
    else                 cnt <= cnt + 2'd1;
  end

  wire p_pulse = (cnt == 2'd0); // High for 1.0 clock cycle every 3 cycles

  always @(negedge clk or negedge rst_n) begin
    if (!rst_n) n_delay <= 1'b0;
    else        n_delay <= p_pulse; // Shifted by 0.5 cycles
  end

  assign clk_div3 = p_pulse | n_delay; // 1.0 + 0.5 overlap = 1.5 high / 1.5 low!
endmodule
\`\`\`

## 2. Valid/Ready Skid Buffer Rule
To achieve **zero bubble cycles** while registering BOTH \`valid/data\` forward AND \`ready\` backward across pipelines, add a 1-word spare skid register activated whenever \`!downstream_ready\` stalls an in-flight beat.`,
            revisionPoints: [
              'Divide-by-N odd 50% duty uses posedge + negedge delayed pulses OR-ed together.',
              'Skid buffers break backward ready timing paths at 100% throughput.',
            ],
          },
        ],
      },
    ],
  },
];
