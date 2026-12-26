export type CategorySlug =
  | 'vlsi-fundamentals'
  | 'verilog-rtl'
  | 'systemverilog-uvm'
  | 'digital-electronics'
  | 'fpga-architecture'
  | 'sta-timing'
  | 'interview-prep'
  | 'rtl-bug-hunt';

export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';

export type TrackSlug =
  | 'beginner-vlsi'
  | 'rtl-design'
  | 'verification-sv-uvm'
  | 'fpga-engineering';

export interface CategoryMeta {
  slug: CategorySlug;
  label: string;
  shortLabel: string;
  description: string;
  icon: 'Cpu' | 'Code2' | 'Boxes' | 'Binary' | 'Zap' | 'Clock' | 'Briefcase' | 'Bug';
  accentToken: 'accent' | 'signal';
}

export interface RoadmapTrack {
  slug: TrackSlug;
  title: string;
  badge: string;
  targetRole: string;
  duration: string;
  description: string;
  steps: {
    title: string;
    detail: string;
    categorySlug: CategorySlug;
  }[];
}

export const CATEGORIES: CategoryMeta[] = [
  {
    slug: 'vlsi-fundamentals',
    label: 'VLSI Fundamentals',
    shortLabel: 'VLSI',
    description: 'MOSFET device physics, CMOS inverter VTC, dynamic/static power, FinFET scaling, and RTL-to-GDSII ASIC flow.',
    icon: 'Cpu',
    accentToken: 'accent',
  },
  {
    slug: 'verilog-rtl',
    label: 'Verilog & RTL Design',
    shortLabel: 'Verilog & RTL',
    description: 'Synthesizable Verilog HDL, blocking vs non-blocking scheduling, Moore/Mealy FSMs, FIFOs, and AMBA protocols.',
    icon: 'Code2',
    accentToken: 'signal',
  },
  {
    slug: 'systemverilog-uvm',
    label: 'SystemVerilog & Verification',
    shortLabel: 'SV & UVM',
    description: 'logic, always_ff/always_comb, interfaces, SVA assertions, functional coverage, constrained random, and UVM.',
    icon: 'Boxes',
    accentToken: 'accent',
  },
  {
    slug: 'digital-electronics',
    label: 'Digital Electronics',
    shortLabel: 'Digital Logic',
    description: '2s complement arithmetic, K-maps, combinational blocks, latches vs flip-flops, counters, and shift registers.',
    icon: 'Binary',
    accentToken: 'signal',
  },
  {
    slug: 'fpga-architecture',
    label: 'FPGA & Synthesis',
    shortLabel: 'FPGA',
    description: '6-input LUTs, CLB slices, Block RAM, DSP48 slices, Vivado synthesis, XDC constraints, and bitstream generation.',
    icon: 'Zap',
    accentToken: 'accent',
  },
  {
    slug: 'sta-timing',
    label: 'Static Timing Analysis & CDC',
    shortLabel: 'STA & CDC',
    description: 'Setup/hold slack equations, clock skew & jitter, metastability MTBF, 2-FF synchronizers, and Gray-code async FIFOs.',
    icon: 'Clock',
    accentToken: 'signal',
  },
  {
    slug: 'interview-prep',
    label: 'Semiconductor Interviews',
    shortLabel: 'Interviews',
    description: 'Whiteboard RTL coding, timing violation debug, FIFO depth sizing, and real ASIC/DV hiring round patterns.',
    icon: 'Briefcase',
    accentToken: 'accent',
  },
  {
    slug: 'rtl-bug-hunt',
    label: 'RTL Bug Hunt',
    shortLabel: 'Bug Hunt',
    description: 'Spot X-optimism, inferred latches, blocking race conditions, width mismatches, and broken CDC synchronizers.',
    icon: 'Bug',
    accentToken: 'signal',
  },
];

export const DIFFICULTY_LEVELS: { slug: DifficultyLevel; label: string }[] = [
  { slug: 'beginner', label: 'Beginner' },
  { slug: 'intermediate', label: 'Intermediate' },
  { slug: 'advanced', label: 'Advanced' },
];

export const ROADMAP_TRACKS: RoadmapTrack[] = [
  {
    slug: 'beginner-vlsi',
    title: 'Beginner VLSI',
    badge: 'Track 01 · Foundation',
    targetRole: 'ECE Student / VLSI Trainee',
    duration: '6 Weeks',
    description: 'Start from digital gates and MOSFET switches, then build confidence with CMOS inverters and core Verilog syntax.',
    steps: [
      { title: 'Digital Logic & Number Systems', detail: '2s complement, K-maps, muxes, adders, D-FFs', categorySlug: 'digital-electronics' },
      { title: 'CMOS & Semiconductor Physics', detail: 'MOSFET regions, CMOS VTC, dynamic power', categorySlug: 'vlsi-fundamentals' },
      { title: 'Verilog HDL Basics', detail: 'Modules, wire vs reg, continuous assign, always', categorySlug: 'verilog-rtl' },
      { title: 'Basic STA & Setup/Hold', detail: 'Launch/capture flops, critical path basics', categorySlug: 'sta-timing' },
    ],
  },
  {
    slug: 'rtl-design',
    title: 'RTL Design & Architecture',
    badge: 'Track 02 · Front-End Core',
    targetRole: 'RTL Design Engineer',
    duration: '8 Weeks',
    description: 'Master synthesizable Verilog patterns, zero-latch FSMs, ready/valid pipelines, CDC synchronizers, and RISC-V datapaths.',
    steps: [
      { title: 'NBA vs Blocking Semantics', detail: 'Event queue scheduling & race avoidance', categorySlug: 'verilog-rtl' },
      { title: 'Moore & Mealy State Machines', detail: '3-process FSMs, Gray/One-Hot state encoding', categorySlug: 'verilog-rtl' },
      { title: 'CDC & Async Dual-Clock FIFO', detail: '2-FF syncs, Gray pointers, MTBF', categorySlug: 'sta-timing' },
      { title: 'RTL Bug Hunt Drills', detail: 'X-optimism, width traps, latch debugging', categorySlug: 'rtl-bug-hunt' },
    ],
  },
  {
    slug: 'verification-sv-uvm',
    title: 'Digital Verification (SV/UVM)',
    badge: 'Track 03 · DV Engineering',
    targetRole: 'Design Verification Engineer',
    duration: '8 Weeks',
    description: 'Transition from Verilog testbenches to SystemVerilog OOP, SVA concurrent assertions, covergroups, and UVM testbenches.',
    steps: [
      { title: 'Self-Checking Verilog TBs', detail: 'Monitors, golden reference models, VCD debug', categorySlug: 'verilog-rtl' },
      { title: 'SV Design & Interfaces', detail: 'logic, always_ff, modports, clocking blocks', categorySlug: 'systemverilog-uvm' },
      { title: 'SVA Assertions & Coverage', detail: 'Overlapping implications, coverpoints, cross', categorySlug: 'systemverilog-uvm' },
      { title: 'DV Interview Scenarios', detail: 'Constrained random, UVM phasing, bug debug', categorySlug: 'interview-prep' },
    ],
  },
  {
    slug: 'fpga-engineering',
    title: 'FPGA Engineering',
    badge: 'Track 04 · Hardware Prototyping',
    targetRole: 'FPGA Hardware Engineer',
    duration: '7 Weeks',
    description: 'Design hardware that fits LUT6 slices, infers BRAM and DSP48s cleanly, passes Vivado XDC timing, and runs on silicon.',
    steps: [
      { title: 'FPGA Fabric & LUT6 Slices', detail: 'CLBs, carry chains, BRAM, DSP48E1 blocks', categorySlug: 'fpga-architecture' },
      { title: 'Reset & Clock Resources', detail: 'Sync vs async reset, BUFG, MMCM wizards', categorySlug: 'fpga-architecture' },
      { title: 'XDC Timing Constraints', detail: 'create_clock, input/output delay, false_path', categorySlug: 'sta-timing' },
      { title: 'Peripheral Controllers', detail: 'UART TX/RX, SPI Master, PWM & AXI4-Lite', categorySlug: 'verilog-rtl' },
    ],
  },
];

export const CATEGORY_MAP: Record<CategorySlug, CategoryMeta> = CATEGORIES.reduce(
  (acc, item) => {
    acc[item.slug] = item;
    return acc;
  },
  {} as Record<CategorySlug, CategoryMeta>
);

export const TRACK_MAP: Record<TrackSlug, RoadmapTrack> = ROADMAP_TRACKS.reduce(
  (acc, item) => {
    acc[item.slug] = item;
    return acc;
  },
  {} as Record<TrackSlug, RoadmapTrack>
);

export function isValidCategorySlug(val: string | null): val is CategorySlug {
  return !!val && val in CATEGORY_MAP;
}

export function isValidTrackSlug(val: string | null): val is TrackSlug {
  return !!val && val in TRACK_MAP;
}

export function isValidDifficultyLevel(val: string | null): val is DifficultyLevel {
  return val === 'beginner' || val === 'intermediate' || val === 'advanced';
}

export function getCategoryLabel(slug: CategorySlug): string {
  return CATEGORY_MAP[slug]?.label ?? slug;
}

export function getDifficultyLabel(level: DifficultyLevel): string {
  return level.charAt(0).toUpperCase() + level.slice(1);
}
