export interface SiteConfig {
  name: string;
  tagline: string;
  description: string;
  logo: string;
  logoFallback: string;
  instagram: string;
  instagramHandle: string;
  youtube: string;
  youtubeHandle: string;
  github: string;
  githubHandle: string;
  email: string;
  year: number;
}

export const siteConfig: SiteConfig = {
  name: "verilog.code",
  tagline: "Master VLSI. Write Bug-Free RTL. Crack Silicon Interviews.",
  description:
    "100% free, high-retention self-learning platform for VLSI, Verilog HDL, SystemVerilog, RTL Design, Digital Verification (SVA/UVM), Static Timing Analysis, and FPGA Engineering.",
  logo: "/images/logo.jpg",
  logoFallback: "/images/logo.png",
  instagram: "https://instagram.com/verilog.code",
  instagramHandle: "@verilog.code",
  youtube: "https://youtube.com/@verilog_code",
  youtubeHandle: "@verilog_code",
  github: "https://github.com/saikiranbaddi",
  githubHandle: "saikiranbaddi",
  email: "verilogcode.io@gmail.com",
  year: 2026,
};
