import type { CategorySlug, DifficultyLevel } from './taxonomy';

export type RoleFocus = 'RTL Design' | 'Verification' | 'STA / Physical Design';

export interface InterviewQuestion {
  id: string;
  question: string;
  category: CategorySlug;
  difficulty: DifficultyLevel;
  roleFocus: RoleFocus;
  shortAnswer: string;
  detailedExplanation: string;
  codeExample?: string;
  codeFilename?: string;
  interviewerFollowUp: string;
}

export const interviewData: InterviewQuestion[] = [
  {
    id: 'int-wire-reg-logic',
    question: 'What is the real difference between `wire`, `reg`, and SystemVerilog `logic`? Does `reg` always synthesize into a flip-flop?',
    category: 'verilog-rtl',
    difficulty: 'beginner',
    roleFocus: 'RTL Design',
    shortAnswer: 'No — `reg` does NOT automatically create a flip-flop. `reg` is simply a Verilog procedural variable required on the LHS of `always` or `initial` blocks; hardware inference depends on the block sensitivity list (`always @(*)` builds wires/comb, `always @(posedge clk)` builds flops). SystemVerilog `logic` unifies both for single-driver signals.',
    detailedExplanation: `Many freshers wrongly think \`reg\` equals "hardware register". In IEEE 1364 Verilog:
- **\`wire\` (net):** Represents a continuous electrical connection driven by \`assign\`, module outputs, or gate primitives. Defaults to \`Z\` when undriven and supports multiple drivers (like tri-state buses).
- **\`reg\` (variable):** Stores a value between procedural statements inside \`always\` or \`initial\`. If assigned completely inside \`always @(*)\`, synthesis produces pure **combinational gates**, ZERO flip-flops!
- **\`logic\` (SystemVerilog):** Replaces both \`wire\` and \`reg\` for single-driver signals across \`assign\`, port connections, \`always_comb\`, and \`always_ff\`, while failing compile-time checks if two blocks accidentally drive it.`,
    codeExample: `// Example 1: 'reg' inside always @(*) synthesizes into PURE COMBINATIONAL MUX (0 Flip-Flops!)
always @(*) begin
  mux_out = sel ? b : a; // mux_out is declared 'output reg mux_out'
end

// Example 2: 'logic' inside always_ff synthesizes into an edge-triggered Flip-Flop
always_ff @(posedge clk or negedge rst_n) begin
  if (!rst_n) q <= 1'b0;
  else        q <= d;
end`,
    codeFilename: 'wire_reg_logic.sv',
    interviewerFollowUp: 'When MUST you still use `wire` instead of `logic` even in modern SystemVerilog?',
  },
  {
    id: 'int-blocking-nba',
    question: 'Explain Blocking (`=`) vs Non-Blocking (`<=`) assignments via simulation event scheduling and hardware synthesis.',
    category: 'verilog-rtl',
    difficulty: 'beginner',
    roleFocus: 'RTL Design',
    shortAnswer: 'Blocking (`=`) updates the LHS immediately before executing the next line (Active region). Non-blocking (`<=`) evaluates all RHS expressions concurrently and defers LHS updates to the NBA region at the end of the clock step. Use `=` in combinational blocks and `<=` in sequential blocks.',
    detailedExplanation: `In the IEEE event queue at timestamp \`T\`:
1. **Active Region** evaluates blocking \`=\`, continuous \`assign\`, and the right-hand side of non-blocking \`<=\`.
2. **NBA Region** commits all scheduled non-blocking \`<=\` left-hand side register writes simultaneously after Active evaluation completes.

If you wrongly write \`a = b; b = a;\` inside \`always @(posedge clk)\`, line 1 overwrites \`a\` before line 2 reads it — collapsing a 2-register swap or shift pipeline into 1 register and creating simulation race conditions depending on which block executes first.`,
    codeExample: `// Safe parallel register swap using Non-Blocking (<=)
always_ff @(posedge clk or negedge rst_n) begin
  if (!rst_n) begin
    a <= 8'h00;
    b <= 8'hFF;
  end else begin
    a <= b; // Samples OLD b and OLD a concurrently!
    b <= a;
  end
end`,
    codeFilename: 'swap_nba.sv',
    interviewerFollowUp: 'Why can mixing `=` and `<=` inside a testbench or combinational `always` block introduce subtle zero-delay glitches?',
  },
  {
    id: 'int-setup-hold-fixes',
    question: 'What are Setup Violation and Hold Violation in STA, and how do you fix each in silicon or RTL?',
    category: 'sta-timing',
    difficulty: 'intermediate',
    roleFocus: 'STA / Physical Design',
    shortAnswer: 'Setup fails when slow data arrives too late for the next clock edge (fix by pipelining logic, upsizing cells, lowering $V_{th}$, or reducing clock frequency). Hold fails when fast data races through and overwrites old data at the same edge (fix by adding delay buffers in data path — NEVER change clock frequency!).',
    detailedExplanation: `For Launch Flop \`FF1\` -> Combinational Path -> Capture Flop \`FF2\`:

$$\\text{Setup Check:} \\quad T_{cq(max)} + T_{comb(max)} + T_{setup} \\le T_{clk} + T_{skew}$$

$$\\text{Hold Check:} \\quad T_{cq(min)} + T_{comb(min)} \\ge T_{hold} + T_{skew}$$

- **Fixing Setup Violation:** Break critical paths by adding pipeline flip-flops (RTL retiming), swap HVT cells to faster LVT cells, increase gate drive strength, clone high-fanout drivers, or use **useful skew** (delay capture clock slightly if spare slack exists on next stage).
- **Fixing Hold Violation:** Hold is evaluated against the **same** clock edge, so $T_{clk}$ does not appear in the hold equation! Fix hold post-CTS by inserting non-inverting delay buffers along the fast data path or reducing excessive positive clock skew.`,
    interviewerFollowUp: 'If both a Setup violation (-0.15 ns) and a Hold violation (-0.05 ns) exist on two different paths ending at the SAME flip-flop, how does useful skew affect them?',
  },
  {
    id: 'int-inferred-latches',
    question: 'What causes unintended transparent latches in Verilog RTL, and why do ASIC/FPGA designers avoid them?',
    category: 'rtl-bug-hunt',
    difficulty: 'beginner',
    roleFocus: 'RTL Design',
    shortAnswer: 'A latch is inferred when a combinational `always @(*)` / `always_comb` block fails to assign an output along every possible `if/else` or `case` execution path. Designers avoid accidental latches because they pass glitches transparently, complicate STA, and fail DFT scan testing.',
    detailedExplanation: `When hardware synthesis sees an unassigned branch (like an \`if\` without \`else\`, or a \`case\` missing \`default\`), Verilog language semantics demand that the variable **retain its previous value** — which requires physical level-sensitive latch storage.

Latches are problematic because:
1. Input glitches during the transparent phase leak straight downstream.
2. Static Timing Analysis requires complex time-borrowing multi-phase analysis.
3. Standard ATPG scan chains require edge-triggered scan flip-flops; opaque latches degrade stuck-at fault coverage.`,
    codeExample: `// Latch-Free Pattern: Assign safe defaults at the top of always_comb!
always_comb begin
  grant = 2'b00; // Default guarantees assignment across EVERY path
  valid = 1'b0;
  case (req)
    2'b01:   begin grant = 2'b01; valid = 1'b1; end
    2'b10:   begin grant = 2'b10; valid = 1'b1; end
    default: begin grant = 2'b00; valid = 1'b0; end
  endcase
end`,
    codeFilename: 'latch_free_decoder.sv',
    interviewerFollowUp: 'In SystemVerilog, does using `unique case` prevent latches if `default` is missing?',
  },
  {
    id: 'int-metastability-cdc',
    question: 'What is Metastability, what is Clock Domain Crossing (CDC), and why do 2-FF synchronizers only work for single-bit signals?',
    category: 'sta-timing',
    difficulty: 'intermediate',
    roleFocus: 'RTL Design',
    shortAnswer: 'Metastability occurs when asynchronous transitions violate flip-flop setup/hold windows, leaving the internal node oscillating near $V_{dd}/2$. A 2-FF synchronizer gives stage 1 a full clock period to settle before stage 2 samples it, exponentially increasing MTBF — but only for single-bit slow signals (multi-bit buses experience trace skew).',
    detailedExplanation: `A flip-flop's internal cross-coupled inverter resolves metastability exponentially with resolution window time:

$$\\text{MTBF} = \\frac{e^{T_{resolve}/\\tau}}{f_{clk} \\cdot f_{data} \\cdot T_w}$$

Why 2 FFs? Stage 1 acts purely as a metastable buffer whose output never drives downstream combinational logic; Stage 2 samples only after Stage 1 has nearly a full clock period minus routing delay to resolve to solid \`0\` or \`1\`.

**Why NOT for multi-bit buses?** Even with matched layout, trace delay skew across 8 individual wires means bit 0 and bit 7 switch on different edges of destination clock \`clk_b\`, corrupting parallel data into impossible mixed words. Use **Gray-code pointers**, **Ready/Valid handshake bridges**, or **Async FIFOs**.`,
    codeExample: `// Safe Single-Bit 2-FF Synchronizer with ASYNC_REG placement hint
module sync_2ff (
  input  logic dst_clk,
  input  logic dst_rst_n,
  input  logic src_sig,  // MUST come straight from a flop in src_clk!
  output logic dst_sig
);
  (* ASYNC_REG = "TRUE" *) logic ff1, ff2;

  always_ff @(posedge dst_clk or negedge dst_rst_n) begin
    if (!dst_rst_n) begin
      ff1 <= 1'b0;
      ff2 <= 1'b0;
    end else begin
      ff1 <= src_sig;
      ff2 <= ff1;
    end
  end
  assign dst_sig = ff2;
endmodule`,
    codeFilename: 'cdc_2ff_sync.sv',
    interviewerFollowUp: 'What happens if the source pulse in `clk_a` (200 MHz) is only 1 clock wide and destination `clk_b` runs at 50 MHz?',
  },
  {
    id: 'int-async-fifo-design',
    question: 'Explain Asynchronous FIFO architecture: why Gray code pointers, why an extra MSB pointer bit, and how Full vs Empty are generated.',
    category: 'sta-timing',
    difficulty: 'advanced',
    roleFocus: 'RTL Design',
    shortAnswer: 'An Async FIFO pairs dual-port SRAM with binary+Gray write/read pointers `(N+1)` bits wide. Converting pointers to Gray code ensures only 1 bit toggles per increment across CDC. Comparing `wptr` and synced `rptr` with identical lower bits determines Empty (all bits equal) vs Full (top 2 MSBs inverted).',
    detailedExplanation: `Consider an \`8\`-entry FIFO (\`ADDR_W = 3\`). To differentiate **Empty** (\`0\` items, \`wptr == rptr\`) from **Full** (\`8\` items, \`wptr\` wrapped once ahead of \`rptr\`), pointers add 1 extra wrap MSB -> \`[3:0]\` (\`4\` bits):
1. **Binary -> Gray conversion:** \`gray = bin ^ (bin >> 1);\`. Only 1 bit changes per step!
2. **Gray-code wrap trick for FULL:** Unlike binary (where Full flips only the top MSB), Gray code reflects symmetrically on the lower bits! So Full in Gray code means:
   - Top **two MSBs** are **inverted**: \`wgray_next[MSB:MSB-1] == ~rq2_wptr[MSB:MSB-1]\`
   - Remaining lower bits match: \`wgray_next[MSB-2:0] == rq2_wptr[MSB-2:0]\`
3. **Conservative Pessimism (Safety):** Synchronizing \`wptr\` into \`rclk\` adds 2 cycles of delay, so \`rempty\` may appear Empty slightly longer than needed (pessimistic Empty — **never underflows**). Similarly \`wfull\` is pessimistic Full — **never overflows**.`,
    codeExample: `// Gray pointer Full / Empty boolean checks for (ADDR_W + 1)-bit Gray pointers
assign wfull_next  = (wgray_next == {~wq2_rptr[ADDR_W:ADDR_W-1], wq2_rptr[ADDR_W-2:0]});
assign rempty_next = (rgray_next == rq2_wptr);`,
    codeFilename: 'async_fifo_full_empty.v',
    interviewerFollowUp: 'Can you design a non-power-of-2 Asynchronous FIFO (e.g., Depth = 10) using Gray code pointers? Why or why not?',
  },
  {
    id: 'int-moore-mealy-fsm',
    question: 'Compare Moore vs Mealy Finite State Machines in terms of timing, glitch susceptibility, state count, and coding structure.',
    category: 'digital-electronics',
    difficulty: 'beginner',
    roleFocus: 'RTL Design',
    shortAnswer: 'Moore outputs depend solely on the current state register (safe, glitch-free, 1 cycle slower, needs more states). Mealy outputs depend on both current state AND present inputs (reacts 1 cycle faster, fewer states, but input glitches propagate straight to outputs).',
    detailedExplanation: `| Metric | Moore FSM | Mealy FSM |
| :--- | :--- | :--- |
| **Output Equation** | $Y = f(\\text{State})$ | $Y = f(\\text{State}, \\text{Inputs})$ |
| **Output Timing** | Registered/synchronous with state change (1 cycle latency) | Immediate within current cycle when input toggles |
| **Combinational Loop Risk** | Safe between cascaded FSMs | Two connected Mealy machines can create combinational loops across \`out->in\`! |
| **Optimal Style** | 2-block or 3-block FSM with registered output stage | Combine Mealy output carefully or register downstream |`,
    codeExample: `// Registered Moore / Lookahead Output eliminates glitches cleanly
always_ff @(posedge clk or negedge rst_n) begin
  if (!rst_n) state <= S_IDLE;
  else        state <= next_state;
end`,
    codeFilename: 'fsm_structure.sv',
    interviewerFollowUp: 'How do you code a Glitch-Free Registered Output Moore FSM without adding an extra cycle of latency?',
  },
  {
    id: 'int-fpga-vs-asic',
    question: 'Compare FPGA vs ASIC across NRE cost, unit cost, operating frequency, power, and physical architecture.',
    category: 'fpga-architecture',
    difficulty: 'beginner',
    roleFocus: 'RTL Design',
    shortAnswer: 'FPGAs use programmable SRAM LUT6s and interconnect switches — delivering zero NRE mask cost and instant field reconfigurability at lower $f_{max}$ and higher power/unit cost. ASICs hardwire custom standard-cell silicon gates — requiring high upfront NRE (\$5M–\$50M+) and long tapeout schedules, but winning overwhelmingly in frequency, power efficiency, and high-volume unit cost.',
    detailedExplanation: `Key architectural comparison points interviewers listen for:
- **Programmability Overhead:** An FPGA programmable routing switch introduces large RC wire parasitics and LUT multiplexing overhead (~3x–5x slower and ~10x larger area/power per gate than an ASIC standard cell).
- **Economic Breakeven:** Prototype/low-volume runs (\`< 10k\` units, Telecom base stations, Military/Aerospace, Silicon Emulation) favor FPGAs due to zero NRE. Consumer smartphones/GPUs (\`1M–100M+\` units) mandate ASICs.
- **Reset & Memory Differences:** ASIC prefers async active-low resets and compiled SRAM macros; FPGAs favor active-high sync resets and hard \`BRAM36\`/\`DSP48\` primitives.`,
    interviewerFollowUp: 'Why does ASIC design require DFT Scan Chains and ATPG while FPGAs usually do not?',
  },
  {
    id: 'int-clock-skew-jitter',
    question: 'What is the exact physical difference between Clock Skew, Clock Jitter, and On-Chip Variation (OCV)?',
    category: 'sta-timing',
    difficulty: 'intermediate',
    roleFocus: 'STA / Physical Design',
    shortAnswer: 'Clock Skew is a **spatial** difference in clock arrival time between two physically separated flip-flops due to asymmetric clock tree wire lengths. Clock Jitter is a **temporal** cycle-to-cycle variation of the clock edge caused by PLL phase noise and power-supply IR droop. OCV models local manufacturing process/voltage/temperature variations between launch and capture clock paths.',
    detailedExplanation: `- **Spatial (Skew):** Fixed across clock cycles once physical routing completes: $T_{skew} = T_{capture} - T_{launch}$. Positive skew helps Setup, hurts Hold. Negative skew hurts Setup, helps Hold.
- **Temporal (Jitter):** Random or deterministic deviation from ideal clock period $T_{clk}$. Jitter always **reduces** available Setup margin (worst-case shorter period $T_{clk} - T_{jitter}$), and in modern STA **both** Setup and Hold checks include uncertainty margins (\`set_clock_uncertainty\`).
- **OCV / AOCV / POCV:** Accounts for two neighboring clock buffers seeing slightly different transistor speeds on the exact same die.`,
    interviewerFollowUp: 'Why does Clock Tree Synthesis (CTS) intentionally insert buffers instead of letting clocks connect by shortest point-to-point routes?',
  },
  {
    id: 'int-pipelining-critical-path',
    question: 'What is a Critical Path, and how does Pipelining increase clock frequency ($f_{max}$) while changing latency and throughput?',
    category: 'vlsi-fundamentals',
    difficulty: 'beginner',
    roleFocus: 'RTL Design',
    shortAnswer: 'The Critical Path is the slowest register-to-register combinational path limiting maximum clock frequency ($f_{max} = 1 / T_{min}$). Pipelining slices long combinational blocks with intermediate registers: it **increases frequency & throughput** (one result per cycle after fill) while **increasing total latency cycles** and flip-flop area/power.',
    detailedExplanation: `Suppose a multiplier + adder chain takes \`8 ns\` combinational delay ($f_{max} = 125\\text{ MHz}$).
By inserting **1 pipeline register** neatly splitting the cloud into \`4 ns\` + \`4 ns\` stages (plus small $t_{cq} + t_{setup}$ overhead ~\`0.5 ns\`):
- **Clock period drops** from ~\`8.5 ns\` down to \`4.5 ns\` ($f_{max}$ boosts from \`117 MHz\` -> \`222 MHz\`).
- **Throughput** rises cleanly to \`222M ops/sec\`!
- **Latency** increases from \`1 cycle\` (\`8.5 ns\`) to \`2 cycles\` (\`9.0 ns\`).`,
    interviewerFollowUp: 'What happens if you try to pipeline a path inside a single-cycle feedback loop (`acc <= acc + in`)?',
  },
  {
    id: 'int-sva-overlap-past',
    question: 'How do you write an SVA assertion verifying that whenever `req` rises, `ack` must arrive within `1 to 4` cycles while `req` remains stable?',
    category: 'systemverilog-uvm',
    difficulty: 'intermediate',
    roleFocus: 'Verification',
    shortAnswer: 'Trigger on `$rose(req)` using non-overlapping implication `|=>` or bounded delay `##[1:4] ack`, combined with `throughout` or `[*0:3]` stability checks and `disable iff (!rst_n)`.',
    detailedExplanation: `In SVA, \`throughout\` ensures a signal stays true over every single clock tick while a multi-cycle sequence executes.`,
    codeExample: `property p_req_ack_stable;
  @(posedge clk) disable iff (!rst_n)
  $rose(req) |-> (req throughout ##[1:4] ack);
endproperty

assert property (p_req_ack_stable)
  else $error("req dropped or ack missed 1..4 cycle SLA!");`,
    codeFilename: 'req_ack_sva.sv',
    interviewerFollowUp: 'What happens in SVA if two back-to-back `$rose(req)` threads overlap mid-window?',
  },
  {
    id: 'int-sv-interface-clocking',
    question: 'Why do SystemVerilog testbenches use `clocking` blocks inside `interface` modules?',
    category: 'systemverilog-uvm',
    difficulty: 'advanced',
    roleFocus: 'Verification',
    shortAnswer: 'A `clocking` block specifies explicit input sampling skew (`#1step` before active clock edge) and output driving skew (NBA region after edge), completely preventing testbench-vs-DUT race conditions.',
    detailedExplanation: `Without a clocking block, driving DUT inputs right on \`@(posedge clk)\` in a reactive testbench can race against the DUT's \`always_ff @(posedge clk)\` depending on simulator scheduling order.
- \`default input #1step;\` samples signals right at the Preponed edge **before** DUT flops update.
- \`default output #0;\` or \`#1ns;\` drives signals safely into the Re-NBA region cleanly **after** the clock tick.`,
    codeExample: `interface apb_if (input logic pclk);
  logic psel, penable, pwrite, pready;
  logic [31:0] paddr, pwdata, prdata;

  clocking cb @(posedge pclk);
    default input #1step output #1ns;
    output psel, penable, pwrite, paddr, pwdata;
    input  pready, prdata;
  endclocking
endinterface`,
    codeFilename: 'apb_clocking.sv',
    interviewerFollowUp: 'Should RTL synthesizable modules ever reference `clocking cb` directly?',
  },
  {
    id: 'int-uvm-factory-tlm',
    question: 'Explain the role of the UVM Factory (`create`) vs SystemVerilog `new()`, and how TLM Analysis Ports work.',
    category: 'systemverilog-uvm',
    difficulty: 'advanced',
    roleFocus: 'Verification',
    shortAnswer: 'Using UVM Factory `type_name::type_id::create(...)` instead of raw `new()` lets testcases dynamically substitute derived bug-injection transactions or drivers via `set_type_override` without editing the environment code. TLM `uvm_analysis_port` broadcasts observed packets cleanly to multiple subscribers (scoreboards + coverage collectors).',
    detailedExplanation: `1. **Factory Pattern:** Register classes via \`\` \`uvm_component_utils \`\` or \`\` \`uvm_object_utils \`\`. Calling \`create()\` checks override tables so any test can swap \`base_pkt\` with \`corrupt_crc_pkt\` globally or per instance path.
2. **One-to-Many Broadcast:** A monitor calls \`ap.write(tr)\`; because \`uvm_analysis_port\` is non-blocking and allows zero, one, or many connected \`uvm_analysis_imp\` targets, both the Scoreboard and Functional Coverage collector receive clones automatically.`,
    interviewerFollowUp: 'Why must `monitor` clone transaction objects (`$cast(tx_copy, tx.clone())`) before broadcasting via `ap.write()` inside a loop?',
  },
  {
    id: 'int-rtl-mod-n-counter',
    question: 'Write a synthesizable, parameterized Modulo-N counter with synchronous active-low reset, clock enable, and terminal count pulse.',
    category: 'verilog-rtl',
    difficulty: 'beginner',
    roleFocus: 'RTL Design',
    shortAnswer: 'Use `localparam W = $clog2(N)` to compute optimal bit width automatically, test `!rst_n` cleanly, increment up to `N-1`, and assert `wrap_tc` combinational pulse when `en && (count == N-1)`.',
    detailedExplanation: `Hardcoding fixed widths like \`[3:0]\` invites overflow bugs if \`N\` changes to \`20\`. Using \`$clog2(N)\` makes the IP parameter-safe cleanly across any count target \`N >= 2\`.`,
    codeExample: `module mod_n_counter #(
  parameter int N = 10
) (
  input  logic                  clk,
  input  logic                  rst_n,
  input  logic                  en,
  output logic [$clog2(N)-1:0]  count,
  output logic                  tc_pulse
);
  always_ff @(posedge clk) begin
    if (!rst_n) begin
      count <= '0;
    end else if (en) begin
      if (count == N - 1) count <= '0;
      else                count <= count + 1'b1;
    end
  end

  assign tc_pulse = en && (count == N - 1);
endmodule`,
    codeFilename: 'mod_n_counter.sv',
    interviewerFollowUp: 'Notice `$clog2(1)` returns `0` — how would you guard `parameter N` if someone passes `N = 1`?',
  },
  {
    id: 'int-edge-detector',
    question: 'How do you design a Rising-Edge and Falling-Edge detector in Verilog RTL?',
    category: 'verilog-rtl',
    difficulty: 'beginner',
    roleFocus: 'RTL Design',
    shortAnswer: 'Register the synchronized input signal by 1 clock cycle (`sig_d <= sig`). Rising edge is `sig & ~sig_d`; falling edge is `~sig & sig_d`; any-edge toggle is `sig ^ sig_d`.',
    detailedExplanation: `An edge detector remembers what the signal held on the previous clock cycle via 1 D flip-flop. Notice that if the incoming input \`sig\` is asynchronous to \`clk\`, you MUST synchronize it through a 2-FF synchronizer first so stage 1 never corrupts edge logic!`,
    codeExample: `module edge_detect (
  input  logic clk,
  input  logic rst_n,
  input  logic sig_sync,
  output logic pos_edge,
  output logic neg_edge
);
  logic sig_d;

  always_ff @(posedge clk or negedge rst_n) begin
    if (!rst_n) sig_d <= 1'b0;
    else        sig_d <= sig_sync;
  end

  assign pos_edge =  sig_sync & ~sig_d;
  assign neg_edge = ~sig_sync &  sig_d;
endmodule`,
    codeFilename: 'edge_detect.sv',
    interviewerFollowUp: 'Why must `sig` be synchronized BEFORE feeding the edge detector if it comes from an external GPIO button?',
  },
  {
    id: 'int-reset-sync-async',
    question: 'Compare Synchronous Reset vs Asynchronous Reset in ASIC and FPGA RTL design.',
    category: 'verilog-rtl',
    difficulty: 'intermediate',
    roleFocus: 'RTL Design',
    shortAnswer: 'Synchronous resets sample reset strictly on `posedge clk` (better noise immunity, simpler STA, native to Xilinx FPGA slice flops, but requires running clock). Asynchronous resets force flops to `0` instantaneously even if the clock is stopped, though they require an async-assert / sync-deassert Reset Synchronizer bridge.',
    detailedExplanation: `- **Synchronous Reset:** Compiles into clean AND-gating on the \`D\` pin (or maps to dedicated FPGA \`SR\` pins). Guarantees zero glitch sensitivity outside clock edges, **fails** only if clock is gated off at power-up!
- **Asynchronous Reset:** Immediately sets output cleanly regardless of clock state (\`always_ff @(posedge clk or negedge rst_n)\`), crucial for clocks controlled by external crystal startup delays or gated power domains. Always deassert synchronously using a 2-FF reset bridge!`,
    interviewerFollowUp: 'What happens in synthesis if you mix synchronous-reset registers and asynchronous-reset registers on the same block?',
  },
  {
    id: 'int-low-power-icg',
    question: 'Explain the top 3 RTL & Physical techniques used to reduce Dynamic and Leakage Power in modern VLSI SoCs.',
    category: 'vlsi-fundamentals',
    difficulty: 'advanced',
    roleFocus: 'STA / Physical Design',
    shortAnswer: 'Dynamic power ($\\alpha C V_{dd}^2 f$) is cut using **Integrated Clock Gating (ICG)**, **DVFS** (Dynamic Voltage & Frequency Scaling), and **operand isolation** (gating unused ALU inputs). Static leakage power is reduced using **Multi-Vth cells** (HVT on non-critical paths, LVT only on critical paths), **Power Gating** (MTCMOS sleep transistors), and state retention flops.',
    detailedExplanation: `Recall $P_{total} = \\alpha C_L V_{dd}^2 f + I_{sc} V_{dd} + I_{leak} V_{dd}$:
1. **Clock Gating:** Clock networks account for 30%–50% of dynamic switching power because clocks toggle every cycle even when registers stay idle. Adding clean \`if (en)\` allows tools to insert latch-based ICG cells.
2. **Multi-$V_{th}$ Optimization:** Keep 80%+ of non-critical logic on slow/ultra-low-leakage High-$V_{th}$ (HVT) cells, reserving leaky Low-$V_{th}$ (LVT) cells solely to pass Setup timing on critical paths.
3. **Power Shutoff (UPF/CPF):** Shut down entire CPU cores via Header/Footer power switches when idle, using **Isolation Cells** to clamp powered-off outputs cleanly.`,
    interviewerFollowUp: 'Why must Isolation Cells be placed on outputs going from a powered-OFF block to an always-ON block?',
  },
  {
    id: 'int-dft-scan-chains',
    question: 'Why does ASIC manufacturing require Scan Chains (DFT), and how does a Scan Flip-Flop operate?',
    category: 'vlsi-fundamentals',
    difficulty: 'intermediate',
    roleFocus: 'STA / Physical Design',
    shortAnswer: 'Foundry wafers inevitably contain microscopic metal bridges or opens (stuck-at-0 / stuck-at-1 faults). Without DFT, testing deep internal flip-flops via external pins alone takes years. DFT swaps every normal D-FF with a **Scan Flop** containing a 2:1 MUX (`Scan_Enable`), linking thousands of flops serially into shift registers to inject and capture ATPG fault patterns rapidly.',
    detailedExplanation: `A Scan Flip-Flop places a 2:1 Multiplexer right before the \`D\` input controlled by \`SE\` (Scan Enable):
- **\`SE = 0\` (Functional Mode):** Flop captures normal RTL data \`D\`.
- **\`SE = 1\` (Shift Mode):** Flop captures \`SI\` (Scan In) wired from the previous flop's \`Q\`, forming giant serial shift chains across the die!
After shifting in a test vector (\`SE=1\`), test equipment drops \`SE=0\` for 1 capture clock pulse to catch stuck-at faults through combinational clouds, then raises \`SE=1\` to shift results out to Automated Test Equipment (ATE).`,
    interviewerFollowUp: 'Why must internal generated clocks and asynchronous resets be bypassed/controlled during `test_mode`?',
  },
  {
    id: 'int-axi4-valid-ready-rules',
    question: 'What are the 3 non-negotiable AXI4 / Ready-Valid handshake deadlock prevention rules?',
    category: 'verilog-rtl',
    difficulty: 'advanced',
    roleFocus: 'RTL Design',
    shortAnswer: '(1) A Master must NEVER wait for `READY` before asserting `VALID` (or deadlock happens if Slave waits for `VALID`!). (2) A Slave MAY wait for `VALID` before asserting `READY`, or assert `READY` ahead of time. (3) Once `VALID` asserts without `READY`, both `VALID` and payload `DATA` MUST remain stable until `READY` arrives.',
    detailedExplanation: `Deadlock scenario: Suppose Master waits for \`ready == 1\` to assert \`valid\`, while Slave waits for \`valid == 1\` to assert \`ready\` — **both stall forever!**
AXI protocol enforces clean decoupling: Master drives \`valid\` purely from its own internal readiness; Slave can assert \`ready\` combinational to \`valid\` (careful of timing loops — avoid combinational \`valid -> ready -> valid\` paths by registering either side or adding a Skid Buffer!).`,
    interviewerFollowUp: 'In AXI4, why are Write Address (`AW`), Write Data (`W`), and Write Response (`B`) split into separate channels?',
  },
  {
    id: 'int-sequence-detector-1011',
    question: 'Design an overlapping Mealy sequence detector for binary stream `1011` in synthesizable SystemVerilog.',
    category: 'digital-electronics',
    difficulty: 'intermediate',
    roleFocus: 'RTL Design',
    shortAnswer: 'Use 4 encoded states (`S0` reset, `S1` matched `1`, `S2` matched `10`, `S3` matched `101`). From `S3`, receiving `1` asserts `hit = 1` immediately and transitions back to `S1` (not `S0`!) so the trailing `1` overlaps as the start of the next `1011` match.',
    detailedExplanation: `Tracing overlapping transitions guarantees no bits are dropped:
- \`S3\` (seen \`101\`) + input \`1\` -> output \`hit = 1\`, next state \`S1\` (because the trailing \`1\` itself starts a possible \`1-0-1-1\`)!
- \`S3\` (seen \`101\`) + input \`0\` -> output \`hit = 0\`, next state \`S2\` (last two bits are \`10\`!).`,
    codeExample: `module seq_1011_mealy (
  input  logic clk, rst_n, din,
  output logic hit
);
  typedef enum logic [1:0] {S0, S1, S2, S3} state_e;
  state_e cur, nxt;

  always_ff @(posedge clk or negedge rst_n)
    if (!rst_n) cur <= S0;
    else        cur <= nxt;

  always_comb begin
    nxt = cur;
    hit = 1'b0;
    case (cur)
      S0: nxt = din ? S1 : S0;
      S1: nxt = din ? S1 : S2;
      S2: nxt = din ? S3 : S0;
      S3: begin
        if (din) begin
          hit = 1'b1;
          nxt = S1; // Overlapping tail '1' reuses S1
        end else begin
          nxt = S2; // Pattern ended with '1010' -> tail '10' matches S2
        end
      end
      default: nxt = S0;
    endcase
  end
endmodule`,
    codeFilename: 'seq_1011_mealy.sv',
    interviewerFollowUp: 'How many states would a **Moore** version of the same overlapping `1011` detector require?',
  },
  {
    id: 'int-sv-code-vs-func-cov',
    question: 'Explain the difference between Code Coverage and Functional Coverage in digital verification signoff.',
    category: 'systemverilog-uvm',
    difficulty: 'beginner',
    roleFocus: 'Verification',
    shortAnswer: '**Code Coverage** is automatically extracted by the simulator from RTL files (measuring line, branch, toggle, condition, and FSM state execution). **Functional Coverage** (`covergroup` / `coverpoint`) is manually engineered by verification engineers from the **design specification** to prove required architectural scenarios and corner cases actually occurred.',
    detailedExplanation: `Both are mandatory for tapeout signoff because:
- \`100% Code Coverage\` does **NOT** mean the chip is bug-free! If the RTL forgot to implement a required feature (say burst wrap mode), existing code hits 100% lines while missing the feature entirely.
- \`100% Functional Coverage\` with \`60% Code Coverage\` reveals either dead/unreachable RTL clutter or missing spec requirements in your covergroups.`,
    interviewerFollowUp: 'What is `cross` coverage inside a `covergroup`, and when would you apply `ignore_bins`?',
  },
  {
    id: 'int-riscv-forwarding-hazard',
    question: 'In a classic 5-stage RISC-V (`IF/ID/EX/MEM/WB`) pipeline, how does Operand Forwarding solve RAW data hazards, and which hazard still stalls?',
    category: 'interview-prep',
    difficulty: 'advanced',
    roleFocus: 'RTL Design',
    shortAnswer: 'Operand Forwarding (Bypassing) routes computed ALU results directly from `EX/MEM` and `MEM/WB` pipeline registers back into the ALU input muxes in the `EX` stage, eliminating 2-cycle stalls on ALU->ALU Read-After-Write (RAW) hazards. However, a **Load-Use** hazard (`LW` followed immediately by `ADD` using the loaded register) still forces **1 bubble stall cycle** because memory data is not available until the end of `MEM`!',
    detailedExplanation: `Consider:
\`\`\`
LW  x5, 0(x1)   // Value ready only AFTER MEM stage!
ADD x6, x5, x2  // Needs x5 at START of EX stage!
\`\`\`
Even with full \`MEM/WB -> EX\` forwarding, \`LW\` outputs \`x5\` at the end of \`MEM\` (cycle 4), whereas \`ADD\` needs \`x5\` at the start of \`EX\` (cycle 3). Hardware cannot travel backwards in time — so the **Hazard Detection Unit** freezes \`PC\` + \`IF/ID\` for 1 cycle and injects a \`NOP\` bubble into \`ID/EX\`.`,
    interviewerFollowUp: 'How does the pipeline resolve a **Control Hazard** caused by a mispredicted taken `BEQ` branch in the `EX` stage?',
  },
  {
    id: 'int-rtl-arbiter-round-robin',
    question: 'How do you build a fair Round-Robin Arbiter instead of a Fixed-Priority Arbiter so low-priority agents never starve?',
    category: 'verilog-rtl',
    difficulty: 'advanced',
    roleFocus: 'RTL Design',
    shortAnswer: 'In a Fixed-Priority Arbiter (`req[0]` always wins), busy high-priority agents starve agent `3`. A Masked Round-Robin Arbiter applies a rotating thermometer mask above the last granted pointer (`mask_req = req & mask`), running two fast priority encoders in parallel (one on masked requests, fallback on unmasked requests if masked is zero).',
    detailedExplanation: `Suppose \`gnt_last\` was requester \`1\` (\`4\'b0010\`). The mask sets bits strictly **higher** than bit \`1\` (\`mask = 4\'b1100\`):
1. Compute \`masked_req = req & mask;\`.
2. Run Priority Arbiters on \`masked_req\` and raw \`req\` in parallel.
3. If \`|masked_req\` is non-zero, output \`masked_gnt\`; otherwise wrap cleanly around and output \`unmasked_gnt\`!
4. Update \`mask\` on every cycle a grant issues (\`!(grant_next)\` thermometer right below winner), achieving strict 1-cycle zero-bubble arbitration!`,
    interviewerFollowUp: 'How would you verify fairness properties of this round-robin arbiter using SVA or functional coverage?',
  },
  {
    id: 'int-sim-synthesis-mismatch',
    question: 'List 5 common reasons why Verilog code simulates cleanly but fails or behaves differently after Logic Synthesis.',
    category: 'rtl-bug-hunt',
    difficulty: 'intermediate',
    roleFocus: 'RTL Design',
    shortAnswer: '(1) Incomplete sensitivity list (`always @(a)` omitting `b`), (2) Inferred unintended latches in incomplete `if/case`, (3) Non-synthesizable delays (`#5`), (4) `initial` register initialization assumed in ASIC flows, and (5) `casex` / `===` X-masking or X-optimism in `if (sel)`.',
    detailedExplanation: `Always run **RTL Lint + Equivalence Checking (LEC / Formality)** before physical design:
1. Synthesis strips \`#delay\` statements entirely.
2. Synthesis completes combinational sensitivity lists regardless of omitted signals.
3. Uninitialized \`reg\` starts at \`X\` in RTL sim while hardware flops wake up randomly as \`0\` or \`1\` unless reset.
4. \`full_case\` / \`parallel_case\` synthesis pragmas (legacy Verilog) alter synthesized mux logic without updating simulator behavior — use SystemVerilog \`unique case\` instead!`,
    interviewerFollowUp: 'Why is Formal Equivalence Checking (LEC) always executed right after Logic Synthesis?',
  },
];
