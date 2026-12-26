import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Code2, Cpu, Filter, Search, X } from 'lucide-react';
import SEOHead from '../components/common/SEOHead';
import { InlineMarkdown } from '../components/common/MarkdownRenderer';
import { projectsData } from '../data/projectsData';
import { siteConfig } from '../config/site';
import { buildBreadcrumbSchema } from '../utils/seo';
import {
  CATEGORIES,
  DIFFICULTY_LEVELS,
  getCategoryLabel,
  getDifficultyLabel,
  type CategorySlug,
  type DifficultyLevel,
} from '../data/taxonomy';
import { useLearningProgress } from '../hooks/useLearningProgress';

export const ProjectsPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState<CategorySlug | 'all'>('all');
  const [selectedLevel, setSelectedLevel] = useState<DifficultyLevel | 'all'>('all');
  const [selectedBoard, setSelectedBoard] = useState<string>('all');

  const { completedProjects } = useLearningProgress();

  const projectCategories = useMemo(() => {
    const present = new Set(projectsData.map((p) => p.category));
    return CATEGORIES.filter((c) => present.has(c.slug));
  }, []);

  const boards = useMemo(
    () => Array.from(new Set(projectsData.map((p) => p.board))),
    []
  );

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projectsData.filter((proj) => {
      const catOk = selectedCat === 'all' || proj.category === selectedCat;
      const lvlOk = selectedLevel === 'all' || proj.difficulty === selectedLevel;
      const brdOk = selectedBoard === 'all' || proj.board === selectedBoard;
      const qOk =
        !q ||
        proj.title.toLowerCase().includes(q) ||
        proj.summary.toLowerCase().includes(q) ||
        proj.skills.some((s) => s.toLowerCase().includes(q));
      return catOk && lvlOk && brdOk && qOk;
    });
  }, [searchQuery, selectedCat, selectedLevel, selectedBoard]);

  return (
    <>
      <SEOHead
        title="RTL & FPGA Hardware Engineering Projects (Verilog + TB)"
        description="Complete Verilog & SystemVerilog portfolios with RTL modules, self-checking testbenches, port tables, and Vivado XDC constraints."
        keywords={['Verilog projects', 'FPGA Vivado projects', 'Async FIFO Verilog', 'AXI4 Lite Verilog', 'RISC-V RV32I Verilog', 'UART SPI Verilog']}
        structuredData={[
          buildBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Projects', path: '/projects' },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: 'RTL & FPGA Hardware Projects',
            url: `${siteConfig.url}/projects`,
            mainEntity: {
              '@type': 'ItemList',
              itemListElement: projectsData.map((p, idx) => ({
                '@type': 'ListItem',
                position: idx + 1,
                name: p.title,
                url: `${siteConfig.url}/projects/${p.slug}`,
              })),
            },
          },
        ]}
      />

      <section className="py-10 bg-surface border-b border-edge">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-signal mb-2">
              <Cpu className="w-4 h-4" />
              <span>Hardware Portfolios · RTL + TB + XDC</span>
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-ink">
              RTL &amp; FPGA Hardware Projects ({projectsData.length})
            </h1>
            <p className="text-sm sm:text-base text-ink-secondary mt-2">
              Every project includes block architecture, a full pin table, synthesizable RTL, a self-checking testbench, and downloadable FPGA XDC constraints.
            </p>
          </div>
          <div className="px-4 py-2 rounded-xl bg-primary border border-edge text-xs font-mono text-ink-muted shrink-0">
            Completed: <span className="text-accent font-bold">{completedProjects.length}</span> / {projectsData.length}
          </div>
        </div>
      </section>

      <div className="py-10 bg-primary min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Filter Bar */}
          <div className="p-5 sm:p-6 rounded-2xl border border-edge bg-surface space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search projects (ALU, UART, SPI, Async FIFO, RISC-V, AXI4-Lite)..."
                aria-label="Filter hardware projects"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-primary border border-edge focus:border-accent focus:outline-none text-sm text-ink placeholder:text-ink-muted"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear project search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-edge">
              <span className="inline-flex items-center gap-1 text-xs font-mono text-ink-muted mr-1">
                <Filter className="w-3.5 h-3.5" /> Category:
              </span>
              <button
                type="button"
                onClick={() => setSelectedCat('all')}
                aria-label="All project categories"
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors duration-150 ${
                  selectedCat === 'all'
                    ? 'bg-accent text-accent-ink'
                    : 'bg-elevated text-ink-secondary hover:text-ink border border-edge'
                }`}
              >
                All
              </button>
              {projectCategories.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => setSelectedCat(cat.slug)}
                  aria-label={`Filter projects by ${cat.label}`}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors duration-150 ${
                    selectedCat === cat.slug
                      ? 'bg-accent text-accent-ink'
                      : 'bg-elevated text-ink-secondary hover:text-ink border border-edge'
                  }`}
                >
                  {cat.shortLabel}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2 border-t border-edge">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-mono text-ink-muted">Level:</span>
                <button
                  type="button"
                  onClick={() => setSelectedLevel('all')}
                  aria-label="All project difficulties"
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-colors duration-150 ${
                    selectedLevel === 'all'
                      ? 'bg-signal-soft text-signal border border-signal-edge'
                      : 'bg-elevated text-ink-secondary border border-edge'
                  }`}
                >
                  All
                </button>
                {DIFFICULTY_LEVELS.map((lvl) => (
                  <button
                    key={lvl.slug}
                    type="button"
                    onClick={() => setSelectedLevel(lvl.slug)}
                    aria-label={`Filter projects by ${lvl.label}`}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-colors duration-150 ${
                      selectedLevel === lvl.slug
                        ? 'bg-signal-soft text-signal border border-signal-edge'
                        : 'bg-elevated text-ink-secondary border border-edge'
                    }`}
                  >
                    {lvl.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-mono text-ink-muted">Target Board:</span>
                <button
                  type="button"
                  onClick={() => setSelectedBoard('all')}
                  aria-label="All FPGA boards"
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-colors duration-150 ${
                    selectedBoard === 'all'
                      ? 'bg-accent-soft text-accent border border-accent-edge'
                      : 'bg-elevated text-ink-secondary border border-edge'
                  }`}
                >
                  All Boards
                </button>
                {boards.map((brd) => (
                  <button
                    key={brd}
                    type="button"
                    onClick={() => setSelectedBoard(brd)}
                    aria-label={`Filter by board ${brd}`}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-colors duration-150 ${
                      selectedBoard === brd
                        ? 'bg-accent-soft text-accent border border-accent-edge'
                        : 'bg-elevated text-ink-secondary border border-edge'
                    }`}
                  >
                    {brd}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Projects Grid */}
          {filteredProjects.length === 0 ? (
            <div className="p-12 rounded-2xl border border-edge bg-surface text-center space-y-3">
              <Code2 className="w-10 h-10 text-ink-muted mx-auto" />
              <h2 className="text-lg font-bold text-ink">No projects matched those filters</h2>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCat('all');
                  setSelectedLevel('all');
                  setSelectedBoard('all');
                }}
                aria-label="Reset project filters"
                className="px-4 py-2 rounded-xl text-xs font-bold bg-accent text-accent-ink"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProjects.map((project) => {
                const isDone = completedProjects.includes(project.slug);
                return (
                  <article
                    key={project.slug}
                    className="flex flex-col justify-between p-6 rounded-2xl border border-edge bg-surface"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="px-2.5 py-0.5 rounded-md text-[11px] font-mono font-semibold bg-signal-soft text-signal border border-signal-edge">
                          {getCategoryLabel(project.category)}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {isDone && <CheckCircle2 className="w-4 h-4 text-accent" />}
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-elevated text-ink-secondary border border-edge">
                            {getDifficultyLabel(project.difficulty)}
                          </span>
                        </div>
                      </div>

                      <h3 className="text-lg font-bold text-ink leading-snug mb-1.5">
                        <Link
                          to={`/projects/${project.slug}`}
                          className="hover:text-accent transition-colors duration-150"
                        >
                          {project.title}
                        </Link>
                      </h3>

                      <div className="text-xs font-mono text-ink-muted mb-3">
                        Board: {project.board}
                      </div>

                      <p className="text-sm text-ink-secondary leading-relaxed mb-4 line-clamp-3">
                        <InlineMarkdown text={project.summary} />
                      </p>

                      <div className="flex flex-wrap gap-1.5 mb-5">
                        {project.technologies.map((tech) => (
                          <span
                            key={tech}
                            className="px-2 py-0.5 rounded text-[10px] font-mono bg-primary border border-edge text-ink-muted"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>

                    <Link
                      to={`/projects/${project.slug}`}
                      className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold bg-elevated hover:bg-accent text-ink hover:text-accent-ink border border-edge hover:border-accent transition-colors duration-150 whitespace-nowrap"
                    >
                      <span>Open RTL, TB &amp; XDC</span>
                      <Code2 className="w-4 h-4" />
                    </Link>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default ProjectsPage;
