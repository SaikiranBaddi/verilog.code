import React from 'react';
import { useLocation } from 'react-router-dom';
import { FileText, Scale, ShieldCheck } from 'lucide-react';
import SEOHead from '../components/common/SEOHead';
import { siteConfig } from '../config/site';
import { buildBreadcrumbSchema } from '../utils/seo';

const SECTIONS = [
  { id: 'privacy', label: 'Privacy Policy', icon: ShieldCheck },
  { id: 'terms', label: 'Terms of Use', icon: FileText },
  { id: 'disclaimer', label: 'Educational Disclaimer', icon: Scale },
];

export const LegalPage: React.FC = () => {
  const { hash } = useLocation();
  const activeAnchor = hash ? hash.replace('#', '') : 'privacy';

  return (
    <>
      <SEOHead
        title="Privacy Policy, Terms of Use & Disclaimer"
        description="Privacy commitment, open educational usage terms, and technical disclaimer for verilog.code."
        structuredData={buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Legal & Privacy', path: '/legal' },
        ])}
      />

      <section className="py-10 bg-surface border-b border-edge">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-accent">
            Documentation &amp; Compliance
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-ink mt-1">
            Legal, Privacy &amp; Usage Guidelines
          </h1>
        </div>
      </section>

      <div className="py-12 bg-primary min-h-screen">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sticky Section Navigation */}
          <aside className="lg:col-span-3 lg:sticky lg:top-24">
            <nav className="p-4 rounded-2xl border border-edge bg-surface space-y-1.5" aria-label="Legal sections">
              {SECTIONS.map((sec) => {
                const Icon = sec.icon;
                const active = activeAnchor === sec.id;
                return (
                  <a
                    key={sec.id}
                    href={`#${sec.id}`}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors duration-150 ${
                      active
                        ? 'bg-accent-soft text-accent border border-accent-edge'
                        : 'text-ink-secondary hover:text-ink hover:bg-elevated border border-transparent'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{sec.label}</span>
                  </a>
                );
              })}
            </nav>
          </aside>

          {/* Anchored Content Sections */}
          <div className="lg:col-span-9 space-y-8">
            <section id="privacy" className="scroll-mt-24 p-6 sm:p-8 rounded-2xl border border-edge bg-surface space-y-3">
              <h2 className="text-2xl font-bold text-ink">1. Privacy Policy</h2>
              <p className="text-sm text-ink-secondary leading-relaxed">
                At <strong className="text-ink">{siteConfig.name}</strong>, zero login, registration, passwords, or personal identity collection is required to access any Verilog, VLSI, SystemVerilog, or FPGA curriculum material.
              </p>
              <p className="text-sm text-ink-secondary leading-relaxed">
                Your theme choice (<code className="inline-code-pill">verilog_theme</code>), lesson checkboxes, bookmarked study notes, solved RTL Bug Hunts, and MCQ accuracy history are persisted strictly locally in your browser&apos;s <code className="inline-code-pill">localStorage</code> and never transmitted to a backend database.
              </p>
            </section>

            <section id="terms" className="scroll-mt-24 p-6 sm:p-8 rounded-2xl border border-edge bg-surface space-y-3">
              <h2 className="text-2xl font-bold text-ink">2. Terms of Use</h2>
              <p className="text-sm text-ink-secondary leading-relaxed">
                All reference courses, printable cheat sheets, Verilog/SystemVerilog code modules, simulation testbenches, <code className="inline-code-pill">.xdc</code> pin examples, and interview guides published on <strong className="text-ink">{siteConfig.name}</strong> are freely available for personal self-study, academic coursework, and job preparation.
              </p>
              <p className="text-sm text-ink-secondary leading-relaxed">
                You may copy and adapt the Verilog/SystemVerilog RTL snippets for labs and FPGA boards. Mass scraping, automated mirroring, or republishing the site&apos;s structured curriculum commercially behind paywalls is prohibited.
              </p>
            </section>

            <section id="disclaimer" className="scroll-mt-24 p-6 sm:p-8 rounded-2xl border border-edge bg-surface space-y-3">
              <h2 className="text-2xl font-bold text-ink">3. Educational Disclaimer</h2>
              <p className="text-sm text-ink-secondary leading-relaxed">
                Hardware designs, timing analyses, and FPGA constraint templates provided on this platform are authored for academic learning and interview preparation. Always run vendor linting, full synthesis, Static Timing Analysis (STA), and board pinout verification before flashing hardware or committing silicon tapeouts.
              </p>
              <p className="text-sm text-ink-secondary leading-relaxed">
                Trademarks such as Verilog, SystemVerilog, RISC-V, ARM AMBA AXI, AMD Xilinx Vivado, Basys-3, Arty A7, Synopsys, and Cadence remain property of their respective owners.
              </p>
            </section>
          </div>
        </div>
      </div>
    </>
  );
};

export default LegalPage;
