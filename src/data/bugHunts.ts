import type { CategorySlug, DifficultyLevel } from './taxonomy';

export interface BugHuntItem {
  id: string;
  slug: string;
  title: string;
  category: CategorySlug;
  difficulty: DifficultyLevel;
  reelTag: string;
  summary: string;
  filename: string;
  buggyCode: string;
  buggyLines: number[];
  causes: string[];
  correctCauseIndex: number;
  fixedCode: string;
  hardwareImpact: string;
  interviewTakeaway: string;
  featuredOnHome?: boolean;
}

export const bugHuntsData: BugHuntItem[] = [
  {
    id: 'bug-x-optimism',
    slug: 'x-optimism-if-else-mux',
    title: 'X-Optimism Trap in if (sel) Combinational Mux',
    category: 'rtl-bug-hunt',
    difficulty: 'intermediate',
    reelTag: 'Reel #01 · Simulation Trap',
    summary: 'Why `if (sel) y = a; else y = b;` silently hides upstream `X` corruption in RTL simulation while silicon fails randomly.',
    filename: 'mux_x_optimism.sv',
    featuredOnHome: true,
    buggyCode: `module packet_mux (
  input  logic       sel,
  input  logic [7:0] fast_lane,
  input  logic [7:0] slow_lane,
  output logic [7:0] out_data
);
  always_comb begin
    if (sel)
      out_data = fast_lane;
    else
      out_data = slow_lane;
  end
endmodule`,
    buggyLines: [8, 10],
    causes: [
      'When `sel === 1\'bx`, `if (sel)` treats `x` as falsy and silently routes `slow_lane` instead of propagating `X`',
      '`always_comb` requires an explicit sensitivity list like `always @(sel)` to evaluate `if` branches',
      'Assigning an 8-bit `logic` inside `always_comb` synthesizes a transparent latch even with an `else` clause',
      'Non-blocking `<=` must be used inside `always_comb` for 8-bit vector assignments',
    ],
    correctCauseIndex: 0,
    fixedCode: `module packet_mux (
  input  logic       sel,
  input  logic [7:0] fast_lane,
  input  logic [7:0] slow_lane,
  output logic [7:0] out_data
);
  // Continuous ternary operator propagates X cleanly when fast != slow
  assign out_data = sel ? fast_lane : slow_lane;

  // Or if procedural logic is required, check explicitly in SV:
  // always_comb begin
  //   if (sel === 1'b1)      out_data = fast_lane;
  //   else if (sel === 1'b0) out_data = slow_lane;
  //   else                   out_data = 8'hxx;
  // end
endmodule`,
    hardwareImpact:
      'In Verilog/SystemVerilog simulation, `if (1\'bx)` evaluates as **false** and takes the `else` branch. If an uninitialized flip-flop drives `sel`, simulation cheerfully shows valid `slow_lane` data (X-optimism), masking reset or CDC bugs until gate-level simulation or post-silicon bring-up. Using `? :` merges matching bits (`0 ? a : a == a`) and turns mismatching bits into `x`, matching real CMOS MUX physics.',
    interviewTakeaway:
      'Never trust `if (cond)` to catch unknown control signals during RTL bring-up. Prefer `? :` for simple 2:1 muxes, and write SVA assertions (`assert property (!$isunknown(sel))`) on control signals.',
  },
  {
    id: 'bug-blocking-seq',
    slug: 'blocking-assignment-always-ff',
    title: 'Blocking Assignment Collapsing a 2-Stage Pipeline',
    category: 'verilog-rtl',
    difficulty: 'beginner',
    reelTag: 'Reel #02 · Race Condition',
    summary: 'Using `=` inside `always_ff @(posedge clk)` collapses two cascaded flip-flops into a single register.',
    filename: 'sync_2stage_bug.sv',
    buggyCode: `module double_flop_sync (
  input  logic clk,
  input  logic rst_n,
  input  logic async_in,
  output logic sync_out
);
  logic stage1;

  always_ff @(posedge clk or negedge rst_n) begin
    if (!rst_n) begin
      stage1   = 1'b0;
      sync_out = 1'b0;
    end else begin
      stage1   = async_in;
      sync_out = stage1;
    end
  end
endmodule`,
    buggyLines: [11, 12, 14, 15],
    causes: [
      '`negedge rst_n` cannot be combined with `posedge clk` in `always_ff` blocks',
      'Blocking assignment `=` updates `stage1` immediately, so `sync_out` captures the new `async_in` in 1 cycle instead of 2 cycles',
      'Two output bits cannot share the same reset condition in SystemVerilog',
      'Missing `default` branch inside the `if (!rst_n)` statement infers a latch',
    ],
    correctCauseIndex: 1,
    fixedCode: `module double_flop_sync (
  input  logic clk,
  input  logic rst_n,
  input  logic async_in,
  output logic sync_out
);
  logic stage1;

  always_ff @(posedge clk or negedge rst_n) begin
    if (!rst_n) begin
      stage1   <= 1'b0;
      sync_out <= 1'b0;
    end else begin
      stage1   <= async_in;
      sync_out <= stage1;
    end
  end
endmodule`,
    hardwareImpact:
      'With blocking `=`, line 14 overwrites `stage1` before line 15 reads it. Synthesis notices `stage1` is redundant and optimizes away the first flip-flop completely! Your 2-FF CDC synchronizer becomes a single flop with catastrophic metastability MTBF failure.',
    interviewTakeaway:
      'Always use non-blocking `<=` inside sequential edge-triggered blocks (`always_ff` / `always @(posedge clk)`) and blocking `=` inside combinational blocks (`always_comb` / `always @(*)`).',
  },
  {
    id: 'bug-inferred-latch',
    slug: 'unintentional-latch-fsm-decoder',
    title: 'Inferred Transparent Latch in Combinational Arbiter',
    category: 'rtl-bug-hunt',
    difficulty: 'beginner',
    reelTag: 'Reel #03 · Synthesis Bug',
    summary: 'Missing `else` branch in an `always @(*)` priority block forces the synthesis tool to insert a level-sensitive latch.',
    filename: 'grant_decoder.v',
    buggyCode: `module grant_decoder (
  input  wire       enable,
  input  wire [1:0] req,
  output reg  [1:0] grant
);
  always @(*) begin
    if (enable) begin
      case (req)
        2'b01: grant = 2'b01;
        2'b10: grant = 2'b10;
        2'b11: grant = 2'b01;
      endcase
    end
  end
endmodule`,
    buggyLines: [7, 8],
    causes: [
      'When `enable == 0` or `req == 2\'b00`, `grant` is never assigned, inferring a transparent D-latch to retain state',
      '`case (req)` cannot be nested inside an `if` block in Verilog-2001',
      '`grant` is declared as `output reg` instead of `output wire`',
      '`always @(*)` is only allowed for single-bit signals',
    ],
    correctCauseIndex: 0,
    fixedCode: `module grant_decoder (
  input  wire       enable,
  input  wire [1:0] req,
  output reg  [1:0] grant
);
  always @(*) begin
    grant = 2'b00; // Default assignment at top of combinational block
    if (enable) begin
      case (req)
        2'b01:   grant = 2'b01;
        2'b10:   grant = 2'b10;
        2'b11:   grant = 2'b01;
        default: grant = 2'b00;
      endcase
    end
  end
endmodule`,
    hardwareImpact:
      'Because `grant` retains its prior value whenever `enable` is low or `req == 2\'b00`, synthesis builds a level-sensitive latch gated by `(enable & (req != 2\'b00))`. Latches pass combinational glitches directly downstream, fail ASIC DFT scan insertion, and complicate STA timing loops.',
    interviewTakeaway:
      'Assign safe default values at the very first line of every combinational `always @(*)` / `always_comb` block AND always include `default:` in every `case`.',
  },
  {
    id: 'bug-cdc-prelogic',
    slug: 'comb-logic-before-cdc-sync',
    title: 'Combinational Logic Before 2-FF CDC Synchronizer',
    category: 'sta-timing',
    difficulty: 'advanced',
    reelTag: 'Reel #04 · CDC Glitch',
    summary: 'AND-ing two domain-A signals right before the destination flop-1 creates combinational glitches across the clock boundary.',
    filename: 'bad_cdc_gate.sv',
    buggyCode: `module cdc_event_bridge (
  input  logic clk_b,
  input  logic rst_bn,
  input  logic domain_a_en,   // Asynchronous to clk_b
  input  logic domain_a_flag, // Asynchronous to clk_b
  output logic domain_b_trig
);
  logic s1;

  always_ff @(posedge clk_b or negedge rst_bn) begin
    if (!rst_bn) begin
      s1            <= 1'b0;
      domain_b_trig <= 1'b0;
    end else begin
      s1            <= domain_a_en & domain_a_flag;
      domain_b_trig <= s1;
    end
  end
endmodule`,
    buggyLines: [15],
    causes: [
      'Sampling combinational logic (`domain_a_en & domain_a_flag`) across clock domains can capture transient routing-skew glitches cleanly as false events',
      'Reset must be synchronous (`posedge rst_bn`) when crossing clock domains',
      'Two flip-flops are insufficient unless clock frequencies are integer multiples',
      '`s1` should be driven by `assign` instead of `always_ff`',
    ],
    correctCauseIndex: 0,
    fixedCode: `module cdc_event_bridge (
  input  logic clk_a,
  input  logic rst_an,
  input  logic clk_b,
  input  logic rst_bn,
  input  logic domain_a_en,
  input  logic domain_a_flag,
  output logic domain_b_trig
);
  logic combined_a_reg;
  logic s1;

  // Register combinational function in SOURCE clock domain first!
  always_ff @(posedge clk_a or negedge rst_an) begin
    if (!rst_an) combined_a_reg <= 1'b0;
    else         combined_a_reg <= domain_a_en & domain_a_flag;
  end

  // Launch clean flop output into destination 2-FF synchronizer
  always_ff @(posedge clk_b or negedge rst_bn) begin
    if (!rst_bn) begin
      s1            <= 1'b0;
      domain_b_trig <= 1'b0;
    end else begin
      s1            <= combined_a_reg;
      domain_b_trig <= s1;
    end
  end
endmodule`,
    hardwareImpact:
      'If `domain_a_en` rises 1->0 while `domain_a_flag` transitions 0->1 with slightly unequal wire delay, `domain_a_en & domain_a_flag` produces a short nanosecond spike (combinational hazard). In domain A it finishes before `clk_a`, so domain A ignores it; across an unsynchronized clock `clk_b`, `s1` can sample that glitch and fire a phantom interrupt!',
    interviewTakeaway:
      'Rule #1 of CDC: Signals crossing clock domains MUST be launched directly from a flip-flop output in the source clock domain — zero combinational gates between the launch flop and the destination synchronizer flop!',
  },
  {
    id: 'bug-width-mismatch',
    slug: 'silent-bitwidth-truncation-overflow',
    title: 'Silent Carry Loss & Overflow in Adder Expression',
    category: 'verilog-rtl',
    difficulty: 'beginner',
    reelTag: 'Reel #05 · Width Trap',
    summary: 'Self-determined 8-bit addition overflows before assignment into a 9-bit sum unless the LHS or operand sets the evaluation width properly.',
    filename: 'avg_calc.v',
    buggyCode: `module pixel_average (
  input  wire [7:0] p0,
  input  wire [7:0] p1,
  output wire [7:0] avg
);
  // Goal: compute (p0 + p1) / 2 without overflow!
  wire [7:0] total = p0 + p1;
  assign avg = total >> 1;
endmodule`,
    buggyLines: [7, 8],
    causes: [
      '`total` is only 8 bits wide (`[7:0]`), so the carry bit from `p0 + p1` is truncated before shifting right by 1',
      'Right-shift `>> 1` performs multiplication by 2 instead of division by 2',
      '`wire [7:0] total` cannot hold combinational sums inside modules',
      'Verilog requires `p0` and `p1` to be `signed` before using `+`',
    ],
    correctCauseIndex: 0,
    fixedCode: `module pixel_average (
  input  wire [7:0] p0,
  input  wire [7:0] p1,
  output wire [7:0] avg
);
  // Context-determined 9-bit addition preserves carry-out bit
  wire [8:0] total = p0 + p1;
  assign avg = total[8:1]; // Zero-cost wire slice replaces shift logic
endmodule`,
    hardwareImpact:
      'For `p0 = 200` and `p1 = 200`, the true sum is `400` (`9\'d400`), so the average is `200`. Because `total` is declared 8-bit, `400` truncates modulo-256 to `144`, and `144 >> 1` outputs `72` — massive silent image corruption!',
    interviewTakeaway:
      'Addition of two N-bit unsigned operands requires an `N+1`-bit target (`[N:0]`) to keep the carry bit. Always slice `sum[N:1]` instead of truncating before shifting.',
  },
  {
    id: 'bug-multibit-gray',
    slug: 'binary-pointer-cdc-sync',
    title: 'Multi-Bit Binary Pointer Crossing Clock Domains',
    category: 'sta-timing',
    difficulty: 'advanced',
    reelTag: 'Reel #06 · Async FIFO',
    summary: 'Synchronizing a binary write pointer across clock domains creates impossible phantom pointer values.',
    filename: 'fifo_ptr_cdc.sv',
    buggyCode: `module ptr_sync_broken (
  input  logic       rclk,
  input  logic       rrst_n,
  input  logic [3:0] wptr_bin, // Driven in wclk domain
  output logic [3:0] wptr_rclk
);
  logic [3:0] stage1;

  always_ff @(posedge rclk or negedge rrst_n) begin
    if (!rrst_n) begin
      stage1    <= 4'd0;
      wptr_rclk <= 4'd0;
    end else begin
      stage1    <= wptr_bin;
      wptr_rclk <= stage1;
    end
  end
endmodule`,
    buggyLines: [4, 14],
    causes: [
      'When `wptr_bin` transitions from `4\'b0111` (7) to `4\'b1000` (8), all 4 bits skew unevenly; `rclk` can sample `4\'b1111` (15) or `4\'b0000` (0)',
      '2-FF synchronizers only fail if reset is active-low (`rrst_n`)',
      'Four flip-flops in parallel violate single-driver checks in `always_ff`',
      'Binary pointers cannot increment in an asynchronous FIFO',
    ],
    correctCauseIndex: 0,
    fixedCode: `module ptr_sync_gray (
  input  logic       wclk,
  input  logic       wrst_n,
  input  logic       rclk,
  input  logic       rrst_n,
  input  logic [3:0] wptr_bin,
  output logic [3:0] wptr_gray_rclk
);
  logic [3:0] wptr_gray_reg;
  logic [3:0] stage1;

  // Convert Binary -> Gray and register in wclk domain first
  always_ff @(posedge wclk or negedge wrst_n) begin
    if (!wrst_n) wptr_gray_reg <= 4'd0;
    else         wptr_gray_reg <= wptr_bin ^ (wptr_bin >> 1);
  end

  // Synchronize 1-bit-changing Gray pointer into rclk
  always_ff @(posedge rclk or negedge rrst_n) begin
    if (!rrst_n) begin
      stage1         <= 4'd0;
      wptr_gray_rclk <= 4'd0;
    end else begin
      stage1         <= wptr_gray_reg;
      wptr_gray_rclk <= stage1;
    end
  end
endmodule`,
    hardwareImpact:
      'Because 4 binary bits switch simultaneously from `0111` to `1000` with picoseconds of wire skew and independent flip-flop metastability resolution, the read domain can sample bogus addresses like `1111` — causing false FIFO Empty/Full flags and data loss.',
    interviewTakeaway:
      'Gray code changes by at most 1 bit per increment (`bin ^ (bin >> 1)`). Even if that single changing bit goes metastable, it settles to either the old value `(N)` or new value `(N+1)`, never an impossible jump.',
  },
  {
    id: 'bug-incomplete-sens',
    slug: 'incomplete-sensitivity-list-mismatch',
    title: 'Incomplete Sensitivity List Sim/Synth Mismatch',
    category: 'rtl-bug-hunt',
    difficulty: 'beginner',
    reelTag: 'Reel #07 · Sim vs Synth',
    summary: 'Legacy `always @(a or sel)` drops signal `b`, producing passing RTL behavior that silently disagrees with synthesized silicon.',
    filename: 'legacy_mux.v',
    buggyCode: `module legacy_mux (
  input  wire a,
  input  wire b,
  input  wire sel,
  output reg  y
);
  always @(a or sel) begin
    if (sel) y = b;
    else     y = a;
  end
endmodule`,
    buggyLines: [7],
    causes: [
      'Signal `b` is missing from `@(a or sel)`, so changes on `b` while `sel == 1` are ignored in simulation even though synthesis builds a real 2:1 mux',
      '`y` must be assigned with `<=` inside an `always` block',
      '`sel` cannot be listed after `a` in sensitivity lists',
      'Combinational `if` blocks require at least 3 inputs to synthesize',
    ],
    correctCauseIndex: 0,
    fixedCode: `module modern_mux (
  input  wire a,
  input  wire b,
  input  wire sel,
  output reg  y
);
  // Wildcard @(*) automatically tracks every RHS signal
  always @(*) begin
    if (sel) y = b;
    else     y = a;
  end
endmodule`,
    hardwareImpact:
      'Synthesis tools ignore incomplete sensitivity lists on combinational blocks and generate a standard 2:1 MUX gate. Your RTL testbench freezes stale values whenever `b` toggles while `sel=1`, resulting in nasty gate-level simulation regressions.',
    interviewTakeaway:
      'Never manually list combinational signals in `always @(...)`. Always use `always @(*)` in Verilog-2001 or `always_comb` in SystemVerilog.',
  },
  {
    id: 'bug-casex-hazard',
    slug: 'casex-x-propagation-trap',
    title: 'Dangerous `casex` X-Masking in Priority Encoder',
    category: 'systemverilog-uvm',
    difficulty: 'intermediate',
    reelTag: 'Reel #08 · SV Verification',
    summary: '`casex` treats actual incoming `X` bits on request lines as wildcards, falsely matching the highest-priority branch.',
    filename: 'irq_arbiter.sv',
    buggyCode: `module irq_arbiter (
  input  logic [3:0] irq,
  output logic [1:0] irq_id,
  output logic       valid
);
  always_comb begin
    valid  = 1'b1;
    casex (irq)
      4'b1xxx: irq_id = 2'd3;
      4'b01xx: irq_id = 2'd2;
      4'b001x: irq_id = 2'd1;
      4'b0001: irq_id = 2'd0;
      default: begin
        irq_id = 2'd0;
        valid  = 1'b0;
      end
    endcase
  end
endmodule`,
    buggyLines: [8],
    causes: [
      '`casex` treats both `x` AND `z` in the selector `irq` as wildcards; if `irq[3]` is uninitialized `x`, it falsely grants `irq_id = 3`!',
      '`casex` is non-synthesizable in Xilinx Vivado and Design Compiler',
      'Missing `always_ff` keyword prevents priority decoding',
      '`default` branch must appear first inside `casex`',
    ],
    correctCauseIndex: 0,
    fixedCode: `module irq_arbiter (
  input  logic [3:0] irq,
  output logic [1:0] irq_id,
  output logic       valid
);
  always_comb begin
    valid  = 1'b1;
    casez (irq) // casez ONLY treats ?/z as wildcards — real X bugs still surface!
      4'b1???: irq_id = 2'd3;
      4'b01??: irq_id = 2'd2;
      4'b001?: irq_id = 2'd1;
      4'b0001: irq_id = 2'd0;
      default: begin
        irq_id = 2'd0;
        valid  = 1'b0;
      end
    endcase
  end
endmodule`,
    hardwareImpact:
      'If reset fails on a peripheral interrupt line leaving `irq = 4\'bxxxx`, `casex` immediately matches the first branch `4\'b1xxx` and reports `valid = 1, irq_id = 3` in simulation while real hardware goes haywire.',
    interviewTakeaway:
      'Avoid `casex` completely in production RTL. Use `casez` with `?` wildcards (for active-low/high-Z patterns) or explicit `if / else if` priority chains.',
  },
  {
    id: 'bug-signed-unsigned',
    slug: 'signed-unsigned-promotion-trap',
    title: 'Silent Signed-to-Unsigned Arithmetic Coercion',
    category: 'verilog-rtl',
    difficulty: 'intermediate',
    reelTag: 'Reel #09 · Arithmetic Trap',
    summary: 'Mixing one `signed` operand and one unsigned operand inside an expression silently coerces the entire expression to unsigned!',
    filename: 'offset_calc.v',
    buggyCode: `module dsp_bias (
  input  wire signed [7:0] sample_s, // e.g. -10 (8'hF6 = 246 unsigned)
  input  wire        [7:0] offset_u, // e.g. +20
  output wire signed [8:0] sum_s     // Expected: +10
);
  // Mixing signed and unsigned forces UNSIGNED evaluation!
  assign sum_s = sample_s + offset_u;
endmodule`,
    buggyLines: [7],
    causes: [
      'In Verilog rules, if ANY operand in an expression is unsigned (`offset_u`), ALL operands become unsigned: `8\'hF6` becomes `+246`, giving `+266` instead of `+10`',
      '`output wire signed [8:0]` cannot be assigned using `assign`',
      'Signed signals require `reg` keyword in Verilog-2001',
      'Adding two 8-bit operands produces an 8-bit wrapped result before widening',
    ],
    correctCauseIndex: 0,
    fixedCode: `module dsp_bias (
  input  wire signed [7:0] sample_s,
  input  wire        [7:0] offset_u,
  output wire signed [9:0] sum_s // 10 bits holds signed[-128..+127] + unsigned[0..255]
);
  // Convert unsigned offset_u to non-negative signed by prepending 1'b0
  wire signed [8:0] offset_s = $signed({1'b0, offset_u});
  assign sum_s = sample_s + offset_s;
endmodule`,
    hardwareImpact:
      'Mixing signed and unsigned operands disables sign extension (`sample_s` zero-extends instead of sign-extending!). For `-10 + 20`, hardware computes `246 + 20 = 266`, overflowing the accumulator silently.',
    interviewTakeaway:
      'Verilog rule: An expression is signed ONLY if ALL operands are signed. Safely convert an unsigned N-bit vector `u` to signed with `$signed({1\'b0, u})`.',
  },
  {
    id: 'bug-clk-gating-glitch',
    slug: 'comb-and-clock-gating-glitch',
    title: 'Glitchy Combinational AND Clock Gating',
    category: 'sta-timing',
    difficulty: 'advanced',
    reelTag: 'Reel #10 · Low Power Bug',
    summary: 'Gating a clock with a bare `assign gclk = clk & en;` chops clock pulses whenever `en` toggles mid-cycle.',
    filename: 'bad_clock_gate.v',
    buggyCode: `module power_saver (
  input  wire clk,
  input  wire en,
  input  wire [7:0] d,
  output reg  [7:0] q
);
  wire gclk;
  assign gclk = clk & en; // Raw AND clock gate!

  always @(posedge gclk) begin
    q <= d;
  end
endmodule`,
    buggyLines: [8, 10],
    causes: [
      'If `en` glitches or changes while `clk` is high, `gclk` produces clipped slivers that violate flip-flop minimum pulse width and corrupt `q`',
      '`wire gclk` cannot drive an `always @(posedge ...)` sensitivity list',
      'Clock signals must use `~clk` before `& en`',
      'Register `q` lacks a synchronous enable input on FPGAs',
    ],
    correctCauseIndex: 0,
    fixedCode: `module power_saver_clean (
  input  wire clk,
  input  wire rst_n,
  input  wire en,
  input  wire [7:0] d,
  output reg  [7:0] q
);
  // Synthesis-friendly synchronous clock-enable (maps cleanly to FPGA CE pin or ASIC ICG cell!)
  always @(posedge clk or negedge rst_n) begin
    if (!rst_n)  q <= 8'd0;
    else if (en) q <= d;
  end
endmodule`,
    hardwareImpact:
      'Raw combinational AND gates on clock trees create runt pulses (narrow glitches < 1ns) when `en` transitions while `clk == 1`, plus massive clock skew that ruins STA signoff.',
    interviewTakeaway:
      'Never hand-gate clocks with raw `clk & en` in RTL! Write `if (en) q <= d;` — synthesis tools automatically insert a glitch-free negative-latch Integrated Clock Gating (ICG) cell in ASICs or map directly to the flip-flop `CE` pin in FPGAs.',
  },
  {
    id: 'bug-reset-release',
    slug: 'raw-async-reset-release-recovery',
    title: 'Raw Async Reset Release Causing Partial Chip Wakeup',
    category: 'sta-timing',
    difficulty: 'advanced',
    reelTag: 'Reel #11 · Reset Architecture',
    summary: 'Connecting an external push-button or async reset directly to multiple FSM flip-flops causes asymmetric wakeups across bits.',
    filename: 'fsm_raw_reset.sv',
    buggyCode: `module fsm_controller (
  input  logic clk,
  input  logic ext_rst_n, // External unsynchronized reset pin
  input  logic start,
  output logic active
);
  typedef enum logic [1:0] {IDLE=2'b00, RUN=2'b01, DONE=2'b10} state_t;
  state_t state;

  always_ff @(posedge clk or negedge ext_rst_n) begin
    if (!ext_rst_n) state <= IDLE;
    else if (start) state <= RUN;
  end

  assign active = (state == RUN);
endmodule`,
    buggyLines: [3, 10],
    causes: [
      'When `ext_rst_n` releases 0->1 right near `posedge clk`, reset recovery/removal violations cause bit 0 and bit 1 of `state` to wake up on DIFFERENT clock cycles (e.g., invalid state `2\'b11`)',
      'Enums cannot be initialized inside `always_ff` blocks',
      '`assign active = (state == RUN)` creates a combinational loop',
      'Active-low reset must use `posedge ext_rst_n`',
    ],
    correctCauseIndex: 0,
    fixedCode: `module reset_synchronizer (
  input  logic clk,
  input  logic ext_rst_n,
  output logic sync_rst_n
);
  logic ff1;

  // Asynchronous Assert, Synchronous Deassert (Reset Bridge)
  always_ff @(posedge clk or negedge ext_rst_n) begin
    if (!ext_rst_n) begin
      ff1        <= 1'b0;
      sync_rst_n <= 1'b0;
    end else begin
      ff1        <= 1'b1;
      sync_rst_n <= ff1;
    end
  end
endmodule`,
    hardwareImpact:
      'Asynchronous reset deassertion violates flip-flop recovery/removal timing checks (`t_recovery` / `t_removal`). One flip-flop exits reset at cycle N while its neighbor stays reset until cycle N+1, throwing FSMs into lockup states.',
    interviewTakeaway:
      'Always pass external asynchronous resets through a 2-flop **Reset Synchronizer** (asynchronous assert for instant safety, synchronous deassertion for glitch-free recovery).',
  },
  {
    id: 'bug-async-bram-read',
    slug: 'fpga-async-read-prevents-bram',
    title: 'Asynchronous Memory Read Blocking FPGA BRAM Inference',
    category: 'fpga-architecture',
    difficulty: 'intermediate',
    reelTag: 'Reel #12 · FPGA Resource Trap',
    summary: 'Using combinational `assign rdata = mem[raddr];` forces Vivado to waste thousands of LUTs instead of inferring Block RAM.',
    filename: 'video_line_buf.v',
    buggyCode: `module video_line_buf #(
  parameter WIDTH = 16,
  parameter DEPTH = 2048
) (
  input  wire        clk,
  input  wire        we,
  input  wire [10:0] waddr,
  input  wire [10:0] raddr,
  input  wire [WIDTH-1:0] wdata,
  output wire [WIDTH-1:0] rdata
);
  reg [WIDTH-1:0] mem [0:DEPTH-1];

  always @(posedge clk) begin
    if (we) mem[waddr] <= wdata;
  end

  // Combinational read breaks Block RAM template!
  assign rdata = mem[raddr];
endmodule`,
    buggyLines: [19],
    causes: [
      'FPGA Block RAM primitives ONLY support synchronous (registered) reads; combinational `assign rdata = mem[raddr]` forces synthesis into distributed LUTRAM + giant MUX trees',
      '11-bit addresses cannot index 2048 entries (`2^11 = 2048`)',
      '`mem` needs `wire` instead of `reg` for continuous assignment reads',
      'Vivado forbids separate `waddr` and `raddr` ports on FPGA memories',
    ],
    correctCauseIndex: 0,
    fixedCode: `module video_line_buf #(
  parameter WIDTH = 16,
  parameter DEPTH = 2048
) (
  input  wire        clk,
  input  wire        we,
  input  wire [10:0] waddr,
  input  wire [10:0] raddr,
  input  wire [WIDTH-1:0] wdata,
  output reg  [WIDTH-1:0] rdata
);
  reg [WIDTH-1:0] mem [0:DEPTH-1];

  always @(posedge clk) begin
    if (we)
      mem[waddr] <= wdata;
    // Registered read output cleanly infers dual-port BRAM36E1!
    rdata <= mem[raddr];
  end
endmodule`,
    hardwareImpact:
      'A `2048 x 16` = 32 Kb memory written as combinational-read RTL consumes over 512 LUT6 slices and fails timing at 150 MHz. Registering `rdata` inside `always @(posedge clk)` maps the entire array into **1 single hard BRAM36 tile** at 300+ MHz.',
    interviewTakeaway:
      'Hard Block RAM tiles inside Xilinx/Intel FPGAs are strictly synchronous-read! Never put reset logic on memory arrays either (`if (!rst_n) mem <= 0` also kills BRAM inference).',
  },
];
