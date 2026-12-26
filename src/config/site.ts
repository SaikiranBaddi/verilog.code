export interface SiteConfig {
  name: string;
  url: string;
  tagline: string;
  description: string;
  keywords: string[];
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
  url: "https://verilogcode.saikiranrbaddi.workers.dev",
  tagline: "Master VLSI. Write Bug-Free RTL. Crack Silicon Interviews.",
  description:
    "100% free self-learning platform for VLSI, Verilog HDL, SystemVerilog, RTL Design, Digital Verification (SVA/UVM), Static Timing Analysis, and FPGA Engineering.",
  keywords: [
    "Verilog tutorial",
    "VLSI courses free",
    "SystemVerilog UVM",
    "RTL design interview questions",
    "Static Timing Analysis setup hold",
    "FPGA Verilog projects",
    "Digital electronics MCQs",
    "Clock domain crossing async FIFO",
    "verilog.code",
  ],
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
