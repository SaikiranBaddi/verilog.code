import type { CategorySlug } from './taxonomy';

export interface StudyNote {
  slug: string;
  title: string;
  category: CategorySlug;
  readTime: string;
  updatedAt: string;
  summary: string;
  keyTakeaways: string[];
  content: string;
}

export const notesData: StudyNote[] = [
  {
    slug: 'blocking-vs-nonblocking-event-queue',
    title: 'Blocking (=) vs Non-Blocking (<=) & IEEE Event Scheduling',
    category: 'verilog-rtl',
    readTime: '8 min read',
    updatedAt: 'Updated Dec 2026',
    summary: 'Exact IEEE 1364 simulation event queue mechanics explaining why blocking `=` belongs in combinational blocks and `<=` belongs in clocked flops.',
    keyTakeaways: [
      'Use `=` exclusively inside combinational blocks (`always @(*)` / `always_comb`).',
      'Use `<=` exclusively inside edge-triggered flip-flops (`always @(posedge clk)` / `always_ff`).',
      'Never mix `=` and `<=` on LHS targets inside the same `always` block.',
      'Never drive the same register from two different `always` blocks.',
    ],
    content: `# Blocking vs Non-Blocking Assignments

The single most frequent source of RTL simulation-vs-synthesis mismatches is choosing the wrong procedural assignment operator.

## 1. Execution Mechanics

| Operator | Name | Evaluation Order | Simulation Queue Region | Hardware Target |
| :--- | :--- | :--- | :--- | :--- |
| \`=\` | Blocking Assignment | Evaluates RHS and updates LHS **immediately** before the next line runs | Active Region | Combinational gates (\`always @(*)\`) |
| \`<=\` | Non-Blocking Assignment (NBA) | Evaluates all RHS values concurrently, updates all LHS variables together at cycle end | NBA Region | Edge-triggered D Flip-Flops (\`always @(posedge clk)\`) |

## 2. Why Mixing Breaks Hardware

Consider a 2-stage shift register meant to synchronize an input across two flip-flops:

\`\`\`verilog:shift_wrong.v
// BUG: Blocking (=) collapses 2 flip-flops into 1!
always @(posedge clk) begin
  q1 = d;
  q2 = q1; // Reads the brand-new value of q1 immediately
end
\`\`\`

Because \`q1\` updates immediately on line 3, \`q2\` receives the exact same value as \`q1\` on the **same clock edge**. The synthesis tool deletes the redundant flip-flop \`q1\`.

Now compare with non-blocking \`<=\`:

\`\`\`verilog:shift_correct.v
// CORRECT: Non-blocking (<=) creates 2 parallel D flip-flops
always @(posedge clk) begin
  q1 <= d;
  q2 <= q1; // Reads the OLD value of q1 from right before posedge clk
end
\`\`\`

## 3. IEEE Simulator Stratified Event Queue

Within any simulation timestep \`T\`:
1. **Active Region**: Execute blocking \`=\`, continuous \`assign\`, and RHS evaluation of \`<=\`.
2. **Inactive Region**: Process explicit \`#0\` delays (avoid in RTL!).
3. **NBA Region**: Commit scheduled non-blocking \`<=\` LHS updates cleanly without race conditions.
4. **Postponed Region**: Execute \`$monitor\` / \`$strobe\` output printing after everything settles.

> **Interview Tip:** When asked *\"How do you swap two registers \`a\` and \`b\` on \`posedge clk\` without a temporary variable?\"*, write \`a <= b; b <= a;\` inside \`always_ff @(posedge clk)\`.`,
  },
  {
    slug: 'setup-hold-sta-cheatsheet',
    title: 'Static Timing Analysis (STA): Setup, Hold, Skew & Slack Equations',
    category: 'sta-timing',
    readTime: '10 min read',
    updatedAt: 'Updated Dec 2026',
    summary: 'Complete timing signoff cheat sheet covering Setup/Hold launch-capture equations, positive vs negative clock skew, and timing violation fixes.',
    keyTakeaways: [
      'Setup checks verify the **slowest** data path against **next** clock edge ($f_{max}$ limit).',
      'Hold checks verify the **fastest** data path against the **same** clock edge (frequency-independent).',
      'Positive clock skew helps Setup timing but worsens Hold timing.',
      'Never slow down the clock to fix a Hold violation.',
    ],
    content: `# Static Timing Analysis (STA) Reference

STA mathematically verifies every combinational path between sequential flip-flops without running slow dynamic gate-level vectors.

## 1. Core Path Equations

Let Launch Flop \`FF1\` have clock-to-Q delay \`T_cq\`, combinational cloud delay \`T_comb\`, clock period \`T_clk\`, and Capture Flop \`FF2\` have setup \`T_setup\` and hold \`T_hold\`.

Define clock skew as:

$$T_{skew} = T_{clk\\_capture} - T_{clk\\_launch}$$

### Setup Time Constraint (Max Delay Check)

Data launched at \`t = 0\` must arrive cleanly before \`t = T_clk + T_skew - T_setup\`:

$$T_{cq(max)} + T_{comb(max)} + T_{setup} \\le T_{clk} + T_{skew} - T_{jitter}$$

**Setup Slack**:

$$\\text{Slack}_{setup} = (T_{clk} + T_{skew} - T_{jitter} - T_{setup}) - (T_{cq(max)} + T_{comb(max)})$$

### Hold Time Constraint (Min Delay Check)

New data launched at \`t = 0\` must NOT overwrite old data before \`t = T_skew + T_hold\`:

$$T_{cq(min)} + T_{comb(min)} \\ge T_{hold} + T_{skew} + T_{uncertainty}$$

**Hold Slack**:

$$\\text{Slack}_{hold} = (T_{cq(min)} + T_{comb(min)}) - (T_{hold} + T_{skew} + T_{uncertainty})$$

## 2. How to Fix Violations

| Violation Type | Affected By $f_{clk}$? | Root Cause | Practical Silicon / RTL Fixes |
| :--- | :--- | :--- | :--- |
| **Setup Failure** | **Yes** (worse at higher frequency) | Combinational path too slow | Add pipeline register stage, swap HVT -> LVT cells, upsize weak drivers, retiming |
| **Hold Failure** | **No** (clock period cancels out!) | Combinational path too fast or positive clock skew | Insert delay buffers on the short data path, fix excessive clock skew in CTS |

> **Golden Exam Rule:** Lowering clock frequency fixes **Setup** violations, NEVER **Hold** violations, because launch and capture happen on the same clock edge for hold checks.`,
  },
  {
    slug: 'cdc-synchronizers-async-fifo',
    title: 'Clock Domain Crossing (CDC) & Gray-Code Async FIFO Sizing',
    category: 'sta-timing',
    readTime: '11 min read',
    updatedAt: 'Updated Dec 2026',
    summary: 'Design safe Clock Domain Crossing circuits using 2-FF synchronizers, pulse toggle bridges, MTBF math, and Gray-code asynchronous FIFOs.',
    keyTakeaways: [
      'A 2-FF synchronizer handles **single-bit slow-changing control** signals, never multi-bit data buses.',
      'Always register source signals in the source clock domain before crossing.',
      'Gray-code counters differ by 1 bit per step (`bin ^ (bin >> 1)`).',
      'Always write an extra pointer MSB bit (`[ADDR_W:0]`) to distinguish FIFO Full from Empty.',
    ],
    content: `# Clock Domain Crossing (CDC) & Async FIFO Design

When a flip-flop samples an asynchronous input inside its setup/hold window, its internal latch can linger at an indeterminate voltage near $V_{dd}/2$ — a phenomenon called **metastability**.

## 1. Mean Time Between Failures (MTBF)

For a single synchronizer flop, resolving time is less than a period; cascading a second flop exponentially improves reliability:

$$\\text{MTBF} = \\frac{e^{T_{resolve} / \\tau}}{f_{clk} \\cdot f_{data} \\cdot T_w}$$

Because \`MTBF\` grows **exponentially** with settling window \`T_resolve\`, adding Stage 1 + Stage 2 flops pushes MTBF from seconds to billions of years.

\`\`\`verilog:sync_2ff.v
module sync_2ff #(parameter WIDTH = 1) (
  input  wire             dest_clk,
  input  wire             dest_rst_n,
  input  wire [WIDTH-1:0] async_in, // ONLY for 1-bit or Gray-encoded vectors!
  output reg  [WIDTH-1:0] sync_out
);
  (* ASYNC_REG = "TRUE" *) reg [WIDTH-1:0] sync_stage1;
  (* ASYNC_REG = "TRUE" *) reg [WIDTH-1:0] sync_stage2;

  always @(posedge dest_clk or negedge dest_rst_n) begin
    if (!dest_rst_n) begin
      sync_stage1 <= {WIDTH{1'b0}};
      sync_stage2 <= {WIDTH{1'b0}};
    end else begin
      sync_stage1 <= async_in;
      sync_stage2 <= sync_stage1;
    end
  end
  always @(*) sync_out = sync_stage2;
endmodule
\`\`\`

## 2. Asynchronous FIFO Full & Empty Detection

Using \`ADDR_W + 1\` bit pointers allows wrap-around detection:
- **Empty (in \`rclk\` domain):** All bits match (\`rptr_gray == sync_wptr_gray\`).
- **Full (in \`wclk\` domain):** Top **two MSB bits are inverted**, remaining LSB bits match:

\`\`\`verilog:async_fifo_flags.v
assign empty_val = (rgray_next == wq2_rptr);
assign full_val  = (wgray_next == {~rq2_wptr[ADDR_W:ADDR_W-1], rq2_wptr[ADDR_W-2:0]});
\`\`\``,
  },
  {
    slug: 'verilog-synthesis-golden-rules',
    title: 'Synthesizable Verilog Golden Rules & Pitfall Checklist',
    category: 'verilog-rtl',
    readTime: '7 min read',
    updatedAt: 'Updated Dec 2026',
    summary: 'Complete checklist distinguishing synthesizable RTL constructs from simulation-only testbench constructs.',
    keyTakeaways: [
      'Avoid `#delay`, `initial` (except FPGA ROM init), `$display`, `===`, and `casex` in RTL.',
      'Drive every variable from at most ONE `always` block (single driver principle).',
      'Always declare `default` in `case` and initialize outputs at the start of `always @(*)`.',
    ],
    content: `# Synthesizable Verilog Golden Rules

Writing RTL that compiles in simulation is easy; writing RTL that synthesizes into optimal, glitch-free gates is an engineering discipline.

## 1. Synthesizable vs Non-Synthesizable Constructs

| Construct | Synthesizable? | Purpose & Behavior |
| :--- | :--- | :--- |
| \`assign out = a & b;\` | **Yes** | Combinational wire expressions |
| \`always @(*)\` / \`always_comb\` | **Yes** | Combinational procedural logic |
| \`always @(posedge clk)\` / \`always_ff\` | **Yes** | Positive-edge D flip-flops |
| \`for (i=0; i<N; i=i+1)\` | **Yes (Static bounds only)** | Unrolls into parallel hardware |
| \`#10\`, \`initial\`, \`wait\`, \`forever\` | **No** | Testbench stimulus & time control only |
| \`$display\`, \`$monitor\`, \`$finish\` | **No** | Simulation logging & termination |
| \`===\`, \`!==\` | **No** | Literal 4-state X/Z comparison (sim only) |

## 2. Preventing Multiple Drivers

If two \`always\` blocks write to \`counter\`, simulation sees \`X\` conflicts and synthesis aborts with a multi-driver error. Partition control so one \`always\` block owns each register completely.`,
  },
  {
    slug: 'cmos-inverter-vtc-power',
    title: 'CMOS Inverter Voltage Transfer Curve, Noise Margins & Power',
    category: 'vlsi-fundamentals',
    readTime: '9 min read',
    updatedAt: 'Updated Dec 2026',
    summary: 'Detailed analysis of complementary pull-up PMOS / pull-down NMOS inverter regions, switching threshold $V_M$, noise margins, and $C V_{dd}^2 f$ power scaling.',
    keyTakeaways: [
      'Static CMOS has rail-to-rail output swing ($0$ to $V_{dd}$) and near-zero steady-state static power.',
      'Size PMOS ~2x-2.5x wider than NMOS to match rise and fall times ($\\mu_n \\approx 2.5 \\mu_p$).',
      'Dynamic power scales quadratically with supply voltage: $P_{dyn} = \\alpha C_L V_{dd}^2 f$.',
    ],
    content: `# Static CMOS Inverter Analysis

A complementary CMOS inverter pairs a **PMOS Pull-Up Network (PUN)** to $V_{dd}$ with an **NMOS Pull-Down Network (PDN)** to Ground ($V_{ss}$).

## 1. Operating Regions Across the VTC

| Input Voltage ($V_{in}$) | NMOS State | PMOS State | Output Behavior |
| :--- | :--- | :--- | :--- |
| $0 \\le V_{in} < V_{th,n}$ | Cutoff (OFF) | Linear (ON) | Output pulled solidly to $V_{dd}$ |
| $V_{th,n} \\le V_{in} < V_M$ | **Saturation** | Linear | Output drops smoothly from $V_{dd}$ |
| $V_{in} = V_M$ (Transition) | **Saturation** | **Saturation** | Peak gain region & peak short-circuit current |
| $V_M < V_{in} \\le V_{dd} - \\|V_{th,p}\\|$ | Linear | **Saturation** | Output falls rapidly toward $0\\text{V}$ |
| $V_{in} > V_{dd} - \\|V_{th,p}\\|$ | Linear (ON) | Cutoff (OFF) | Output pulled solidly to $0\\text{V}$ |

## 2. Noise Margins

$$NM_H = V_{OH} - V_{IH} \\qquad NM_L = V_{IL} - V_{OL}$$

Symmetric switching ($V_M = V_{dd}/2$) maximizes noise margins and occurs when $k_n = k_p$, meaning:

$$\\frac{W_p}{W_n} \\approx \\frac{\\mu_n}{\\mu_p} \\approx 2.0 \\text{ to } 2.5$$

## 3. CMOS Power Dissipation Components

$$P_{total} = P_{dynamic} + P_{short\\_circuit} + P_{leakage} = \\alpha C_L V_{dd}^2 f + I_{sc} V_{dd} + I_{leak} V_{dd}$$`,
  },
  {
    slug: 'mosfet-regions-finfet-gaafet',
    title: 'MOSFET Physics, I-V Equations, FinFET & Gate-All-Around (GAA)',
    category: 'vlsi-fundamentals',
    readTime: '9 min read',
    updatedAt: 'Updated Dec 2026',
    summary: 'Explore MOSFET terminal physics, channel formation, cutoff/linear/saturation equations, short-channel effects (DIBL), and 3D FinFET/GAA scaling.',
    keyTakeaways: [
      'MOSFET enters Linear/Triode when $V_{GS} > V_{th}$ and $V_{DS} < V_{GS} - V_{th}$.',
      'Pinch-off / Saturation begins when $V_{DS} \\ge V_{GS} - V_{th}$.',
      'FinFET wraps the gate on 3 sides to suppress Drain-Induced Barrier Lowering (DIBL).',
    ],
    content: `# MOSFET Physics & Modern 3D Transistors

## 1. NMOS Operating Regions

For an N-channel enhancement MOSFET with threshold voltage $V_{th}$:

### Cutoff Region ($V_{GS} < V_{th}$)
No inversion channel forms between Source and Drain. Only tiny exponential subthreshold leakage current flows.

### Linear / Triode Region ($V_{GS} \\ge V_{th}$ and $V_{DS} < V_{GS} - V_{th}$)
A continuous electron inversion channel connects Source to Drain, acting as a voltage-controlled resistor:

$$I_D = \\mu_n C_{ox} \\frac{W}{L} \\left[ (V_{GS} - V_{th})V_{DS} - \\frac{V_{DS}^2}{2} \\right]$$

### Saturation Region ($V_{GS} \\ge V_{th}$ and $V_{DS} \\ge V_{GS} - V_{th}$)
The channel pinches off near the drain, keeping current mostly independent of $V_{DS}$ (excluding channel length modulation $\\lambda$):

$$I_D = \\frac{1}{2} \\mu_n C_{ox} \\frac{W}{L} (V_{GS} - V_{th})^2 (1 + \\lambda V_{DS})$$

## 2. Why Planar -> FinFET -> GAA Nanosheets?

As gate length shrunk below 22nm, the Drain electric field began stealing control of the channel from the Gate (causing **DIBL** and excessive standby power):
- **FinFET (16nm–3nm):** Silicon channel rises as a tall 3D vertical fin with the gate wrapping **3 sides**.
- **GAA Nanosheet (3nm–2nm):** Stacked horizontal silicon ribbons surrounded on **all 4 sides** by the gate dielectric and metal.`,
  },
  {
    slug: 'systemverilog-design-constructs',
    title: 'SystemVerilog Synthesis: logic, always_ff, always_comb & Interfaces',
    category: 'systemverilog-uvm',
    readTime: '9 min read',
    updatedAt: 'Updated Dec 2026',
    summary: 'Upgrade legacy Verilog-2001 code to clean SystemVerilog RTL using `logic`, `enum`, `struct`, `always_comb`, `always_ff`, and modport interfaces.',
    keyTakeaways: [
      '`logic` replaces both `wire` and `reg` for single-driver signals while catching accidental multi-drivers.',
      '`always_comb` executes at time 0 and warns tools on latch inference.',
      'Use `typedef enum logic [...]` for readable, debuggable FSM state waveforms.',
    ],
    content: `# SystemVerilog for Clean RTL Design

SystemVerilog (IEEE 1800) eliminates classic Verilog traps directly at compile time.

## 1. \`logic\` vs Legacy \`wire\` & \`reg\`

In SystemVerilog, \`logic\` is a 4-state type that works seamlessly inside \`assign\`, port connections, and \`always\` blocks — **unless** multiple drivers drive a tri-state bus (use \`wire\` for bidirectional \`inout\` ports).

## 2. Intent-Specific Procedural Blocks

\`\`\`systemverilog:sv_fsm.sv
typedef enum logic [1:0] {
  IDLE  = 2'b00,
  SETUP = 2'b01,
  XFER  = 2'b10
} bus_state_e;

bus_state_e cur_state, nxt_state;

// Intent 1: Sequential Flip-Flops ONLY
always_ff @(posedge clk or negedge rst_n) begin
  if (!rst_n) cur_state <= IDLE;
  else        cur_state <= nxt_state;
end

// Intent 2: Combinational Logic ONLY (auto-sensitivity + sim t=0 eval)
always_comb begin
  nxt_state = cur_state;
  unique case (cur_state)
    IDLE:  if (req) nxt_state = SETUP;
    SETUP: nxt_state = XFER;
    XFER:  nxt_state = ready ? IDLE : XFER;
    default: nxt_state = IDLE;
  endcase
end
\`\`\`

## 3. Clean Bus Bundling with \`interface\` & \`modport\`

\`\`\`systemverilog:axi_if.sv
interface valid_ready_if #(parameter W = 32) (input logic clk);
  logic         valid;
  logic         ready;
  logic [W-1:0] data;

  modport master (output valid, data, input ready);
  modport slave  (input  valid, data, output ready);
endinterface
\`\`\``,
  },
  {
    slug: 'sva-assertions-cheatsheet',
    title: 'SystemVerilog Assertions (SVA): Sequences, Implications & Handshakes',
    category: 'systemverilog-uvm',
    readTime: '8 min read',
    updatedAt: 'Updated Dec 2026',
    summary: 'Write concise concurrent SVA properties for protocol checking: overlapping `|->` vs non-overlapping `|=>`, `$past`, `$rose`, `$stable`, and disable iff.',
    keyTakeaways: [
      '`|->` checks consequent starting on the **same** clock cycle; `|=>` starts **1 clock cycle later**.',
      'Always include `disable iff (!rst_n)` in concurrent protocol assertions.',
      'Verify AXI/Valid-Ready rule: once `valid` asserts without `ready`, `valid` and `data` must remain `$stable`.',
    ],
    content: `# SystemVerilog Assertions (SVA) Reference

Assertions catch protocol violations at the exact cycle they happen instead of waiting thousands of cycles for downstream data corruption.

## 1. Overlapping vs Non-Overlapping Implications

| Operator | Timing Semantics | Equivalent Syntax |
| :--- | :--- | :--- |
| \`req \\|-> ack\` | Overlapping: check \`ack\` in **same** cycle as \`req\` | \`req \\|-> ack\` |
| \`req \\|=> ack\` | Non-overlapping: check \`ack\` **1 cycle after** \`req\` | \`req \\|-> ##1 ack\` |
| \`req \\|-> ##[1:4] ack\` | Bounded range: \`ack\` arrives 1 to 4 cycles later | Finite latency bound |

## 2. Essential Protocol Assertions

\`\`\`systemverilog:handshake_sva.sv
// 1. Valid/Ready Backpressure Stability Rule:
// If valid is high and ready is low, valid stays high and data stays unchanged next cycle.
property p_valid_stable;
  @(posedge clk) disable iff (!rst_n)
  (valid && !ready) |=> (valid && $stable(data));
endproperty
assert property (p_valid_stable) else $error("Protocol violation: data dropped before ready!");

// 2. One-Hot Guarantee on Arbiter Grant Bus:
property p_onehot_grant;
  @(posedge clk) disable iff (!rst_n)
  $onehot0(grant);
endproperty
assert property (p_onehot_grant);
\`\`\``,
  },
  {
    slug: 'kmap-boolean-simplification',
    title: 'Boolean Algebra, De Morgan Laws & Karnaugh Map (K-Map) Rules',
    category: 'digital-electronics',
    readTime: '8 min read',
    updatedAt: 'Updated Dec 2026',
    summary: 'Step-by-step reference on Boolean theorems, De Morgan duals, Gray-code K-map cell ordering, and Don\'t Care (`X`) grouping optimization.',
    keyTakeaways: [
      'De Morgan theorems convert active-high AND gates into active-low OR structures: $\\overline{A \\cdot B} = \\bar{A} + \\bar{B}$.',
      'K-Map column headers follow 1-bit-change **Gray Code** (`00, 01, 11, 10`), NOT binary counting!',
      'Group only powers of two ($1, 2, 4, 8, 16$) including edge wrap-around.',
    ],
    content: `# Boolean Algebra & K-Map Simplification

## 1. Fundamental Boolean Identities & De Morgan's Laws

| Law | AND Form | OR Form |
| :--- | :--- | :--- |
| **Identity** | $A \\cdot 1 = A$ | $A + 0 = A$ |
| **Complement** | $A \\cdot \\bar{A} = 0$ | $A + \\bar{A} = 1$ |
| **Absorption** | $A \\cdot (A + B) = A$ | $A + A \\cdot B = A$ |
| **Consensus** | $(A+B)(\\bar{A}+C)(B+C) = (A+B)(\\bar{A}+C)$ | $AB + \\bar{A}C + BC = AB + \\bar{A}C$ |
| **De Morgan** | $\\overline{A \\cdot B} = \\bar{A} + \\bar{B}$ | $\\overline{A + B} = \\bar{A} \\cdot \\bar{B}$ |

## 2. K-Map Grouping Rules (4-Variable)

Notice the header order along rows/columns is **Gray code** (\`00 -> 01 -> 11 -> 10\`), guaranteeing physical adjacency means only 1 variable changes:

1. Cover every \`1\` cell at least once using the **largest** rectangular group of size $2^k$ ($8, 4, 2, 1$).
2. Edges wrap around! Left column \`00\` is adjacent to right column \`10\`; top row \`00\` is adjacent to bottom row \`10\`.
3. Include **Don't Care (\`X\`)** cells inside a group *only* if they let you double the group size; never form a group containing *only* \`X\`s.`,
  },
  {
    slug: 'flip-flops-excitation-fsm',
    title: 'Latch vs Flip-Flop Timing, Excitation Tables & Moore/Mealy FSMs',
    category: 'digital-electronics',
    readTime: '10 min read',
    updatedAt: 'Updated Dec 2026',
    summary: 'Complete truth tables, characteristic equations for SR/JK/D/T flip-flops, excitation tables, and comparing Moore vs Mealy FSM design.',
    keyTakeaways: [
      'Latches are level-sensitive; Flip-flops are clock-edge-triggered.',
      'D Flip-Flop eliminates the illegal \`S=1, R=1\` state of SR latches.',
      'Moore outputs depend purely on state; Mealy outputs react in the same cycle to inputs.',
    ],
    content: `# Flip-Flops & Finite State Machines (FSM)

## 1. Flip-Flop Characteristic & Excitation Summary

| Flip-Flop | Characteristic Equation $Q_{next}$ | Trigger Action | Key Application |
| :--- | :--- | :--- | :--- |
| **D** | $Q_{next} = D$ | Captures $D$ at clock edge | Pipeline registers, FIFOs, FSM state flops |
| **T** | $Q_{next} = T \\oplus Q$ | Toggles ($\\bar{Q}$) when $T=1$ | Ripple counters, divide-by-2 frequency dividers |
| **JK** | $Q_{next} = J\\bar{Q} + \\bar{K}Q$ | Universal: Set/Reset/Hold/Toggle | General state synthesis; avoids SR \`11\` race |
| **SR** | $Q_{next} = S + \\bar{R}Q$ (with $SR=0$) | $S=R=1$ is forbidden/indeterminate | Switch debouncers |

## 2. Moore vs Mealy FSM Comparison

| Dimension | Moore Machine | Mealy Machine |
| :--- | :--- | :--- |
| **Output Function** | $Y = f(\\text{Current State})$ only | $Y = f(\\text{Current State}, \\text{Inputs})$ |
| **Response Latency** | Changes on next clock edge (1 cycle slower) | Changes asynchronously within current cycle |
| **Glitch Immunity** | **Glitch-free** outputs (unless state changes) | Input glitches pass directly to combinational output |
| **State Count** | Typically requires **more** states | Often requires **fewer** states |`,
  },
  {
    slug: 'fpga-lut6-bram-xdc-guide',
    title: 'FPGA Architecture (LUT6, CLB, BRAM, DSP48) & Vivado XDC Constraints',
    category: 'fpga-architecture',
    readTime: '9 min read',
    updatedAt: 'Updated Dec 2026',
    summary: 'How modern Xilinx 7-Series/UltraScale FPGAs map Verilog onto 6-input LUTs, Carry4 chains, 36Kb Block RAMs, DSP48 slices, and essential XDC commands.',
    keyTakeaways: [
      'A 6-input LUT (`LUT6`) is a 64-bit SRAM holding any arbitrary 6-variable Boolean truth table.',
      'FPGA Flip-Flops favor **active-high synchronous** control signals (`rst` over async `rst_n`).',
      'Always constrain every primary clock with `create_clock` in `.xdc` before running implementation.',
    ],
    content: `# FPGA Architecture & Vivado XDC Guide

## 1. Inside an FPGA Configurable Logic Block (CLB)

- **LUT6 (6-Input Look-Up Table):** Stores $2^6 = 64$ configuration bits inside SRAM cells. Works either as one 6-input function or two 5-input functions sharing inputs.
- **Flip-Flop Slice:** Each LUT pairs with dedicated D flip-flops containing hardware Clock Enable (\`CE\`) and Synchronous Reset (\`SR\`) pins.
- **CARRY4 / CARRY8:** Fast dedicated hardwired lookahead carry chains bypass general routing fabric so 64-bit adders run above 400 MHz.
- **Block RAM (BRAM36):** Dual-port 36 Kb embedded memories requiring synchronous clocked reads.
- **DSP48E1/E2 Slices:** Hard silicon \`25x18\` or \`27x18\` signed multipliers + 48-bit accumulators (\`A * B + C\`).

## 2. Essential Vivado XDC Constraints

\`\`\`xdc:constraints.xdc
# 1. Primary 100 MHz external board oscillator clock (10.000 ns period)
create_clock -period 10.000 -name sys_clk -waveform {0.000 5.000} [get_ports clk_100m]

# 2. Mark unrelated asynchronous clock domains as false paths (only when CDC syncs exist!)
set_clock_groups -asynchronous -group [get_clocks clk_write] -group [get_clocks clk_read]

# 3. False path on async push-button reset input
set_false_path -from [get_ports btn_rst_n]

# 4. IO Pin Assignment & Voltage Standard
set_property -dict { PACKAGE_PIN W5 IOSTANDARD LVCMOS33 } [get_ports clk_100m]
\`\`\``,
  },
  {
    slug: 'asic-rtl-to-gdsii-checklist',
    title: 'ASIC RTL-to-GDSII Design Flow: Synthesis, DFT, CTS & Signoff',
    category: 'vlsi-fundamentals',
    readTime: '10 min read',
    updatedAt: 'Updated Dec 2026',
    summary: 'Complete industrial front-end to back-end silicon tapeout flow covering linting, logic synthesis, scan DFT, floorplan, CTS, routing, and DRC/LVS.',
    keyTakeaways: [
      'Front-End ends with a clean synthesized gate-level netlist verified against RTL via LEC (Equivalence Check).',
      'Back-End converts the netlist into routed GDSII/OASIS geometric polygon masks.',
      'Signoff requires passing STA across all PVT corners, DRC (foundry rules), and LVS (netlist match).',
    ],
    content: `# ASIC Design Flow: RTL to GDSII Tapeout

Transforming Verilog RTL into a manufactured silicon microchip involves two coordinated disciplines: **Front-End Design** and **Back-End Physical Design**.

## 1. End-to-End Stage Breakdown

| Stage | Team | Objective & Primary Output |
| :--- | :--- | :--- |
| **1. Architecture & Spec** | Arch | Define ISA, memory map, bus bandwidth, power/area PPA targets |
| **2. RTL & Lint/CDC** | RTL | Write Verilog/SV; verify structural CDC and lint rules (SpyGlass/VC Lint) |
| **3. Functional Verification** | DV | Simulate corner cases with UVM/SVA until 100% functional & code coverage |
| **4. Logic Synthesis** | Front-End | Compile RTL + SDC + \`.lib\` standard cells into gate-level netlist (Design Compiler/Genus) |
| **5. DFT Insertion** | DFT | Replace normal flops with muxed scan flops; insert BIST & JTAG boundary scan |
| **6. Floorplan & Placement** | PD | Allocate die dimensions, IO pads, SRAM macros, power rings, and place standard cells |
| **7. Clock Tree Synthesis (CTS)** | PD | Build balanced clock buffer tree to minimize skew across all flops |
| **8. Routing** | PD | Connect metal layers M1–M12 obeying spacing/width rules |
| **9. Signoff & Tapeout** | PD / STA | PrimeTime STA across PVT corners + Calibre **DRC / LVS / IR Drop** -> GDSII to Foundry |

> **Key Distinction:** **DRC** (Design Rule Check) checks geometry against foundry physics (min spacing, metal density). **LVS** (Layout vs Schematic) proves the physical polygons electrically match the synthesized gate netlist.`,
  },
];
