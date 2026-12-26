import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Bug, Cpu, Instagram, ShieldCheck, Youtube } from 'lucide-react';
import SEOHead from '../components/common/SEOHead';
import { siteConfig } from '../config/site';
import { buildBreadcrumbSchema, buildOrganizationSchema } from '../utils/seo';

export const AboutPage: React.FC = () => {
  return (
    <>
      <SEOHead
        title="About verilog.code — Free VLSI & RTL Education"
        description="Learn about the @verilog.code mission: high-retention, 100% free semiconductor, Verilog HDL, SystemVerilog, and FPGA learning resources."
        keywords={['verilog.code mission', 'free VLSI learning', '@verilog.code Instagram', 'hardware engineering education']}
        structuredData={[
          buildBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'About', path: '/about' },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'AboutPage',
            name: 'About verilog.code',
            url: `${siteConfig.url}/about`,
            mainEntity: buildOrganizationSchema(),
          },
        ]}
      />

      <section className="py-14 bg-surface border-b border-edge">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
          <div className="flex flex-col items-center gap-3">
            <img
              src={siteConfig.logo}
              alt={`${siteConfig.name} emblem — Write RTL. Build Future.`}
              className="w-28 h-28 sm:w-32 sm:h-32 rounded-full object-cover border-2 border-accent-edge bg-black shadow-lg"
            />
            <span className="font-mono font-bold text-2xl tracking-tight text-ink">
              verilog<span className="text-accent">.code</span>
            </span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-ink tracking-tight">
            Built to Turn Syllabus Theory Into Production Silicon Intuition
          </h1>
          <p className="text-base sm:text-lg text-ink-secondary leading-relaxed max-w-2xl mx-auto">
            Started by the creator behind <span className="font-mono text-accent">{siteConfig.instagramHandle}</span>, verilog.code transforms bite-sized social semiconductor explanations into deep, permanent reference guides for ECE students and RTL freshers worldwide.
          </p>
        </div>
      </section>

      <div className="py-14 bg-primary min-h-screen">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Philosophy Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl border border-edge bg-surface space-y-3">
              <div className="w-10 h-10 rounded-xl bg-accent-soft border border-accent-edge text-accent flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-bold text-ink">100% Free Forever</h2>
              <p className="text-sm text-ink-secondary leading-relaxed">
                Zero accounts, zero paywalls, zero locked PDFs. Progress stays private inside your own browser storage.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-edge bg-surface space-y-3">
              <div className="w-10 h-10 rounded-xl bg-signal-soft border border-signal-edge text-signal flex items-center justify-center">
                <Bug className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-bold text-ink">Bug-First Learning</h2>
              <p className="text-sm text-ink-secondary leading-relaxed">
                Instead of sterile gate definitions, we expose X-optimism, blocking races, CDC glitches, and BRAM misses head-on.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-edge bg-surface space-y-3">
              <div className="w-10 h-10 rounded-xl bg-accent-soft border border-accent-edge text-accent flex items-center justify-center">
                <Cpu className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-bold text-ink">Interview Ready</h2>
              <p className="text-sm text-ink-secondary leading-relaxed">
                Every module cross-links directly to realistic Verilog/SV interview rounds, STA equations, and Vivado FPGA projects.
              </p>
            </div>
          </div>

          {/* Community & Action Box */}
          <div className="p-8 rounded-2xl border border-edge bg-surface flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <h2 className="text-2xl font-bold text-ink">Follow Daily Content &amp; Video Walkthroughs</h2>
              <p className="text-sm text-ink-secondary leading-relaxed">
                Catch daily 60-second RTL debugging reels on Instagram and in-depth synthesis tutorials on YouTube.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 shrink-0">
              <a
                href={siteConfig.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-xs bg-accent hover:bg-accent-hover text-accent-ink transition-colors duration-150 whitespace-nowrap"
              >
                <Instagram className="w-4 h-4" />
                <span>{siteConfig.instagramHandle}</span>
              </a>
              <a
                href={siteConfig.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-xs bg-elevated hover:bg-primary text-ink border border-edge transition-colors duration-150 whitespace-nowrap"
              >
                <Youtube className="w-4 h-4 text-signal" />
                <span>YouTube</span>
              </a>
              <Link
                to="/courses"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-xs bg-elevated hover:bg-primary text-ink border border-edge transition-colors duration-150 whitespace-nowrap"
              >
                <BookOpen className="w-4 h-4 text-accent" />
                <span>Start Courses</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AboutPage;
