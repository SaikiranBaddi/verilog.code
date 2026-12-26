import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Bug,
  CheckCircle2,
  Eye,
  Filter,
  Lightbulb,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import SEOHead from '../components/common/SEOHead';
import CodeBlock from '../components/common/CodeBlock';
import MarkdownRenderer, { InlineMarkdown } from '../components/common/MarkdownRenderer';
import { bugHuntsData } from '../data/bugHunts';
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

export const BugHuntPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedCat, setSelectedCat] = useState<CategorySlug | 'all'>('all');
  const [selectedLevel, setSelectedLevel] = useState<DifficultyLevel | 'all'>('all');

  const { solvedBugs, markBugSolved } = useLearningProgress();

  const bugCategories = useMemo(() => {
    const present = new Set(bugHuntsData.map((b) => b.category));
    return CATEGORIES.filter((c) => present.has(c.slug));
  }, []);

  const filteredBugs = useMemo(() => {
    return bugHuntsData.filter((bug) => {
      const catOk = selectedCat === 'all' || bug.category === selectedCat;
      const lvlOk = selectedLevel === 'all' || bug.difficulty === selectedLevel;
      return catOk && lvlOk;
    });
  }, [selectedCat, selectedLevel]);

  const paramBugSlug = searchParams.get('bug');
  const activeBug = useMemo(() => {
    if (paramBugSlug) {
      const found = filteredBugs.find((b) => b.slug === paramBugSlug) || bugHuntsData.find((b) => b.slug === paramBugSlug);
      if (found) return found;
    }
    return filteredBugs[0] || bugHuntsData[0];
  }, [paramBugSlug, filteredBugs]);

  const [clickedLine, setClickedLine] = useState<number | null>(null);
  const [selectedCause, setSelectedCause] = useState<number | null>(null);
  const [showSolution, setShowSolution] = useState(false);

  useEffect(() => {
    setClickedLine(null);
    setSelectedCause(null);
    setShowSolution(false);
  }, [activeBug.id]);

  const selectBug = (slug: string) => {
    const next = new URLSearchParams(searchParams);
    next.set('bug', slug);
    setSearchParams(next);
  };

  const handleLineInspect = (line: number) => {
    setClickedLine(line);
    if (activeBug.buggyLines.includes(line)) {
      setShowSolution(true);
      markBugSolved(activeBug.id);
    }
  };

  const handleCauseSelect = (idx: number) => {
    setSelectedCause(idx);
    if (idx === activeBug.correctCauseIndex) {
      setShowSolution(true);
      markBugSolved(activeBug.id);
    }
  };

  return (
    <>
      <SEOHead
        title="The RTL Bug Hunt — Interactive Verilog & SV Debugging Lab"
        description="Interactive @verilog.code RTL debugging challenges: spot X-optimism, inferred latches, blocking race conditions, width mismatches, and CDC hazards."
        keywords={['Verilog debugging', 'X-optimism SystemVerilog', 'inferred latch Verilog', 'blocking vs non-blocking bug', 'CDC synchronizer bug']}
        structuredData={[
          buildBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'RTL Bug Hunt', path: '/bug-hunt' },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'LearningResource',
            name: 'The RTL Bug Hunt',
            description: 'Interactive Verilog and SystemVerilog debugging scenarios covering synthesis traps, race conditions, and CDC bugs.',
            url: `${siteConfig.url}/bug-hunt`,
            learningResourceType: 'Interactive Practice Lab',
            isAccessibleForFree: true,
          },
        ]}
      />

      <section className="py-10 bg-surface border-b border-edge">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-signal mb-2">
              <Bug className="w-4 h-4" />
              <span>Signature Interactive Lab · Inspired by @verilog.code Reels</span>
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-ink">
              The RTL Bug Hunt
            </h1>
            <p className="text-sm sm:text-base text-ink-secondary mt-2">
              Click the buggy Verilog line directly or diagnose the root cause to reveal the synthesizable side-by-side fix and silicon impact.
            </p>
          </div>

          <div className="px-4 py-2.5 rounded-xl bg-primary border border-edge text-xs font-mono">
            <span className="text-ink-muted">Solved Challenges: </span>
            <span className="text-accent font-bold">
              {solvedBugs.length} / {bugHuntsData.length}
            </span>
          </div>
        </div>
      </section>

      <div className="py-10 bg-primary min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Filters */}
          <div className="p-4 sm:p-5 rounded-2xl border border-edge bg-surface flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-mono text-ink-muted mr-1">
                <Filter className="w-3.5 h-3.5" /> Topic:
              </span>
              <button
                type="button"
                onClick={() => setSelectedCat('all')}
                aria-label="Show all bug hunt categories"
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors duration-150 ${
                  selectedCat === 'all'
                    ? 'bg-accent text-accent-ink'
                    : 'bg-elevated text-ink-secondary hover:text-ink border border-edge'
                }`}
              >
                All ({bugHuntsData.length})
              </button>
              {bugCategories.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => setSelectedCat(cat.slug)}
                  aria-label={`Filter bug hunts by ${cat.label}`}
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

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono text-ink-muted">Level:</span>
              <button
                type="button"
                onClick={() => setSelectedLevel('all')}
                aria-label="All difficulty levels"
                className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-colors duration-150 ${
                  selectedLevel === 'all'
                    ? 'bg-signal-soft text-signal border border-signal-edge'
                    : 'bg-elevated text-ink-secondary hover:text-ink border border-edge'
                }`}
              >
                All
              </button>
              {DIFFICULTY_LEVELS.map((lvl) => (
                <button
                  key={lvl.slug}
                  type="button"
                  onClick={() => setSelectedLevel(lvl.slug)}
                  aria-label={`Filter by ${lvl.label}`}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-colors duration-150 ${
                    selectedLevel === lvl.slug
                      ? 'bg-signal-soft text-signal border border-signal-edge'
                      : 'bg-elevated text-ink-secondary hover:text-ink border border-edge'
                  }`}
                >
                  {lvl.label}
                </button>
              ))}
            </div>
          </div>

          {/* Master-Detail Bug Lab Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Challenge Selector Sidebar */}
            <aside className="lg:col-span-4 space-y-2.5 max-h-[75vh] overflow-y-auto pr-1">
              {filteredBugs.map((bug, idx) => {
                const isActive = bug.id === activeBug.id;
                const isSolved = solvedBugs.includes(bug.id);

                return (
                  <button
                    key={bug.id}
                    type="button"
                    onClick={() => selectBug(bug.slug)}
                    aria-label={`Select challenge ${bug.title.replace(/`/g, '')}`}
                    className={`w-full text-left p-4 rounded-xl border transition-colors duration-150 ${
                      isActive
                        ? 'bg-surface border-accent ring-1 ring-accent'
                        : 'bg-surface hover:bg-elevated border-edge'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-[11px] font-mono text-signal font-semibold">
                        #{String(idx + 1).padStart(2, '0')} · {bug.reelTag}
                      </span>
                      {isSolved && (
                        <CheckCircle2 className="w-4 h-4 text-accent shrink-0" />
                      )}
                    </div>
                    <div className="text-sm font-bold text-ink leading-snug mb-1">
                      <InlineMarkdown text={bug.title} />
                    </div>
                    <div className="flex items-center gap-2 text-[11px] font-mono text-ink-muted">
                      <span>{getCategoryLabel(bug.category)}</span>
                      <span>·</span>
                      <span>{getDifficultyLabel(bug.difficulty)}</span>
                    </div>
                  </button>
                );
              })}
            </aside>

            {/* Active Challenge Arena */}
            <div className="lg:col-span-8 space-y-6">
              <div className="p-6 sm:p-8 rounded-2xl border border-edge bg-surface space-y-6">
                {/* Header */}
                <div className="space-y-2 pb-4 border-b border-edge">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold bg-signal-soft text-signal border border-signal-edge">
                      {activeBug.reelTag}
                    </span>
                    <span className="px-2.5 py-1 rounded-md text-[11px] font-mono bg-elevated text-ink-secondary border border-edge">
                      {getDifficultyLabel(activeBug.difficulty)}
                    </span>
                  </div>
                  <h2 className="text-2xl font-extrabold text-ink">
                    <InlineMarkdown text={activeBug.title} />
                  </h2>
                  <p className="text-sm text-ink-secondary">
                    <InlineMarkdown text={activeBug.summary} />
                  </p>
                </div>

                {/* Step 1: Interactive Buggy Snippet */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-ink">
                      Step 1: Click the buggy line in <code className="inline-code-pill">{activeBug.filename}</code>
                    </span>
                    {clickedLine !== null && (
                      <span
                        className={`text-xs font-mono font-semibold ${
                          activeBug.buggyLines.includes(clickedLine)
                            ? 'text-accent'
                            : 'text-rose-400'
                        }`}
                      >
                        {activeBug.buggyLines.includes(clickedLine)
                          ? `✓ Correct line clicked (Line ${clickedLine})`
                          : `Line ${clickedLine} is clean — check another line`}
                      </span>
                    )}
                  </div>

                  <CodeBlock
                    code={activeBug.buggyCode}
                    language="systemverilog"
                    filename={activeBug.filename}
                    selectedLine={clickedLine}
                    buggyLines={showSolution ? activeBug.buggyLines : []}
                    onLineClick={handleLineInspect}
                    interactiveHint="Click any line number/code"
                  />
                </div>

                {/* Step 2: Diagnose Root Cause */}
                <div className="space-y-3">
                  <div className="text-xs font-mono font-bold uppercase tracking-wider text-ink">
                    Step 2: Select the Exact Root Cause
                  </div>
                  <div className="space-y-2.5">
                    {activeBug.causes.map((cause, cIdx) => {
                      const isPicked = selectedCause === cIdx;
                      const isRight = cIdx === activeBug.correctCauseIndex;

                      let style =
                        'border-edge bg-primary hover:bg-elevated text-ink-secondary';
                      if (showSolution && isRight) {
                        style = 'border-accent bg-accent-soft text-ink font-medium';
                      } else if (isPicked && !isRight) {
                        style = 'border-rose-500/60 bg-rose-500/10 text-ink';
                      } else if (isPicked && isRight) {
                        style = 'border-accent bg-accent-soft text-ink font-medium';
                      }

                      return (
                        <button
                          key={cIdx}
                          type="button"
                          onClick={() => handleCauseSelect(cIdx)}
                          aria-label={`Select root cause option ${String.fromCharCode(65 + cIdx)}`}
                          className={`w-full text-left flex items-start justify-between gap-3 p-3.5 rounded-xl border text-xs sm:text-sm transition-colors duration-150 ${style}`}
                        >
                          <div className="flex items-start gap-3">
                            <span className="w-6 h-6 rounded-md bg-elevated border border-edge font-mono text-xs font-bold text-ink flex items-center justify-center shrink-0">
                              {String.fromCharCode(65 + cIdx)}
                            </span>
                            <span className="leading-relaxed">
                              <InlineMarkdown text={cause} />
                            </span>
                          </div>
                          {showSolution && isRight && (
                            <CheckCircle2 className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                          )}
                          {isPicked && !isRight && (
                            <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Action Row */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      const next = !showSolution;
                      setShowSolution(next);
                      if (next) markBugSolved(activeBug.id);
                    }}
                    aria-label={showSolution ? 'Hide solution' : 'Reveal fix and explanation'}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-accent hover:bg-accent-hover text-accent-ink transition-colors duration-150 whitespace-nowrap"
                  >
                    <Eye className="w-4 h-4" />
                    <span>{showSolution ? 'Hide Fix & Analysis' : 'Reveal Synthesizable Fix'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setClickedLine(null);
                      setSelectedCause(null);
                      setShowSolution(false);
                    }}
                    aria-label="Reset current bug hunt challenge"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-elevated hover:bg-primary text-ink-secondary border border-edge transition-colors duration-150"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                </div>

                {/* Revealed Side-by-Side Diff + Impact + Takeaway */}
                {showSolution && (
                  <div className="pt-6 border-t border-edge space-y-6">
                    <div>
                      <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-accent mb-3">
                        Side-by-Side Diff: Buggy vs Synthesizable Fix
                      </h3>
                      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                        <div>
                          <div className="text-[11px] font-mono text-rose-400 font-semibold mb-1">
                            ✗ Original Buggy Code (Lines {activeBug.buggyLines.join(', ')})
                          </div>
                          <CodeBlock
                            code={activeBug.buggyCode}
                            language="systemverilog"
                            filename={`buggy_${activeBug.filename}`}
                            buggyLines={activeBug.buggyLines}
                            className="my-1"
                          />
                        </div>
                        <div>
                          <div className="text-[11px] font-mono text-accent font-semibold mb-1">
                            ✓ Production Synthesizable Fix
                          </div>
                          <CodeBlock
                            code={activeBug.fixedCode}
                            language="systemverilog"
                            filename={`fixed_${activeBug.filename}`}
                            className="my-1"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-primary border border-edge">
                      <h4 className="text-sm font-bold text-ink mb-2">
                        Waveform &amp; Hardware Impact
                      </h4>
                      <MarkdownRenderer content={activeBug.hardwareImpact} />
                    </div>

                    <div className="p-4 rounded-xl bg-accent-soft border border-accent-edge flex items-start gap-3">
                      <Lightbulb className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs font-mono font-bold uppercase tracking-wider text-accent mb-1">
                          Interview Takeaway
                        </div>
                        <p className="text-sm text-ink leading-relaxed">
                          <InlineMarkdown text={activeBug.interviewTakeaway} />
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default BugHuntPage;
