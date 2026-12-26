import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Binary,
  BookOpen,
  Briefcase,
  Bug,
  CheckCircle2,
  Clock,
  Code2,
  Compass,
  Cpu,
  Boxes,
  Instagram,
  Sparkles,
  XCircle,
  Youtube,
  Zap,
} from 'lucide-react';
import SEOHead from '../components/common/SEOHead';
import CodeBlock from '../components/common/CodeBlock';
import { InlineMarkdown } from '../components/common/MarkdownRenderer';
import { siteConfig } from '../config/site';
import { buildOrganizationSchema, buildWebsiteSchema } from '../utils/seo';
import { CATEGORIES, ROADMAP_TRACKS, getCategoryLabel, getDifficultyLabel, type CategoryMeta } from '../data/taxonomy';
import { coursesData } from '../data/coursesData';
import { bugHuntsData } from '../data/bugHunts';
import { notesData } from '../data/notesData';
import { mcqsData } from '../data/mcqsData';
import { projectsData } from '../data/projectsData';

const CATEGORY_ICONS: Record<CategoryMeta['icon'], React.ComponentType<{ className?: string }>> = {
  Cpu,
  Code2,
  Boxes,
  Binary,
  Zap,
  Clock,
  Briefcase,
  Bug,
};

const HERO_BUG_CODE = `always_ff @(posedge clk) begin
  q1 = d;   // Blocking '=' updates q1 immediately!
  q2 = q1;  // BUG: q2 captures new d in the SAME clock cycle
end`;

const HERO_FIX_CODE = `always_ff @(posedge clk) begin
  q1 <= d;  // Non-blocking '<=' samples RHS concurrently
  q2 <= q1; // FIX: q2 receives OLD q1 -> true 2-FF shift register
end`;

export const HomePage: React.FC = () => {
  const [heroTab, setHeroTab] = useState<'bug' | 'fix'>('bug');

  // Featured RTL Bug Hunt interactive widget state
  const featuredBug = bugHuntsData.find((b) => b.featuredOnHome) || bugHuntsData[0];
  const [selectedLine, setSelectedLine] = useState<number | null>(null);
  const [revealedHomeBug, setRevealedHomeBug] = useState(false);

  const totalLessons = useMemo(
    () =>
      coursesData.reduce(
        (acc, c) => acc + c.modules.reduce((mAcc, m) => mAcc + m.lessons.length, 0),
        0
      ),
    []
  );

  const featuredProjects = useMemo(
    () => projectsData.filter((p) => p.featured).slice(0, 3),
    []
  );

  const handleHomeLineClick = (line: number) => {
    setSelectedLine(line);
    if (featuredBug.buggyLines.includes(line)) {
      setRevealedHomeBug(true);
    }
  };

  return (
    <>
      <SEOHead
        title="verilog.code — Free VLSI, Verilog, SystemVerilog & FPGA Learning"
        description={siteConfig.description}
        structuredData={[
          buildOrganizationSchema(),
          buildWebsiteSchema(),
          {
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            name: 'verilog.code Core Learning Tracks',
            itemListElement: CATEGORIES.map((cat, idx) => ({
              '@type': 'ListItem',
              position: idx + 1,
              name: cat.label,
              url: `${siteConfig.url}/courses?category=${cat.slug}`,
            })),
          },
        ]}
      />

      {/* 1. COMPACT HIGH-IMPACT HERO */}
      <section className="relative border-b border-edge bg-primary overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Copy & Single-line CTAs */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent-soft border border-accent-edge text-accent text-xs font-mono font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>100% Free · Zero Login · RTL &amp; Silicon First</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-[3.25rem] font-extrabold tracking-tight text-ink leading-[1.1]">
                Master VLSI. Write{' '}
                <span className="text-accent">Bug-Free RTL.</span>{' '}
                Crack Silicon Interviews.
              </h1>

              <p className="text-base sm:text-lg text-ink-secondary leading-relaxed max-w-xl">
                Built for ECE students and semiconductor freshers. Deep, structured lessons across Verilog HDL, SystemVerilog/UVM, CMOS physics, STA timing, and hands-on FPGA projects.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/courses"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-sm bg-accent hover:bg-accent-hover text-accent-ink transition-colors duration-150 whitespace-nowrap"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Start Learning Free</span>
                </Link>

                <Link
                  to="/bug-hunt"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-sm bg-surface hover:bg-elevated text-ink border border-edge-strong hover:border-signal transition-colors duration-150 whitespace-nowrap"
                >
                  <Bug className="w-4 h-4 text-signal" />
                  <span>Try RTL Bug Hunt</span>
                </Link>
              </div>
            </div>

            {/* Right Interactive Bug vs Fix Preview Card */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-edge bg-surface p-4 sm:p-5 shadow-xl">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-2 border-b border-edge">
                  <div className="flex items-center gap-2 text-xs font-mono text-ink-muted">
                    <span className="w-2 h-2 rounded-full bg-accent" />
                    <span>LIVE SYNTHESIS CHECKER</span>
                  </div>

                  <div className="inline-flex rounded-lg p-1 bg-elevated border border-edge">
                    <button
                      type="button"
                      onClick={() => setHeroTab('bug')}
                      aria-label="Show buggy Verilog code"
                      className={`px-3 py-1 rounded-md text-xs font-mono font-semibold transition-colors duration-150 whitespace-nowrap ${
                        heroTab === 'bug'
                          ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                          : 'text-ink-muted hover:text-ink border border-transparent'
                      }`}
                    >
                      Buggy RTL (=)
                    </button>
                    <button
                      type="button"
                      onClick={() => setHeroTab('fix')}
                      aria-label="Show synthesizable Verilog fix"
                      className={`px-3 py-1 rounded-md text-xs font-mono font-semibold transition-colors duration-150 whitespace-nowrap ${
                        heroTab === 'fix'
                          ? 'bg-accent-soft text-accent border border-accent-edge'
                          : 'text-ink-muted hover:text-ink border border-transparent'
                      }`}
                    >
                      Synthesizable Fix (&lt;=)
                    </button>
                  </div>
                </div>

                <CodeBlock
                  code={heroTab === 'bug' ? HERO_BUG_CODE : HERO_FIX_CODE}
                  language="systemverilog"
                  filename={heroTab === 'bug' ? 'pipeline_race.sv' : 'pipeline_clean.sv'}
                  highlightLines={heroTab === 'fix' ? [2, 3] : []}
                  buggyLines={heroTab === 'bug' ? [2, 3] : []}
                  className="my-2"
                />

                <div className="mt-3 px-3 py-2.5 rounded-xl bg-elevated border border-edge text-xs flex items-start gap-2.5">
                  {heroTab === 'bug' ? (
                    <>
                      <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      <span className="text-ink-secondary">
                        <strong className="text-ink">Synthesis Result:</strong> Collapses 2 flip-flops into 1! Stage-1 is eliminated because <code className="inline-code-pill">q2</code> reads <code className="inline-code-pill">q1</code> immediately on the same clock tick.
                      </span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                      <span className="text-ink-secondary">
                        <strong className="text-ink">Synthesis Result:</strong> Clean 2-stage shift pipeline. Non-blocking <code className="inline-code-pill">&lt;=</code> updates all flip-flops concurrently in the NBA queue.
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* 2. DYNAMIC LIVE STATS BAR (5 Symmetric Metric Cards) */}
          <div className="mt-12 pt-8 border-t border-edge grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            <div className="p-4 rounded-xl bg-surface border border-edge">
              <div className="text-2xl font-extrabold font-mono text-accent">{coursesData.length}</div>
              <div className="text-xs text-ink-muted mt-0.5">Structured Courses</div>
            </div>
            <div className="p-4 rounded-xl bg-surface border border-edge">
              <div className="text-2xl font-extrabold font-mono text-signal">{totalLessons}</div>
              <div className="text-xs text-ink-muted mt-0.5">Deep Lessons</div>
            </div>
            <div className="p-4 rounded-xl bg-surface border border-edge">
              <div className="text-2xl font-extrabold font-mono text-accent">{bugHuntsData.length}</div>
              <div className="text-xs text-ink-muted mt-0.5">RTL Bug Hunts</div>
            </div>
            <div className="p-4 rounded-xl bg-surface border border-edge">
              <div className="text-2xl font-extrabold font-mono text-signal">{mcqsData.length}</div>
              <div className="text-xs text-ink-muted mt-0.5">Practice MCQs</div>
            </div>
            <div className="p-4 rounded-xl bg-surface border border-edge col-span-2 sm:col-span-1">
              <div className="text-2xl font-extrabold font-mono text-accent">{projectsData.length} + {notesData.length}</div>
              <div className="text-xs text-ink-muted mt-0.5">Projects &amp; Study Notes</div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. 4 CAREER ROADMAPS */}
      <section className="py-16 bg-surface border-b border-edge">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-signal mb-2">
                <Compass className="w-4 h-4" />
                <span>Career Tracks</span>
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-ink">
                4 Structured Semiconductor Roadmaps
              </h2>
            </div>
            <Link
              to="/courses"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline whitespace-nowrap"
            >
              <span>Browse Full Catalog</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {ROADMAP_TRACKS.map((track) => (
              <div
                key={track.slug}
                className="flex flex-col justify-between p-6 rounded-2xl border border-edge bg-primary"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4 min-h-[28px]">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold bg-accent-soft text-accent border border-accent-edge">
                      {track.badge}
                    </span>
                    <span className="text-[11px] font-mono text-ink-muted">{track.duration}</span>
                  </div>

                  <h3 className="text-lg font-bold text-ink mb-1.5">{track.title}</h3>
                  <p className="text-xs font-mono text-signal mb-3">{track.targetRole}</p>
                  <p className="text-xs text-ink-secondary leading-relaxed mb-5">
                    {track.description}
                  </p>

                  <ol className="space-y-2.5 mb-6">
                    {track.steps.map((step, sIdx) => (
                      <li key={sIdx} className="flex items-start gap-2.5 text-xs">
                        <span className="w-5 h-5 rounded-md bg-elevated border border-edge text-accent font-mono text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                          {sIdx + 1}
                        </span>
                        <div className="min-w-0">
                          <div className="font-semibold text-ink">{step.title}</div>
                          <div className="text-[11px] text-ink-muted">{step.detail}</div>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>

                <Link
                  to={`/courses?track=${track.slug}`}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold bg-surface hover:bg-accent text-ink hover:text-accent-ink border border-edge hover:border-accent transition-colors duration-150 whitespace-nowrap"
                >
                  <span>Start {track.title}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. SYMMETRIC 8-CARD TOPIC EXPLORER (4x2) */}
      <section className="py-16 bg-primary border-b border-edge">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-accent">
              Canonical Topics
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-ink mt-1.5">
              Explore All 8 Hardware Engineering Domains
            </h2>
            <p className="text-sm text-ink-secondary mt-2">
              Jump directly into any domain to filter matching courses, cheatsheets, MCQs, and interview labs.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {CATEGORIES.map((cat) => {
              const IconComp = CATEGORY_ICONS[cat.icon];
              const isSignal = cat.accentToken === 'signal';

              return (
                <Link
                  key={cat.slug}
                  to={`/courses?category=${cat.slug}`}
                  className="group p-5 rounded-2xl border border-edge bg-surface hover:border-accent transition-colors duration-150 flex flex-col justify-between"
                >
                  <div>
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 border ${
                        isSignal
                          ? 'bg-signal-soft text-signal border-signal-edge'
                          : 'bg-accent-soft text-accent border-accent-edge'
                      }`}
                    >
                      <IconComp className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-bold text-ink group-hover:text-accent transition-colors duration-150 mb-1.5">
                      {cat.label}
                    </h3>
                    <p className="text-xs text-ink-secondary leading-relaxed mb-4">
                      {cat.description}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-edge flex items-center justify-between text-xs font-mono text-ink-muted">
                    <span>{cat.slug}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-accent" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. INTERACTIVE "CAN YOU SPOT THE RTL BUG?" HOMEPAGE WIDGET */}
      <section className="py-16 bg-surface border-b border-edge">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-edge-strong bg-primary p-6 sm:p-8 shadow-lg">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-mono font-bold bg-signal-soft text-signal border border-signal-edge mb-2">
                  <Bug className="w-3.5 h-3.5" />
                  <span>INTERACTIVE RTL BUG HUNT TEASER</span>
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-ink">
                  Can You Spot the RTL Bug? — <InlineMarkdown text={featuredBug.title} />
                </h2>
                <p className="text-sm text-ink-secondary mt-1">
                  <InlineMarkdown text={featuredBug.summary} /> Click the suspicious Verilog line below to test your intuition!
                </p>
              </div>
              <Link
                to="/bug-hunt"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-elevated hover:bg-accent text-ink hover:text-accent-ink border border-edge transition-colors duration-150 shrink-0 whitespace-nowrap"
              >
                <span>All {bugHuntsData.length} Bug Hunts</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <CodeBlock
              code={featuredBug.buggyCode}
              language="systemverilog"
              filename={featuredBug.filename}
              selectedLine={selectedLine}
              buggyLines={revealedHomeBug ? featuredBug.buggyLines : []}
              onLineClick={handleHomeLineClick}
              interactiveHint="Click a line to inspect"
            />

            {/* Immediate interactive line diagnosis */}
            <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="text-xs sm:text-sm">
                {selectedLine === null ? (
                  <span className="text-ink-muted font-mono">
                    &gt; Tip: Inspect how this mux behaves when <code className="inline-code-pill">sel</code> equals unknown <code className="inline-code-pill">1'bx</code>.
                  </span>
                ) : featuredBug.buggyLines.includes(selectedLine) ? (
                  <div className="flex items-start gap-2 text-accent font-medium">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      Bullseye on Line {selectedLine}! <InlineMarkdown text={featuredBug.causes[featuredBug.correctCauseIndex]} />
                    </span>
                  </div>
                ) : (
                  <div className="flex items-start gap-2 text-amber-400 font-medium">
                    <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      Line {selectedLine} looks clean — check inside the <code className="inline-code-pill">always_comb</code> conditional statement!
                    </span>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setRevealedHomeBug((prev) => !prev)}
                aria-label={revealedHomeBug ? 'Hide RTL bug explanation' : 'Reveal RTL bug fix and explanation'}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-accent hover:bg-accent-hover text-accent-ink transition-colors duration-150 shrink-0 whitespace-nowrap"
              >
                {revealedHomeBug ? 'Hide Explanation' : 'Reveal Hardware Explanation'}
              </button>
            </div>

            {revealedHomeBug && (
              <div className="mt-5 p-4 rounded-xl bg-surface border border-accent-edge space-y-3">
                <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed">
                  <strong className="text-ink">Why Synthesis/Sim Diverges: </strong>
                  <InlineMarkdown text={featuredBug.hardwareImpact} />
                </p>
                <CodeBlock
                  code={featuredBug.fixedCode}
                  language="systemverilog"
                  filename="fixed_packet_mux.sv"
                  highlightLines={[8]}
                  className="my-1"
                />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 6. 3 FEATURED HARDWARE PROJECTS */}
      <section className="py-16 bg-primary border-b border-edge">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-signal">
                Synthesizable Portfolios
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-ink mt-1">
                Featured RTL &amp; FPGA Projects
              </h2>
            </div>
            <Link
              to="/projects"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline whitespace-nowrap"
            >
              <span>View All {projectsData.length} Projects</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredProjects.map((project) => (
              <article
                key={project.slug}
                className="flex flex-col justify-between p-6 rounded-2xl border border-edge bg-surface"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-2.5 py-0.5 rounded-md text-[11px] font-mono font-semibold bg-signal-soft text-signal border border-signal-edge">
                      {getCategoryLabel(project.category)}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-elevated text-ink-secondary border border-edge">
                      {getDifficultyLabel(project.difficulty)}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-ink mb-2">{project.title}</h3>
                  <p className="text-xs font-mono text-ink-muted mb-3">Target: {project.board}</p>
                  <p className="text-sm text-ink-secondary leading-relaxed mb-5">
                    <InlineMarkdown text={project.summary} />
                  </p>
                </div>

                <Link
                  to={`/projects/${project.slug}`}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold bg-elevated hover:bg-accent text-ink hover:text-accent-ink border border-edge hover:border-accent transition-colors duration-150 whitespace-nowrap"
                >
                  <span>Inspect RTL, Testbench &amp; XDC</span>
                  <Code2 className="w-4 h-4" />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 7. COMMUNITY CALLOUT (@verilog.code Instagram & YouTube) */}
      <section className="py-16 bg-surface">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent-soft border border-accent-edge text-accent text-xs font-mono font-semibold">
            <span>Daily Semiconductor Drops</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-ink">
            Follow {siteConfig.instagramHandle} for Daily RTL Reels &amp; Timing Traps
          </h2>
          <p className="text-sm sm:text-base text-ink-secondary max-w-2xl mx-auto">
            Bite-sized visual breakdowns on Instagram and deep whiteboard walkthroughs on YouTube — paired directly with our full free reference modules here on verilog.code.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <a
              href={siteConfig.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm bg-accent hover:bg-accent-hover text-accent-ink transition-colors duration-150 whitespace-nowrap"
            >
              <Instagram className="w-4 h-4" />
              <span>Instagram {siteConfig.instagramHandle}</span>
            </a>
            <a
              href={siteConfig.youtube}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm bg-elevated hover:bg-primary text-ink border border-edge-strong transition-colors duration-150 whitespace-nowrap"
            >
              <Youtube className="w-4 h-4 text-signal" />
              <span>YouTube {siteConfig.youtubeHandle}</span>
            </a>
          </div>
        </div>
      </section>
    </>
  );
};

export default HomePage;
