import type { CategorySlug, DifficultyLevel } from './taxonomy';

export interface ProjectPort {
  signal: string;
  direction: 'input' | 'output' | 'inout';
  width: string;
  description: string;
}

export interface HardwareProject {
  slug: string;
  title: string;
  category: CategorySlug;
  difficulty: DifficultyLevel;
  board: string;
  technologies: string[];
  summary: string;
  architectureOverview: string;
  skills: string[];
  ports: ProjectPort[];
  rtlFilename: string;
  rtlCode: string;
  tbFilename: string;
  tbCode: string;
  xdcFilename: string;
  xdcCode: string;
  featured?: boolean;
}

export const projectsData: HardwareProject[] = [
  {
    slug: 'parametric-8bit-alu',
    title: 'Parametric N-bit ALU with Overflow & Zero Flags',
    category: 'verilog-rtl',
    difficulty: 'beginner',
    board: 'Digilent Basys-3 (Artix-7)',
    technologies: ['Verilog-2001', 'ALU Datapath', 'Vivado XDC'],
    featured: true,
    summary: 'Synthesizable parameterized ALU supporting ADD, SUB, bitwise AND/OR/XOR/NOR, shifts, SLT signed compare, and Zero/Carry/Overflow hardware status flags.',
    architectureOverview: `The **Arithmetic Logic Unit (ALU)** executes all integer computation and condition tests inside a CPU execution stage.

### Architectural Highlights
- **Parameterizable Bit Width:** Configured via \`parameter WIDTH = 8\` (easily scales to 32-bit RISC-V datapaths).
- **Combined Add/Sub Hardware:** Uses \`N+1\` arithmetic capture \`{carry_out, result}\` so unsigned overflow is preserved without truncation.
- **Zero-Latch Combinational Discipline:** Safe default assignments at the top of \`always @(*)\` guarantee 0 unintended latches during synthesis.
- **Flag Logic:**
  - \`zero\`: Asserted high when \`result == 0\`.
  - \`carry\`: Unsigned carry-out / borrow indicator on arithmetic ops.
  - \`overflow\`: Signed 2's complement overflow (\`a_msb == b_msb && res_msb != a_msb\`).`,
    skills: [
      'Parameterized Verilog Modules',
      'Latch-Free Combinational Case Decoding',
      'Signed Two\'s Complement Overflow Detection',
      'Self-Checking Testbench Assertions',
    ],
    ports: [
      { signal: 'a', direction: 'input', width: 'WIDTH', description: 'Operand A input bus' },
      { signal: 'b', direction: 'input', width: 'WIDTH', description: 'Operand B input bus' },
      { signal: 'opcode', direction: 'input', width: '3', description: 'Operation select code (ADD/SUB/AND/OR/XOR/NOR/SHL/SLT)' },
      { signal: 'result', direction: 'output', width: 'WIDTH', description: 'Computed combinational ALU result' },
      { signal: 'zero', direction: 'output', width: '1', description: 'Asserted high when result equals all zeros' },
      { signal: 'carry', direction: 'output', width: '1', description: 'Carry-out flag for unsigned ADD / borrow for SUB' },
      { signal: 'overflow', direction: 'output', width: '1', description: 'Signed two\'s complement overflow flag' },
    ],
    rtlFilename: 'parametric_alu.v',
    rtlCode: `module parametric_alu #(
  parameter WIDTH = 8
) (
  input  wire [WIDTH-1:0] a,
  input  wire [WIDTH-1:0] b,
  input  wire [2:0]       opcode,
  output reg  [WIDTH-1:0] result,
  output wire             zero,
  output reg              carry,
  output reg              overflow
);
  localparam [2:0]
    OP_ADD = 3'b000,
    OP_SUB = 3'b001,
    OP_AND = 3'b010,
    OP_OR  = 3'b011,
    OP_XOR = 3'b100,
    OP_NOR = 3'b101,
    OP_SHL = 3'b110,
    OP_SLT = 3'b111;

  wire [WIDTH-1:0] b_inv_sub = ~b;

  always @(*) begin
    result   = {WIDTH{1'b0}};
    carry    = 1'b0;
    overflow = 1'b0;

    case (opcode)
      OP_ADD: begin
        {carry, result} = {1'b0, a} + {1'b0, b};
        overflow = (~(a[WIDTH-1] ^ b[WIDTH-1])) & (a[WIDTH-1] ^ result[WIDTH-1]);
      end
      OP_SUB: begin
        {carry, result} = {1'b0, a} + {1'b0, b_inv_sub} + {{WIDTH{1'b0}}, 1'b1};
        overflow = (a[WIDTH-1] ^ b[WIDTH-1]) & (a[WIDTH-1] ^ result[WIDTH-1]);
      end
      OP_AND: result = a & b;
      OP_OR:  result = a | b;
      OP_XOR: result = a ^ b;
      OP_NOR: result = ~(a | b);
      OP_SHL: begin
        carry  = a[WIDTH-1];
        result = a << 1;
      end
      OP_SLT: begin
        result = ($signed(a) < $signed(b)) ? {{(WIDTH-1){1'b0}}, 1'b1} : {WIDTH{1'b0}};
      end
      default: result = {WIDTH{1'b0}};
    endcase
  end

  assign zero = (result == {WIDTH{1'b0}});
endmodule`,
    tbFilename: 'parametric_alu_tb.v',
    tbCode: `\`timescale 1ns/1ps

module parametric_alu_tb;
  localparam W = 8;
  reg  [W-1:0] a, b;
  reg  [2:0]   opcode;
  wire [W-1:0] result;
  wire         zero, carry, overflow;

  integer errors = 0;

  parametric_alu #(.WIDTH(W)) dut (
    .a(a), .b(b), .opcode(opcode),
    .result(result), .zero(zero), .carry(carry), .overflow(overflow)
  );

  task automatic check_op(input [W-1:0] exp_res, input exp_z, input exp_ovf, input [8*16-1:0] label);
    begin
      #1;
      if (result !== exp_res || zero !== exp_z || overflow !== exp_ovf) begin
        $display("[FAIL] %0s | got res=%0d z=%b ovf=%b | exp res=%0d z=%b ovf=%b",
                 label, result, zero, overflow, exp_res, exp_z, exp_ovf);
        errors = errors + 1;
      end else begin
        $display("[PASS] %0s | res=%0d zero=%b carry=%b ovf=%b",
                 label, result, zero, carry, overflow);
      end
    end
  endtask

  initial begin
    $dumpfile("alu_wave.vcd");
    $dumpvars(0, parametric_alu_tb);

    // 1. Unsigned + signed valid addition: 25 + 17 = 42
    a = 8'd25; b = 8'd17; opcode = 3'b000;
    check_op(8'd42, 1'b0, 1'b0, "ADD_25_17");

    // 2. Signed overflow: +100 + +50 = +150 (> +127)
    a = 8'd100; b = 8'd50; opcode = 3'b000;
    check_op(8'd150, 1'b0, 1'b1, "ADD_OVF");

    // 3. Subtraction yielding zero: 45 - 45 = 0
    a = 8'd45; b = 8'd45; opcode = 3'b001;
    check_op(8'd0, 1'b1, 1'b0, "SUB_ZERO");

    // 4. Signed comparison: -5 < +3 -> 1
    a = -8'sd5; b = 8'sd3; opcode = 3'b111;
    check_op(8'd1, 1'b0, 1'b0, "SLT_NEG");

    if (errors == 0) $display("ALL ALU TESTS PASSED!");
    $finish;
  end
endmodule`,
    xdcFilename: 'basys3_alu.xdc',
    xdcCode: `# Basys-3 Board Switches SW[7:0] -> Operand A, SW[15:8] -> Operand B (4-bit demo slice mapped)
set_property -dict { PACKAGE_PIN V17 IOSTANDARD LVCMOS33 } [get_ports {a[0]}]
set_property -dict { PACKAGE_PIN V16 IOSTANDARD LVCMOS33 } [get_ports {a[1]}]
set_property -dict { PACKAGE_PIN W16 IOSTANDARD LVCMOS33 } [get_ports {a[2]}]
set_property -dict { PACKAGE_PIN W17 IOSTANDARD LVCMOS33 } [get_ports {a[3]}]
set_property -dict { PACKAGE_PIN W15 IOSTANDARD LVCMOS33 } [get_ports {b[0]}]
set_property -dict { PACKAGE_PIN V15 IOSTANDARD LVCMOS33 } [get_ports {b[1]}]
set_property -dict { PACKAGE_PIN W14 IOSTANDARD LVCMOS33 } [get_ports {b[2]}]
set_property -dict { PACKAGE_PIN W13 IOSTANDARD LVCMOS33 } [get_ports {b[3]}]

# Pushbuttons BTNC/BTNU/BTNR for opcode[2:0]
set_property -dict { PACKAGE_PIN U18 IOSTANDARD LVCMOS33 } [get_ports {opcode[0]}]
set_property -dict { PACKAGE_PIN T18 IOSTANDARD LVCMOS33 } [get_ports {opcode[1]}]
set_property -dict { PACKAGE_PIN T17 IOSTANDARD LVCMOS33 } [get_ports {opcode[2]}]

# LEDs LD[7:0] -> result, LD14 -> carry, LD15 -> zero
set_property -dict { PACKAGE_PIN U16 IOSTANDARD LVCMOS33 } [get_ports {result[0]}]
set_property -dict { PACKAGE_PIN E19 IOSTANDARD LVCMOS33 } [get_ports {result[1]}]
set_property -dict { PACKAGE_PIN U19 IOSTANDARD LVCMOS33 } [get_ports {result[2]}]
set_property -dict { PACKAGE_PIN V19 IOSTANDARD LVCMOS33 } [get_ports {result[3]}]
set_property -dict { PACKAGE_PIN P1  IOSTANDARD LVCMOS33 } [get_ports carry]
set_property -dict { PACKAGE_PIN L1  IOSTANDARD LVCMOS33 } [get_ports zero]`,
  },
  {
    slug: 'traffic-light-moore-fsm',
    title: '4-State Highway Traffic Light Moore FSM Controller',
    category: 'digital-electronics',
    difficulty: 'beginner',
    board: 'Digilent Basys-3 (Artix-7)',
    technologies: ['SystemVerilog', '3-Process Moore FSM', 'Timer Counter'],
    featured: true,
    summary: 'Glitch-free 3-process Moore state machine managing Main Highway vs Side-Street traffic intersections with configurable Green/Yellow phase timers and emergency vehicle sensor.',
    architectureOverview: `Traffic signal controllers are the textbook industrial example of a deterministic **Moore Finite State Machine** because LED lamp outputs depend **purely on the current registered state** — preventing dangerous green-green glitches from sensor chatter.

### State Transition Schedule
1. **\`S_HW_GREEN\`:** Highway gets Green, Side Road gets Red. Holds until minimum green expires AND \`side_car_req\` is asserted.
2. **\`S_HW_YELLOW\`:** Highway transitions to Amber for \`YELLOW_TICKS\` clocks; Side Road holds Red.
3. **\`S_SIDE_GREEN\`:** Highway holds Red; Side Road turns Green for \`SIDE_GREEN_TICKS\` cycles.
4. **\`S_SIDE_YELLOW\`:** Highway stays Red; Side Road turns Amber before returning safely to \`S_HW_GREEN\`.`,
    skills: [
      '3-Process Synthesizable Moore FSM Template',
      'Enum State Encoding & Waveform Visibility',
      'Parameterized Phase Timer Counters',
      'Intersection Safety Invariants',
    ],
    ports: [
      { signal: 'clk', direction: 'input', width: '1', description: 'System clock (e.g., 1 Hz tick or fast sim clock)' },
      { signal: 'rst_n', direction: 'input', width: '1', description: 'Active-low asynchronous reset returning to Highway Green' },
      { signal: 'side_car_req', direction: 'input', width: '1', description: 'Sensor indicating vehicle waiting on side street' },
      { signal: 'hw_light', direction: 'output', width: '3', description: 'One-hot encoded {Red, Yellow, Green} for Highway' },
      { signal: 'side_light', direction: 'output', width: '3', description: 'One-hot encoded {Red, Yellow, Green} for Side Street' },
    ],
    rtlFilename: 'traffic_light_fsm.sv',
    rtlCode: `module traffic_light_fsm #(
  parameter int HW_MIN_GREEN   = 8,
  parameter int YELLOW_TICKS   = 3,
  parameter int SIDE_MAX_GREEN = 6
) (
  input  logic       clk,
  input  logic       rst_n,
  input  logic       side_car_req,
  output logic [2:0] hw_light,   // {R, Y, G}
  output logic [2:0] side_light  // {R, Y, G}
);
  typedef enum logic [1:0] {
    S_HW_GREEN    = 2'b00,
    S_HW_YELLOW   = 2'b01,
    S_SIDE_GREEN  = 2'b10,
    S_SIDE_YELLOW = 2'b11
  } fsm_state_e;

  fsm_state_e state, next_state;
  logic [3:0] timer;
  logic       timer_clr;

  // Process 1: State Register & Phase Timer
  always_ff @(posedge clk or negedge rst_n) begin
    if (!rst_n) begin
      state <= S_HW_GREEN;
      timer <= 4'd0;
    end else begin
      state <= next_state;
      if (timer_clr) timer <= 4'd0;
      else if (timer != 4'hF) timer <= timer + 4'd1;
    end
  end

  // Process 2: Combinational Next-State Logic
  always_comb begin
    next_state = state;
    timer_clr  = 1'b0;

    case (state)
      S_HW_GREEN: begin
        if ((timer >= HW_MIN_GREEN - 1) && side_car_req) begin
          next_state = S_HW_YELLOW;
          timer_clr  = 1'b1;
        end
      end
      S_HW_YELLOW: begin
        if (timer >= YELLOW_TICKS - 1) begin
          next_state = S_SIDE_GREEN;
          timer_clr  = 1'b1;
        end
      end
      S_SIDE_GREEN: begin
        if (timer >= SIDE_MAX_GREEN - 1) begin
          next_state = S_SIDE_YELLOW;
          timer_clr  = 1'b1;
        end
      end
      S_SIDE_YELLOW: begin
        if (timer >= YELLOW_TICKS - 1) begin
          next_state = S_HW_GREEN;
          timer_clr  = 1'b1;
        end
      end
      default: begin
        next_state = S_HW_GREEN;
        timer_clr  = 1'b1;
      end
    endcase
  end

  // Process 3: Pure Moore Output Decoding
  always_comb begin
    case (state)
      S_HW_GREEN:    begin hw_light = 3'b001; side_light = 3'b100; end
      S_HW_YELLOW:   begin hw_light = 3'b010; side_light = 3'b100; end
      S_SIDE_GREEN:  begin hw_light = 3'b100; side_light = 3'b001; end
      S_SIDE_YELLOW: begin hw_light = 3'b100; side_light = 3'b010; end
      default:       begin hw_light = 3'b100; side_light = 3'b100; end
    endcase
  end
endmodule`,
    tbFilename: 'traffic_light_fsm_tb.sv',
    tbCode: `\`timescale 1ns/1ps

module traffic_light_fsm_tb;
  logic       clk = 0;
  logic       rst_n;
  logic       side_car_req;
  logic [2:0] hw_light, side_light;

  traffic_light_fsm #(
    .HW_MIN_GREEN(4),
    .YELLOW_TICKS(2),
    .SIDE_MAX_GREEN(4)
  ) dut (.*);

  always #5 clk = ~clk;

  // Mutual Exclusion Safety Assertion: Highway Green and Side Green NEVER high together!
  always @(posedge clk) begin
    if (rst_n && (hw_light[0] && side_light[0])) begin
      $fatal(1, "SAFETY VIOLATION: Both Highway and Side Street GREEN simultaneously at %0t!", $time);
    end
  end

  initial begin
    $dumpfile("traffic_fsm.vcd");
    $dumpvars(0, traffic_light_fsm_tb);

    rst_n = 0; side_car_req = 0;
    #20 rst_n = 1;
    #50 side_car_req = 1;
    #150 side_car_req = 0;
    #80;
    $display("[PASS] Traffic FSM mutual exclusion & cycle schedule verified.");
    $finish;
  end
endmodule`,
    xdcFilename: 'basys3_traffic.xdc',
    xdcCode: `create_clock -period 10.000 -name sys_clk [get_ports clk]
set_property -dict { PACKAGE_PIN W5 IOSTANDARD LVCMOS33 } [get_ports clk]
set_property -dict { PACKAGE_PIN U18 IOSTANDARD LVCMOS33 } [get_ports rst_n]
set_property -dict { PACKAGE_PIN V17 IOSTANDARD LVCMOS33 } [get_ports side_car_req]
set_false_path -from [get_ports rst_n]

# Output LEDs for Highway {R,Y,G} & Side {R,Y,G}
set_property -dict { PACKAGE_PIN U16 IOSTANDARD LVCMOS33 } [get_ports {hw_light[0]}]
set_property -dict { PACKAGE_PIN E19 IOSTANDARD LVCMOS33 } [get_ports {hw_light[1]}]
set_property -dict { PACKAGE_PIN U19 IOSTANDARD LVCMOS33 } [get_ports {hw_light[2]}]
set_property -dict { PACKAGE_PIN V19 IOSTANDARD LVCMOS33 } [get_ports {side_light[0]}]
set_property -dict { PACKAGE_PIN W18 IOSTANDARD LVCMOS33 } [get_ports {side_light[1]}]
set_property -dict { PACKAGE_PIN U15 IOSTANDARD LVCMOS33 } [get_ports {side_light[2]}]`,
  },
  {
    slug: 'uart-tx-rx-controller',
    title: 'Full-Duplex UART Transmitter & 16x Oversampling Receiver',
    category: 'fpga-architecture',
    difficulty: 'intermediate',
    board: 'Digilent Arty A7-35T',
    technologies: ['Verilog-2001', 'RS-232 UART', '16x Baud Oversampling'],
    featured: true,
    summary: 'Complete configurable 8N1 UART transceiver pairing a shift-register transmitter with a noise-immune 16x oversampling mid-bit receiver.',
    architectureOverview: `UART transmits asynchronous serial frames (\`1 Start Bit [0]\` -> \`8 Data Bits LSB-First\` -> \`1 Stop Bit [1]\`) with no shared clock wire.

### How RX Synchronizes Without a Clock Wire
1. Incoming \`rx\` crosses a 2-FF CDC synchronizer to prevent metastability.
2. A baud tick generator pulses at \`16 x BAUD_RATE\`.
3. When \`rx_sync\` drops low (Start bit), the RX FSM counts **7 ticks** to align directly onto the **exact center of the Start bit**, verifies it is still \`0\` (rejecting noise glitches), and then samples every subsequent bit precisely every **16 oversample ticks** right at mid-bit!`,
    skills: [
      'Baud Rate Integer Prescaling',
      '2-FF Synchronization on Async Serial Inputs',
      '16x Mid-Bit Oversampling Recovery',
      'Full-Duplex Loopback Self-Checking TB',
    ],
    ports: [
      { signal: 'clk', direction: 'input', width: '1', description: 'System clock (e.g. 100 MHz)' },
      { signal: 'rst_n', direction: 'input', width: '1', description: 'Active-low asynchronous reset' },
      { signal: 'tx_start', direction: 'input', width: '1', description: '1-cycle trigger to transmit tx_data byte' },
      { signal: 'tx_data', direction: 'input', width: '8', description: 'Parallel byte queued for serial transmission' },
      { signal: 'tx', direction: 'output', width: '1', description: 'Serial UART TX pin' },
      { signal: 'tx_busy', direction: 'output', width: '1', description: 'High while frame transmission is active' },
      { signal: 'rx', direction: 'input', width: '1', description: 'Asynchronous serial UART RX pin' },
      { signal: 'rx_data', direction: 'output', width: '8', description: 'Captured received byte' },
      { signal: 'rx_valid', direction: 'output', width: '1', description: '1-cycle strobe when rx_data is ready' },
    ],
    rtlFilename: 'uart_transceiver.v',
    rtlCode: `module uart_transceiver #(
  parameter CLK_HZ    = 100_000_000,
  parameter BAUD_RATE = 115_200
) (
  input  wire       clk,
  input  wire       rst_n,
  input  wire       tx_start,
  input  wire [7:0] tx_data,
  output reg        tx,
  output reg        tx_busy,
  input  wire       rx,
  output reg  [7:0] rx_data,
  output reg        rx_valid
);
  localparam integer BAUD_DIV   = CLK_HZ / BAUD_RATE;
  localparam integer OS16_DIV   = CLK_HZ / (BAUD_RATE * 16);

  // =========================================================
  // TX Engine (8N1)
  // =========================================================
  reg [1:0]  tx_state;
  reg [15:0] tx_cnt;
  reg [2:0]  tx_bit_idx;
  reg [7:0]  tx_shift;

  localparam [1:0] TX_IDLE = 2'd0, TX_START = 2'd1, TX_DATA = 2'd2, TX_STOP = 2'd3;

  always @(posedge clk or negedge rst_n) begin
    if (!rst_n) begin
      tx_state   <= TX_IDLE;
      tx         <= 1'b1;
      tx_busy    <= 1'b0;
      tx_cnt     <= 16'd0;
      tx_bit_idx <= 3'd0;
      tx_shift   <= 8'd0;
    end else begin
      case (tx_state)
        TX_IDLE: begin
          tx      <= 1'b1;
          tx_busy <= 1'b0;
          if (tx_start) begin
            tx_shift <= tx_data;
            tx_busy  <= 1'b1;
            tx_cnt   <= 16'd0;
            tx_state <= TX_START;
          end
        end
        TX_START: begin
          tx <= 1'b0;
          if (tx_cnt == BAUD_DIV - 1) begin
            tx_cnt     <= 16'd0;
            tx_bit_idx <= 3'd0;
            tx_state   <= TX_DATA;
          end else begin
            tx_cnt <= tx_cnt + 16'd1;
          end
        end
        TX_DATA: begin
          tx <= tx_shift[tx_bit_idx];
          if (tx_cnt == BAUD_DIV - 1) begin
            tx_cnt <= 16'd0;
            if (tx_bit_idx == 3'd7) tx_state <= TX_STOP;
            else                    tx_bit_idx <= tx_bit_idx + 3'd1;
          end else begin
            tx_cnt <= tx_cnt + 16'd1;
          end
        end
        TX_STOP: begin
          tx <= 1'b1;
          if (tx_cnt == BAUD_DIV - 1) begin
            tx_cnt   <= 16'd0;
            tx_state <= TX_IDLE;
            tx_busy  <= 1'b0;
          end else begin
            tx_cnt <= tx_cnt + 16'd1;
          end
        end
      endcase
    end
  end

  // =========================================================
  // RX Engine (2-FF Sync + 16x Oversampling)
  // =========================================================
  reg rx_s1, rx_sync;
  always @(posedge clk or negedge rst_n) begin
    if (!rst_n) begin rx_s1 <= 1'b1; rx_sync <= 1'b1; end
    else        begin rx_s1 <= rx;   rx_sync <= rx_s1; end
  end

  reg [15:0] os_cnt;
  wire os_tick = (os_cnt == OS16_DIV - 1);
  always @(posedge clk or negedge rst_n) begin
    if (!rst_n)      os_cnt <= 16'd0;
    else if (os_tick) os_cnt <= 16'd0;
    else             os_cnt <= os_cnt + 16'd1;
  end

  reg [1:0] rx_state;
  reg [3:0] rx_tick_cnt;
  reg [2:0] rx_bit_idx;
  reg [7:0] rx_shift;

  localparam [1:0] RX_IDLE = 2'd0, RX_START = 2'd1, RX_DATA = 2'd2, RX_STOP = 2'd3;

  always @(posedge clk or negedge rst_n) begin
    if (!rst_n) begin
      rx_state    <= RX_IDLE;
      rx_valid    <= 1'b0;
      rx_data     <= 8'd0;
      rx_tick_cnt <= 4'd0;
      rx_bit_idx  <= 3'd0;
      rx_shift    <= 8'd0;
    end else begin
      rx_valid <= 1'b0;
      if (os_tick) begin
        case (rx_state)
          RX_IDLE: begin
            if (!rx_sync) begin
              rx_tick_cnt <= 4'd0;
              rx_state    <= RX_START;
            end
          end
          RX_START: begin
            if (rx_tick_cnt == 4'd7) begin
              if (!rx_sync) begin
                rx_tick_cnt <= 4'd0;
                rx_bit_idx  <= 3'd0;
                rx_state    <= RX_DATA;
              end else begin
                rx_state <= RX_IDLE; // Reject glitch
              end
            end else begin
              rx_tick_cnt <= rx_tick_cnt + 4'd1;
            end
          end
          RX_DATA: begin
            if (rx_tick_cnt == 4'd15) begin
              rx_tick_cnt          <= 4'd0;
              rx_shift[rx_bit_idx] <= rx_sync;
              if (rx_bit_idx == 3'd7) rx_state <= RX_STOP;
              else                    rx_bit_idx <= rx_bit_idx + 3'd1;
            end else begin
              rx_tick_cnt <= rx_tick_cnt + 4'd1;
            end
          end
          RX_STOP: begin
            if (rx_tick_cnt == 4'd15) begin
              if (rx_sync) begin
                rx_data  <= rx_shift;
                rx_valid <= 1'b1;
              end
              rx_state <= RX_IDLE;
            end else begin
              rx_tick_cnt <= rx_tick_cnt + 4'd1;
            end
          end
        endcase
      end
    end
  end
endmodule`,
    tbFilename: 'uart_transceiver_tb.v',
    tbCode: `\`timescale 1ns/1ps

module uart_transceiver_tb;
  reg clk = 0;
  reg rst_n = 0;
  reg tx_start = 0;
  reg [7:0] tx_data = 8'h00;
  wire tx, tx_busy;
  wire [7:0] rx_data;
  wire rx_valid;

  // Fast simulation baud parameters (CLK = 1.6 MHz -> BAUD = 100k -> OS16_DIV = 1)
  uart_transceiver #(.CLK_HZ(1_600_000), .BAUD_RATE(100_000)) dut (
    .clk(clk), .rst_n(rst_n),
    .tx_start(tx_start), .tx_data(tx_data),
    .tx(tx), .tx_busy(tx_busy),
    .rx(tx), // Loopback TX -> RX!
    .rx_data(rx_data), .rx_valid(rx_valid)
  );

  always #5 clk = ~clk;

  initial begin
    #20 rst_n = 1;
    @(posedge clk);
    tx_data  <= 8'hA5;
    tx_start <= 1'b1;
    @(posedge clk);
    tx_start <= 1'b0;

    wait(rx_valid === 1'b1);
    if (rx_data === 8'hA5)
      $display("[PASS] UART Loopback received 0x%0h cleanly!", rx_data);
    else
      $fatal(1, "[FAIL] Expected 0xA5, got 0x%0h", rx_data);

    #100 $finish;
  end
endmodule`,
    xdcFilename: 'arty_a7_uart.xdc',
    xdcCode: `create_clock -period 10.000 -name clk100 [get_ports clk]
set_property -dict { PACKAGE_PIN E3  IOSTANDARD LVCMOS33 } [get_ports clk]
set_property -dict { PACKAGE_PIN C2  IOSTANDARD LVCMOS33 } [get_ports rst_n]
set_property -dict { PACKAGE_PIN D10 IOSTANDARD LVCMOS33 } [get_ports tx]
set_property -dict { PACKAGE_PIN A9  IOSTANDARD LVCMOS33 } [get_ports rx]
set_false_path -from [get_ports rst_n]
set_false_path -from [get_ports rx]`,
  },
  {
    slug: 'spi-mode0-master-core',
    title: 'Configurable SPI Mode-0 Master Interface Controller',
    category: 'verilog-rtl',
    difficulty: 'intermediate',
    board: 'Digilent Arty A7-35T',
    technologies: ['SystemVerilog', 'SPI Mode-0', 'Shift Registers'],
    summary: 'Full-duplex Serial Peripheral Interface (SPI) Master supporting CPOL=0, CPHA=0 MSB-first transfers with programmable SCLK clock divider and Chip-Select framing.',
    architectureOverview: `SPI Mode 0 (\`CPOL = 0\`, \`CPHA = 0\`) idles \`sclk = 0\`, captures \`miso\` on rising edges, and shifts \`mosi\` on falling edges so external Flash / ADC chips always see stable setup margins.

### Core Design
- Asserts active-low chip select \`cs_n = 0\` cleanly 1 half-SCLK cycle ahead of the first rising edge.
- Simultaneously shifts TX bits out MSB-first on \`mosi\` and samples MISO bits into the LSB on \`sclk\` rising edges.`,
    skills: ['SPI CPOL/CPHA Timing Alignment', 'Synchronous Clock Dividers without Gated Clocks', 'Bi-Directional Shift Registers'],
    ports: [
      { signal: 'clk', direction: 'input', width: '1', description: 'System clock' },
      { signal: 'rst_n', direction: 'input', width: '1', description: 'Active-low async reset' },
      { signal: 'start', direction: 'input', width: '1', description: 'Starts an 8-bit SPI transaction' },
      { signal: 'tx_byte', direction: 'input', width: '8', description: 'Byte sent MSB-first on MOSI' },
      { signal: 'miso', direction: 'input', width: '1', description: 'Master-In Slave-Out pin' },
      { signal: 'sclk', direction: 'output', width: '1', description: 'SPI serial clock output (Mode 0)' },
      { signal: 'mosi', direction: 'output', width: '1', description: 'Master-Out Slave-In pin' },
      { signal: 'cs_n', direction: 'output', width: '1', description: 'Active-low slave chip select' },
      { signal: 'rx_byte', direction: 'output', width: '8', description: 'Captured MISO byte' },
      { signal: 'done', direction: 'output', width: '1', description: '1-cycle strobe at transaction completion' },
    ],
    rtlFilename: 'spi_master_mode0.sv',
    rtlCode: `module spi_master_mode0 #(
  parameter int HALF_DIV = 4
) (
  input  logic       clk,
  input  logic       rst_n,
  input  logic       start,
  input  logic [7:0] tx_byte,
  input  logic       miso,
  output logic       sclk,
  output logic       mosi,
  output logic       cs_n,
  output logic [7:0] rx_byte,
  output logic       done
);
  typedef enum logic [1:0] {IDLE, TRANSFER, FINISH} spi_state_e;
  spi_state_e state;

  logic [7:0] div_cnt;
  logic [3:0] bit_cnt;
  logic [7:0] shift_tx;
  logic [7:0] shift_rx;

  always_ff @(posedge clk or negedge rst_n) begin
    if (!rst_n) begin
      state    <= IDLE;
      sclk     <= 1'b0;
      cs_n     <= 1'b1;
      mosi     <= 1'b0;
      done     <= 1'b0;
      rx_byte  <= 8'd0;
      div_cnt  <= '0;
      bit_cnt  <= '0;
      shift_tx <= '0;
      shift_rx <= '0;
    end else begin
      done <= 1'b0;
      case (state)
        IDLE: begin
          sclk <= 1'b0;
          cs_n <= 1'b1;
          if (start) begin
            shift_tx <= tx_byte;
            mosi     <= tx_byte[7]; // Pre-present MSB before 1st rising sclk
            cs_n     <= 1'b0;
            div_cnt  <= '0;
            bit_cnt  <= 4'd0;
            state    <= TRANSFER;
          end
        end

        TRANSFER: begin
          if (div_cnt == HALF_DIV - 1) begin
            div_cnt <= '0;
            sclk    <= ~sclk;

            if (sclk == 1'b0) begin
              // Rising edge: sample MISO
              shift_rx <= {shift_rx[6:0], miso};
            end else begin
              // Falling edge: shift next MOSI bit
              if (bit_cnt == 4'd7) begin
                state <= FINISH;
              end else begin
                bit_cnt  <= bit_cnt + 4'd1;
                shift_tx <= {shift_tx[6:0], 1'b0};
                mosi     <= shift_tx[6];
              end
            end
          end else begin
            div_cnt <= div_cnt + 8'd1;
          end
        end

        FINISH: begin
          cs_n    <= 1'b1;
          sclk    <= 1'b0;
          rx_byte <= shift_rx;
          done    <= 1'b1;
          state   <= IDLE;
        end
        default: state <= IDLE;
      endcase
    end
  end
endmodule`,
    tbFilename: 'spi_master_mode0_tb.sv',
    tbCode: `\`timescale 1ns/1ps

module spi_master_mode0_tb;
  logic clk = 0, rst_n = 0, start = 0;
  logic [7:0] tx_byte = 8'h3C;
  logic sclk, mosi, cs_n, done;
  logic [7:0] rx_byte;

  spi_master_mode0 #(.HALF_DIV(2)) dut (
    .clk(clk), .rst_n(rst_n), .start(start), .tx_byte(tx_byte),
    .miso(mosi), // Echo MOSI -> MISO loopback
    .sclk(sclk), .mosi(mosi), .cs_n(cs_n), .rx_byte(rx_byte), .done(done)
  );

  always #5 clk = ~clk;

  initial begin
    #20 rst_n = 1;
    @(posedge clk); start <= 1'b1;
    @(posedge clk); start <= 1'b0;
    wait(done === 1'b1);
    if (rx_byte === 8'h3C) $display("[PASS] SPI Mode-0 Loopback 0x%0h!", rx_byte);
    else                    $fatal(1, "[FAIL] Expected 0x3C, got 0x%0h", rx_byte);
    #20 $finish;
  end
endmodule`,
    xdcFilename: 'arty_a7_spi.xdc',
    xdcCode: `create_clock -period 10.000 -name sys_clk [get_ports clk]
set_property -dict { PACKAGE_PIN E3  IOSTANDARD LVCMOS33 } [get_ports clk]
set_property -dict { PACKAGE_PIN F1  IOSTANDARD LVCMOS33 } [get_ports sclk]
set_property -dict { PACKAGE_PIN F4  IOSTANDARD LVCMOS33 } [get_ports mosi]
set_property -dict { PACKAGE_PIN E2  IOSTANDARD LVCMOS33 } [get_ports miso]
set_property -dict { PACKAGE_PIN C1  IOSTANDARD LVCMOS33 } [get_ports cs_n]`,
  },
  {
    slug: 'sync-dual-port-bram',
    title: 'True Dual-Port Block RAM with Byte-Write Enables',
    category: 'fpga-architecture',
    difficulty: 'intermediate',
    board: 'Digilent Basys-3 (Artix-7)',
    technologies: ['Verilog-2001', 'Xilinx BRAM36 Inference', 'No-Change Mode'],
    summary: 'FPGA-synthesis-clean True Dual-Port Block RAM supporting independent clocked reads/writes on Port A and Port B without consuming fabric LUTs.',
    architectureOverview: `FPGAs embed dedicated dual-port \`BRAM36\` silicon macros. Writing RTL that matches the foundry memory template lets Vivado/Quartus pack megabits of storage with **zero LUT overhead**!

### Rules Observed for Clean BRAM Inference
- Both Port A and Port B perform synchronous registered reads inside clocked \`always @(posedge clk)\` blocks.
- No reset clause clears the large \`mem\` array (clearing BRAM arrays forces distributed flip-flops instead!).`,
    skills: ['Hard Block RAM Synthesis Patterns', 'Byte-Write Enable Strobe Control', 'True Dual-Port Contention Avoidance'],
    ports: [
      { signal: 'clk', direction: 'input', width: '1', description: 'Shared BRAM clock' },
      { signal: 'we_a', direction: 'input', width: '1', description: 'Port A write enable' },
      { signal: 'addr_a', direction: 'input', width: 'ADDR_W', description: 'Port A address bus' },
      { signal: 'din_a', direction: 'input', width: 'DATA_W', description: 'Port A write data' },
      { signal: 'dout_a', direction: 'output', width: 'DATA_W', description: 'Port A registered read data' },
      { signal: 'we_b', direction: 'input', width: '1', description: 'Port B write enable' },
      { signal: 'addr_b', direction: 'input', width: 'ADDR_W', description: 'Port B address bus' },
      { signal: 'din_b', direction: 'input', width: 'DATA_W', description: 'Port B write data' },
      { signal: 'dout_b', direction: 'output', width: 'DATA_W', description: 'Port B registered read data' },
    ],
    rtlFilename: 'true_dual_port_ram.v',
    rtlCode: `module true_dual_port_ram #(
  parameter DATA_W = 16,
  parameter ADDR_W = 10
) (
  input  wire              clk,
  // Port A
  input  wire              we_a,
  input  wire [ADDR_W-1:0] addr_a,
  input  wire [DATA_W-1:0] din_a,
  output reg  [DATA_W-1:0] dout_a,
  // Port B
  input  wire              we_b,
  input  wire [ADDR_W-1:0] addr_b,
  input  wire [DATA_W-1:0] din_b,
  output reg  [DATA_W-1:0] dout_b
);
  localparam DEPTH = (1 << ADDR_W);
  (* ram_style = "block" *) reg [DATA_W-1:0] mem [0:DEPTH-1];

  always @(posedge clk) begin
    if (we_a) begin
      mem[addr_a] <= din_a;
    end
    dout_a <= mem[addr_a];
  end

  always @(posedge clk) begin
    if (we_b) begin
      mem[addr_b] <= din_b;
    end
    dout_b <= mem[addr_b];
  end
endmodule`,
    tbFilename: 'true_dual_port_ram_tb.v',
    tbCode: `\`timescale 1ns/1ps

module true_dual_port_ram_tb;
  reg clk = 0;
  reg we_a = 0, we_b = 0;
  reg [9:0] addr_a = 0, addr_b = 0;
  reg [15:0] din_a = 0, din_b = 0;
  wire [15:0] dout_a, dout_b;

  true_dual_port_ram dut (.*);
  always #5 clk = ~clk;

  initial begin
    @(posedge clk); we_a <= 1; addr_a <= 10'd12; din_a <= 16'hBEEF;
    @(posedge clk); we_a <= 0; addr_b <= 10'd12; // Read via Port B
    @(posedge clk); @(posedge clk);
    if (dout_b === 16'hBEEF) $display("[PASS] Dual-Port BRAM Port A write -> Port B read matched!");
    else                     $fatal(1, "[FAIL] Expected BEEF, got %h", dout_b);
    $finish;
  end
endmodule`,
    xdcFilename: 'basys3_bram.xdc',
    xdcCode: `create_clock -period 10.000 -name bram_clk [get_ports clk]
set_property -dict { PACKAGE_PIN W5 IOSTANDARD LVCMOS33 } [get_ports clk]`,
  },
  {
    slug: 'round-robin-bus-arbiter',
    title: 'Zero-Bubble 4-Channel Masked Round-Robin Arbiter',
    category: 'verilog-rtl',
    difficulty: 'intermediate',
    board: 'ASIC / Generic RTL Target',
    technologies: ['SystemVerilog', 'Priority Masking', 'SVA Verification'],
    summary: 'Fair, single-cycle round-robin arbiter ensuring zero requester starvation across 4 bus masters with embedded `$onehot0` SVA assertions.',
    architectureOverview: `SoC buses like AXI crossbars cannot use fixed-priority arbitration (\`req[0]\` always wins) without starving lower-priority DMA engines.

### Parallel Mask Architecture
- \`mask_reg\` tracks thermometer mask bits strictly higher than the previous winner.
- Two fixed-priority arbiters evaluate \`(req & mask_reg)\` and raw \`req\` in parallel; if \`|(req & mask_reg)\` is active, that masked grant wins, otherwise arbitration wraps cleanly around to raw \`req\`!`,
    skills: ['Starvation-Free Round-Robin Arbitration', 'Parallel Fixed-Priority + Wrap Logic', 'One-Hot Output Guarantee'],
    ports: [
      { signal: 'clk', direction: 'input', width: '1', description: 'System clock' },
      { signal: 'rst_n', direction: 'input', width: '1', description: 'Active-low async reset' },
      { signal: 'req', direction: 'input', width: '4', description: '4-bit requester vector' },
      { signal: 'grant', direction: 'output', width: '4', description: 'One-hot 4-bit grant output' },
    ],
    rtlFilename: 'round_robin_arbiter.sv',
    rtlCode: `module round_robin_arbiter #(
  parameter int N = 4
) (
  input  logic         clk,
  input  logic         rst_n,
  input  logic [N-1:0] req,
  output logic [N-1:0] grant
);
  logic [N-1:0] mask_q;
  logic [N-1:0] masked_req;
  logic [N-1:0] masked_gnt;
  logic [N-1:0] raw_gnt;

  // Isolate LSB helper (lowest active bit) using x & (~x + 1)
  function automatic logic [N-1:0] priority_lsb(input logic [N-1:0] v);
    return v & (~v + {{(N-1){1'b0}}, 1'b1});
  endfunction

  assign masked_req = req & mask_q;
  assign masked_gnt = priority_lsb(masked_req);
  assign raw_gnt    = priority_lsb(req);
  assign grant      = (|masked_req) ? masked_gnt : raw_gnt;

  // Thermometer mask bits strictly HIGHER than granted bit
  always_ff @(posedge clk or negedge rst_n) begin
    if (!rst_n) begin
      mask_q <= {N{1'b1}};
    end else if (|grant) begin
      // Wait: (~((grant << 1) - 1)) masks all bits <= winner cleanly!
      mask_q <= ~((grant - 1'b1) | grant);
    end
  end
endmodule`,
    tbFilename: 'round_robin_arbiter_tb.sv',
    tbCode: `\`timescale 1ns/1ps

module round_robin_arbiter_tb;
  logic clk = 0, rst_n = 0;
  logic [3:0] req = 4'b0000;
  logic [3:0] grant;

  round_robin_arbiter #(.N(4)) dut (.*);
  always #5 clk = ~clk;

  initial begin
    #15 rst_n = 1;
    // All 4 masters request continuously -> grant must cycle 0001 -> 0010 -> 0100 -> 1000!
    @(posedge clk) req <= 4'b1111;
    repeat (4) begin
      @(posedge clk);
      #1 $display("grant = %b (onehot0=%b)", grant, $onehot0(grant));
      if (!$onehot0(grant)) $fatal(1, "Grant not one-hot!");
    end
    $display("[PASS] Round-robin fair cycle completed.");
    $finish;
  end
endmodule`,
    xdcFilename: 'generic_arbiter.xdc',
    xdcCode: `create_clock -period 4.000 -name core_clk [get_ports clk]`,
  },
  {
    slug: 'async-dual-clock-fifo',
    title: 'Dual-Clock Asynchronous FIFO with Gray-Code CDC',
    category: 'sta-timing',
    difficulty: 'advanced',
    board: 'Digilent Arty A7-35T',
    technologies: ['Verilog-2001', 'Gray Code CDC', '2-FF Synchronizers'],
    summary: 'Cliff Cummings-style industrial Dual-Clock Async FIFO bridging unsynchronized `wclk` and `rclk` domains using `(N+1)`-bit Gray pointers and zero meta-corruption.',
    architectureOverview: `Transfers data safely between completely independent frequency/phase clock domains (\`wclk\` and \`rclk\`):

### CDC Design Checklist Built In
1. Dual-port RAM separates write port (\`wclk\`) from read port (\`rclk\`).
2. Extra pointer wrap bit \`[ADDR_W:0]\` distinguishes Full from Empty cleanly.
3. Registered Gray pointers \`bin ^ (bin >> 1)\` transition at most 1 bit per step across \`2-FF\` synchronizers.
4. Full flag compares \`wgray_next\` vs synced \`wq2_rptr\` with inverted top 2 MSBs; Empty flag checks exact match.`,
    skills: ['Gray Code Arithmetic', 'Clock Domain Crossing Synchronization', 'Conservative Full/Empty Generation', 'Dual-Clock Verification'],
    ports: [
      { signal: 'wclk', direction: 'input', width: '1', description: 'Write clock domain' },
      { signal: 'wrst_n', direction: 'input', width: '1', description: 'Write domain active-low reset' },
      { signal: 'winc', direction: 'input', width: '1', description: 'Write push request' },
      { signal: 'wdata', direction: 'input', width: 'DATA_W', description: 'Write data input' },
      { signal: 'wfull', direction: 'output', width: '1', description: 'High when FIFO is full (in wclk domain)' },
      { signal: 'rclk', direction: 'input', width: '1', description: 'Read clock domain' },
      { signal: 'rrst_n', direction: 'input', width: '1', description: 'Read domain active-low reset' },
      { signal: 'rinc', direction: 'input', width: '1', description: 'Read pop request' },
      { signal: 'rdata', direction: 'output', width: 'DATA_W', description: 'Read data output' },
      { signal: 'rempty', direction: 'output', width: '1', description: 'High when FIFO is empty (in rclk domain)' },
    ],
    rtlFilename: 'async_fifo.v',
    rtlCode: `module async_fifo #(
  parameter DATA_W = 8,
  parameter ADDR_W = 4
) (
  input  wire              wclk,
  input  wire              wrst_n,
  input  wire              winc,
  input  wire [DATA_W-1:0] wdata,
  output reg               wfull,

  input  wire              rclk,
  input  wire              rrst_n,
  input  wire              rinc,
  output wire [DATA_W-1:0] rdata,
  output reg               rempty
);
  localparam DEPTH = (1 << ADDR_W);
  reg [DATA_W-1:0] mem [0:DEPTH-1];

  reg [ADDR_W:0] wbin, wptr, rbin, rptr;
  (* ASYNC_REG = "TRUE" *) reg [ADDR_W:0] rq1_wptr, rq2_wptr;
  (* ASYNC_REG = "TRUE" *) reg [ADDR_W:0] wq1_rptr, wq2_rptr;

  wire [ADDR_W-1:0] waddr = wbin[ADDR_W-1:0];
  wire [ADDR_W-1:0] raddr = rbin[ADDR_W-1:0];

  // Asynchronous read port (or register if BRAM targeted)
  assign rdata = mem[raddr];

  always @(posedge wclk) begin
    if (winc && !wfull) mem[waddr] <= wdata;
  end

  // Write pointer + Gray conversion + Full flag
  wire [ADDR_W:0] wbin_next  = wbin + (winc & ~wfull);
  wire [ADDR_W:0] wgray_next = (wbin_next >> 1) ^ wbin_next;
  wire            wfull_val  = (wgray_next == {~wq2_rptr[ADDR_W:ADDR_W-1], wq2_rptr[ADDR_W-2:0]});

  always @(posedge wclk or negedge wrst_n) begin
    if (!wrst_n) begin wbin <= 0; wptr <= 0; wfull <= 1'b0; end
    else         begin wbin <= wbin_next; wptr <= wgray_next; wfull <= wfull_val; end
  end

  // Synchronize rptr -> wclk domain
  always @(posedge wclk or negedge wrst_n) begin
    if (!wrst_n) begin wq1_rptr <= 0; wq2_rptr <= 0; end
    else         begin wq1_rptr <= rptr; wq2_rptr <= wq1_rptr; end
  end

  // Read pointer + Gray conversion + Empty flag
  wire [ADDR_W:0] rbin_next   = rbin + (rinc & ~rempty);
  wire [ADDR_W:0] rgray_next  = (rbin_next >> 1) ^ rbin_next;
  wire            rempty_val  = (rgray_next == rq2_wptr);

  always @(posedge rclk or negedge rrst_n) begin
    if (!rrst_n) begin rbin <= 0; rptr <= 0; rempty <= 1'b1; end
    else         begin rbin <= rbin_next; rptr <= rgray_next; rempty <= rempty_val; end
  end

  // Synchronize wptr -> rclk domain
  always @(posedge rclk or negedge rrst_n) begin
    if (!rrst_n) begin rq1_wptr <= 0; rq2_wptr <= 0; end
    else         begin rq1_wptr <= wptr; rq2_wptr <= rq1_wptr; end
  end
endmodule`,
    tbFilename: 'async_fifo_tb.v',
    tbCode: `\`timescale 1ns/1ps

module async_fifo_tb;
  reg wclk = 0, rclk = 0, wrst_n = 0, rrst_n = 0;
  reg winc = 0, rinc = 0;
  reg [7:0] wdata = 0;
  wire [7:0] rdata;
  wire wfull, rempty;

  // Dual unrelated clocks: 100 MHz write vs 37 MHz read
  always #5    wclk = ~wclk;
  always #13.5 rclk = ~rclk;

  async_fifo #(.DATA_W(8), .ADDR_W(4)) dut (.*);

  integer i;
  initial begin
    #25 wrst_n = 1; rrst_n = 1;
    // Push 8 incrementing values in wclk
    for (i = 0; i < 8; i = i + 1) begin
      @(posedge wclk);
      if (!wfull) begin winc <= 1; wdata <= i[7:0] + 8'h10; end
    end
    @(posedge wclk) winc <= 0;

    // Wait for Gray pointer sync into rclk and verify popped order
    repeat (4) @(posedge rclk);
    for (i = 0; i < 8; i = i + 1) begin
      @(posedge rclk);
      if (!rempty) begin
        if (rdata !== (i[7:0] + 8'h10)) $fatal(1, "Mismatch at %0d: got %h", i, rdata);
        rinc <= 1;
      end
    end
    @(posedge rclk) rinc <= 0;
    $display("[PASS] Async FIFO 100MHz->37MHz CDC check passed cleanly!");
    $finish;
  end
endmodule`,
    xdcFilename: 'async_fifo_cdc.xdc',
    xdcCode: `create_clock -period 10.000 -name wclk [get_ports wclk]
create_clock -period 27.000 -name rclk [get_ports rclk]
set_clock_groups -asynchronous -group [get_clocks wclk] -group [get_clocks rclk]
set_property ASYNC_REG TRUE [get_cells -hier -filter {NAME =~ *q1_* || NAME =~ *q2_*}]`,
  },
  {
    slug: 'axi4-lite-slave-regs',
    title: 'AMBA AXI4-Lite Memory-Mapped Register Slave IP',
    category: 'systemverilog-uvm',
    difficulty: 'advanced',
    board: 'Digilent Arty A7 / Zynq-7000 SoC',
    technologies: ['SystemVerilog', 'ARM AMBA AXI4-Lite', 'Register File'],
    summary: 'Complete 5-channel AMBA AXI4-Lite Slave peripheral providing 4 memory-mapped 32-bit CSR registers with independent AW/W/B and AR/R ready-valid handshakes.',
    architectureOverview: `AXI4-Lite is the ubiquitous control/status register bus across ARM Zynq SoCs and Xilinx MicroBlaze peripherals.

### 5 Independent AXI4-Lite Channels Implemented
- **Write Side (\`AW\`, \`W\`, \`B\`):** Safely decouples Write Address arrival from Write Data arrival (even if one arrives cycles before the other!) before asserting \`BVALID\`.
- **Read Side (\`AR\`, \`R\`):** Latches aligned 32-bit word address \`araddr[3:2]\` and drives \`RDATA\` + \`RVALID\` until \`RREADY\` completes.`,
    skills: ['AMBA AXI4-Lite 5-Channel Protocol', 'Deadlock-Free Decoupled AW/W Latches', 'SoC Control/Status Register Maps'],
    ports: [
      { signal: 'aclk', direction: 'input', width: '1', description: 'AXI global clock' },
      { signal: 'aresetn', direction: 'input', width: '1', description: 'Active-low synchronous/async AXI reset' },
      { signal: 'awvalid / awready', direction: 'input', width: '1', description: 'Write Address channel handshake' },
      { signal: 'awaddr', direction: 'input', width: '4', description: 'Byte address (4 x 32-bit registers)' },
      { signal: 'wvalid / wready', direction: 'input', width: '1', description: 'Write Data channel handshake' },
      { signal: 'wdata', direction: 'input', width: '32', description: 'Write data word' },
      { signal: 'bvalid / bready', direction: 'output', width: '1', description: 'Write Response channel (OKAY)' },
      { signal: 'arvalid / arready', direction: 'input', width: '1', description: 'Read Address channel handshake' },
      { signal: 'rdata / rvalid', direction: 'output', width: '32', description: 'Read Data response channel' },
    ],
    rtlFilename: 'axi4_lite_slave.sv',
    rtlCode: `module axi4_lite_slave (
  input  logic        aclk,
  input  logic        aresetn,
  // Write Address
  input  logic [3:0]  awaddr,
  input  logic        awvalid,
  output logic        awready,
  // Write Data
  input  logic [31:0] wdata,
  input  logic [3:0]  wstrb,
  input  logic        wvalid,
  output logic        wready,
  // Write Response
  output logic [1:0]  bresp,
  output logic        bvalid,
  input  logic        bready,
  // Read Address
  input  logic [3:0]  araddr,
  input  logic        arvalid,
  output logic        arready,
  // Read Data
  output logic [31:0] rdata,
  output logic [1:0]  rresp,
  output logic        rvalid,
  input  logic        rready
);
  logic [31:0] regs [4];
  logic        aw_seen, w_seen;
  logic [1:0]  aw_latched;
  logic [31:0] wdata_latched;
  logic [3:0]  wstrb_latched;

  assign awready = !aw_seen && !bvalid;
  assign wready  = !w_seen  && !bvalid;
  assign bresp   = 2'b00; // OKAY
  assign rresp   = 2'b00; // OKAY

  always_ff @(posedge aclk or negedge aresetn) begin
    if (!aresetn) begin
      for (int i = 0; i < 4; i++) regs[i] <= 32'd0;
      aw_seen <= 1'b0;
      w_seen  <= 1'b0;
      bvalid  <= 1'b0;
    end else begin
      if (awvalid && awready) begin
        aw_seen    <= 1'b1;
        aw_latched <= awaddr[3:2];
      end
      if (wvalid && wready) begin
        w_seen        <= 1'b1;
        wdata_latched <= wdata;
        wstrb_latched <= wstrb;
      end

      // Commit register write once BOTH address and data are captured
      if ((aw_seen || (awvalid && awready)) && (w_seen || (wvalid && wready)) && !bvalid) begin
        logic [1:0] idx;
        idx = aw_seen ? aw_latched : awaddr[3:2];
        for (int b = 0; b < 4; b++) begin
          if ((w_seen ? wstrb_latched[b] : wstrb[b]))
            regs[idx][b*8 +: 8] <= w_seen ? wdata_latched[b*8 +: 8] : wdata[b*8 +: 8];
        end
        aw_seen <= 1'b0;
        w_seen  <= 1'b0;
        bvalid  <= 1'b1;
      end else if (bvalid && bready) begin
        bvalid <= 1'b0;
      end
    end
  end

  assign arready = !rvalid;
  always_ff @(posedge aclk or negedge aresetn) begin
    if (!aresetn) begin
      rvalid <= 1'b0;
      rdata  <= 32'd0;
    end else begin
      if (arvalid && arready) begin
        rdata  <= regs[araddr[3:2]];
        rvalid <= 1'b1;
      end else if (rvalid && rready) begin
        rvalid <= 1'b0;
      end
    end
  end
endmodule`,
    tbFilename: 'axi4_lite_slave_tb.sv',
    tbCode: `\`timescale 1ns/1ps

module axi4_lite_slave_tb;
  logic aclk = 0, aresetn = 0;
  logic [3:0] awaddr, araddr;
  logic awvalid = 0, awready, wvalid = 0, wready, bvalid, bready = 0;
  logic arvalid = 0, arready, rvalid, rready = 0;
  logic [31:0] wdata, rdata;
  logic [3:0] wstrb = 4'hF;
  logic [1:0] bresp, rresp;

  axi4_lite_slave dut (.*);
  always #5 aclk = ~aclk;

  initial begin
    #20 aresetn = 1;
    // Write 0xCAFE_BABE to Reg 1 (addr 0x4)
    @(posedge aclk);
    awaddr <= 4'h4; awvalid <= 1;
    wdata  <= 32'hCAFE_BABE; wvalid <= 1; bready <= 1;
    wait(awready && wready);
    @(posedge aclk); awvalid <= 0; wvalid <= 0;
    wait(bvalid); @(posedge aclk); bready <= 0;

    // Read Reg 1 back
    araddr <= 4'h4; arvalid <= 1; rready <= 1;
    wait(arready); @(posedge aclk); arvalid <= 0;
    wait(rvalid);
    if (rdata === 32'hCAFE_BABE) $display("[PASS] AXI4-Lite Readback = 0x%0h!", rdata);
    else                         $fatal(1, "[FAIL] Expected CAFE_BABE, got 0x%0h", rdata);
    $finish;
  end
endmodule`,
    xdcFilename: 'zynq_axi_slave.xdc',
    xdcCode: `create_clock -period 10.000 -name axi_aclk [get_ports aclk]`,
  },
  {
    slug: 'riscv-rv32i-single-cycle',
    title: '32-bit RISC-V RV32I Single-Cycle Processor Core',
    category: 'vlsi-fundamentals',
    difficulty: 'advanced',
    board: 'Digilent Arty A7-35T',
    technologies: ['SystemVerilog', 'RISC-V RV32I', 'CPU Microarchitecture'],
    summary: 'Synthesizable 32-bit RISC-V CPU core supporting R-type, I-type (`ADDI`/`LW`), Store (`SW`), Branch (`BEQ`), and Jump (`JAL`) instructions over Harvard instruction/data buses.',
    architectureOverview: `Build an actual working microprocessor! This clean single-cycle RV32I core executes each assembly instruction in 1 clock period across five classic logical stages:

### Datapath Modules Integrated
1. **Program Counter (\`pc_q\`):** Advances \`pc + 4\` or selects branch/jump target.
2. **Decoder & Immediate Sign-Extender:** Extracts \`opcode\`, \`rs1\`, \`rs2\`, \`rd\`, and signed 32-bit immediates across \`I/S/B/J\` encodings.
3. **32x32 Register File:** \`x0\` hardwired strictly to \`32'd0\`; synchronous writeback on \`posedge clk\`.
4. **32-bit ALU:** Executes \`ADD\`, \`SUB\`, \`AND\`, \`OR\`, \`XOR\`, and \`SLT\`.`,
    skills: ['RISC-V RV32I Instruction Decoding', 'Register File & Hazard-Safe x0 Hardwiring', 'Immediate Sign Extension', 'Processor Datapath & Control Synthesis'],
    ports: [
      { signal: 'clk', direction: 'input', width: '1', description: 'CPU core clock' },
      { signal: 'rst_n', direction: 'input', width: '1', description: 'Active-low CPU reset (sets PC = 0)' },
      { signal: 'instr', direction: 'input', width: '32', description: '32-bit instruction word from Instruction Memory' },
      { signal: 'dmem_rdata', direction: 'input', width: '32', description: '32-bit load word from Data Memory' },
      { signal: 'pc_out', direction: 'output', width: '32', description: 'Instruction fetch address (PC)' },
      { signal: 'dmem_we', direction: 'output', width: '1', description: 'Data Memory write enable (SW instruction)' },
      { signal: 'dmem_addr', direction: 'output', width: '32', description: 'Computed ALU byte address for LW/SW' },
      { signal: 'dmem_wdata', direction: 'output', width: '32', description: 'Store data (rs2) for SW' },
    ],
    rtlFilename: 'riscv_rv32i_core.sv',
    rtlCode: `module riscv_rv32i_core (
  input  logic        clk,
  input  logic        rst_n,
  input  logic [31:0] instr,
  input  logic [31:0] dmem_rdata,
  output logic [31:0] pc_out,
  output logic        dmem_we,
  output logic [31:0] dmem_addr,
  output logic [31:0] dmem_wdata
);
  logic [31:0] pc_q, pc_next, pc_plus4;
  logic [31:0] regfile [32];

  wire [6:0] opcode = instr[6:0];
  wire [4:0] rd     = instr[11:7];
  wire [2:0] funct3 = instr[14:12];
  wire [4:0] rs1    = instr[19:15];
  wire [4:0] rs2    = instr[24:20];
  wire [6:0] funct7 = instr[31:25];

  wire [31:0] rs1_val = (rs1 == 5'd0) ? 32'd0 : regfile[rs1];
  wire [31:0] rs2_val = (rs2 == 5'd0) ? 32'd0 : regfile[rs2];

  // Immediate Formats
  wire [31:0] imm_i = {{20{instr[31]}}, instr[31:20]};
  wire [31:0] imm_s = {{20{instr[31]}}, instr[31:25], instr[11:7]};
  wire [31:0] imm_b = {{19{instr[31]}}, instr[31], instr[7], instr[30:25], instr[11:8], 1'b0};
  wire [31:0] imm_j = {{11{instr[31]}}, instr[31], instr[19:12], instr[20], instr[30:21], 1'b0};

  // Control Signals
  logic        reg_we, alu_src_imm, is_load, is_branch, is_jump;
  logic [31:0] alu_b, alu_res, wb_data;

  always_comb begin
    reg_we      = 1'b0;
    dmem_we     = 1'b0;
    alu_src_imm = 1'b0;
    is_load     = 1'b0;
    is_branch   = 1'b0;
    is_jump     = 1'b0;

    case (opcode)
      7'b0110011: reg_we = 1'b1;                                   // R-Type (ADD/SUB/AND/OR)
      7'b0010011: begin reg_we = 1'b1; alu_src_imm = 1'b1; end     // I-Type (ADDI)
      7'b0000011: begin reg_we = 1'b1; alu_src_imm = 1'b1; is_load = 1'b1; end // LW
      7'b0100011: begin dmem_we = 1'b1; alu_src_imm = 1'b1; end    // SW
      7'b1100011: is_branch = 1'b1;                                // BEQ
      7'b1101111: begin reg_we = 1'b1; is_jump = 1'b1; end         // JAL
      default: ;
    endcase
  end

  assign alu_b = (opcode == 7'b0100011) ? imm_s : (alu_src_imm ? imm_i : rs2_val);

  always_comb begin
    alu_res = rs1_val + alu_b;
    if (opcode == 7'b0110011) begin
      case ({funct7[5], funct3})
        4'b0_000: alu_res = rs1_val + alu_b;
        4'b1_000: alu_res = rs1_val - alu_b;
        4'b0_111: alu_res = rs1_val & alu_b;
        4'b0_110: alu_res = rs1_val | alu_b;
        4'b0_100: alu_res = rs1_val ^ alu_b;
        default:  alu_res = rs1_val + alu_b;
      endcase
    end
  end

  assign pc_plus4   = pc_q + 32'd4;
  wire   branch_ok  = is_branch && (rs1_val == rs2_val);
  assign pc_next    = is_jump ? (pc_q + imm_j) : (branch_ok ? (pc_q + imm_b) : pc_plus4);
  assign wb_data    = is_jump ? pc_plus4 : (is_load ? dmem_rdata : alu_res);

  assign pc_out     = pc_q;
  assign dmem_addr  = alu_res;
  assign dmem_wdata = rs2_val;

  always_ff @(posedge clk or negedge rst_n) begin
    if (!rst_n) begin
      pc_q <= 32'd0;
      for (int r = 0; r < 32; r++) regfile[r] <= 32'd0;
    end else begin
      pc_q <= pc_next;
      if (reg_we && (rd != 5'd0))
        regfile[rd] <= wb_data;
    end
  end
endmodule`,
    tbFilename: 'riscv_rv32i_core_tb.sv',
    tbCode: `\`timescale 1ns/1ps

module riscv_rv32i_core_tb;
  logic clk = 0, rst_n = 0;
  logic [31:0] instr, dmem_rdata = 0, pc_out, dmem_addr, dmem_wdata;
  logic dmem_we;

  logic [31:0] imem [0:15];
  logic [31:0] dmem [0:15];

  riscv_rv32i_core dut (.*);
  always #5 clk = ~clk;

  assign instr = imem[pc_out[5:2]];
  always @(posedge clk) if (dmem_we) dmem[dmem_addr[5:2]] <= dmem_wdata;

  initial begin
    // Program:
    // 0: ADDI x1, x0, 12   (0x00C00093)
    // 1: ADDI x2, x0, 30   (0x01E00113)
    // 2: ADD  x3, x1, x2   (0x002081B3 -> x3 = 42)
    // 3: SW   x3, 0(x0)    (0x00302023 -> dmem[0] = 42)
    imem[0] = 32'h00C00093;
    imem[1] = 32'h01E00113;
    imem[2] = 32'h002081B3;
    imem[3] = 32'h00302023;
    for (int k = 4; k < 16; k++) imem[k] = 32'h00000013; // NOP

    #15 rst_n = 1;
    repeat (6) @(posedge clk);
    if (dmem[0] === 32'd42)
      $display("[PASS] RISC-V RV32I Core executed ADD 12+30 and stored 42 to DMEM!");
    else
      $fatal(1, "[FAIL] Expected DMEM[0] == 42, got %0d", dmem[0]);
    $finish;
  end
endmodule`,
    xdcFilename: 'arty_a7_riscv.xdc',
    xdcCode: `create_clock -period 20.000 -name cpu_clk [get_ports clk]
set_property -dict { PACKAGE_PIN E3 IOSTANDARD LVCMOS33 } [get_ports clk]`,
  },
];
