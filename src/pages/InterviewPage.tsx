import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  HelpCircle,
  Search,
  X,
} from 'lucide-react';
import SEOHead from '../components/common/SEOHead';
import CodeBlock from '../components/common/CodeBlock';
import MarkdownRenderer, { InlineMarkdown } from '../components/common/MarkdownRenderer';
import { interviewData, type RoleFocus } from '../data/interviewData';
import { siteConfig } from '../config/site';
import { buildBreadcrumbSchema, stripMarkdownForSchema } from '../utils/seo';
import {
  CATEGORIES,
  DIFFICULTY_LEVELS,
  getCategoryLabel,
  getDifficultyLabel,
  isValidCategorySlug,
  type CategorySlug,
  type DifficultyLevel,
} from '../data/taxonomy';
import { useLearningProgress } from '../hooks/useLearningProgress';

const ROLE_OPTIONS: RoleFocus[] = ['RTL Design', 'Verification', 'STA / Physical Design'];

export const InterviewPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { masteredInterviews, toggleInterviewMastered } = useLearningProgress();

  const [searchQuery, setSearchQuery] = useState('');
  const [selfTestMode, setSelfTestMode] = useState(false);
  const [revealedIds, setRevealedIds] = useState<string[]>([]);
  const [expandedIds, setExpandedIds] = useState<string[]>([interviewData[0].id]);

  const rawCat = searchParams.get('category');
  const selectedCategory: CategorySlug | 'all' = isValidCategorySlug(rawCat) ? rawCat : 'all';
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyLevel | 'all'>('all');
  const [selectedRole, setSelectedRole] = useState<RoleFocus | 'all'>('all');

  const interviewCategories = useMemo(() => {
    const present = new Set(interviewData.map((q) => q.category));
    return CATEGORIES.filter((c) => present.has(c.slug));
  }, []);

  const filteredQuestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return interviewData.filter((item) => {
      const catOk = selectedCategory === 'all' || item.category === selectedCategory;
      const lvlOk = selectedDifficulty === 'all' || item.difficulty === selectedDifficulty;
      const roleOk = selectedRole === 'all' || item.roleFocus === selectedRole;
      const qOk =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.shortAnswer.toLowerCase().includes(q) ||
        item.detailedExplanation.toLowerCase().includes(q);
      return catOk && lvlOk && roleOk && qOk;
    });
  }, [searchQuery, selectedCategory, selectedDifficulty, selectedRole]);

  // Honor ?q=<interviewId> deep-link
  const focusId = searchParams.get('q');
  useEffect(() => {
    if (focusId) {
      setExpandedIds((prev) => (prev.includes(focusId) ? prev : [...prev, focusId]));
      setRevealedIds((prev) => (prev.includes(focusId) ? prev : [...prev, focusId]));
      const el = document.getElementById(`iq-${focusId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [focusId]);

  const updateCategory = (cat: CategorySlug | 'all') => {
    const next = new URLSearchParams(searchParams);
    next.delete('q');
    if (cat === 'all') next.delete('category');
    else next.set('category', cat);
    setSearchParams(next);
  };

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <>
      <SEOHead
        title={`Semiconductor Interview Prep (${interviewData.length} Deep Q&As)`}
        description="Crack hardware & DV interviews with deep explanations on Setup/Hold timing, CDC synchronizers, Async FIFOs, SVA, UVM, wire vs reg, and RISC-V pipelines."
        keywords={['VLSI interview questions', 'Verilog RTL interview Q&A', 'Design Verification SystemVerilog UVM interview', 'Setup Hold STA interview questions', 'CDC FIFO interview']}
        structuredData={[
          buildBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Interview Prep', path: '/interview' },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            name: 'VLSI, RTL Design & Verification Interview Questions',
            url: `${siteConfig.url}/interview`,
            mainEntity: interviewData.slice(0, 12).map((item) => ({
              '@type': 'Question',
              name: stripMarkdownForSchema(item.question),
              acceptedAnswer: {
                '@type': 'Answer',
                text: `${stripMarkdownForSchema(item.shortAnswer)} ${stripMarkdownForSchema(item.detailedExplanation)}`.slice(0, 500),
              },
            })),
          },
        ]}
      />

      <section className="py-10 bg-surface border-b border-edge">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-accent mb-2">
              <Briefcase className="w-4 h-4" />
              <span>Semiconductor Hiring Prep</span>
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-ink">
              VLSI &amp; RTL Interview Question Bank
            </h1>
            <p className="text-sm sm:text-base text-ink-secondary mt-2">
              Switch between Browse Mode and Self-Test Mode to quiz yourself before opening full equations and Verilog answers.
            </p>
          </div>

          <div className="px-4 py-2 rounded-xl bg-primary border border-edge text-xs font-mono text-ink-muted shrink-0">
            Mastered: <span className="text-accent font-bold">{masteredInterviews.length}</span> / {interviewData.length}
          </div>
        </div>
      </section>

      <div className="py-10 bg-primary min-h-screen">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Controls Card */}
          <div className="p-5 sm:p-6 rounded-2xl border border-edge bg-surface space-y-4">
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search interview topics (Setup, Hold, CDC, FIFO, SVA, Latch, AXI)..."
                  aria-label="Search interview questions"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-primary border border-edge focus:border-accent focus:outline-none text-sm text-ink placeholder:text-ink-muted"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear interview search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelfTestMode((p) => !p)}
                aria-label={selfTestMode ? 'Switch to Browse Mode with answers shown' : 'Switch to Self-Test Mode with answers collapsed'}
                className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition-colors duration-150 whitespace-nowrap ${
                  selfTestMode
                    ? 'bg-accent text-accent-ink border-accent'
                    : 'bg-elevated text-ink-secondary hover:text-ink border-edge'
                }`}
              >
                {selfTestMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4 text-signal" />}
                <span>{selfTestMode ? 'Self-Test Mode (Collapsed)' : 'Browse Mode (Expanded)'}</span>
              </button>
            </div>

            {/* Category Pills */}
            <div className="flex flex-wrap gap-2 pt-2 border-t border-edge">
              <button
                type="button"
                onClick={() => updateCategory('all')}
                aria-label="Show all interview categories"
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors duration-150 ${
                  selectedCategory === 'all'
                    ? 'bg-accent text-accent-ink'
                    : 'bg-elevated text-ink-secondary border border-edge'
                }`}
              >
                All ({interviewData.length})
              </button>
              {interviewCategories.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => updateCategory(cat.slug)}
                  aria-label={`Filter interviews by ${cat.label}`}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors duration-150 ${
                    selectedCategory === cat.slug
                      ? 'bg-accent text-accent-ink'
                      : 'bg-elevated text-ink-secondary border border-edge'
                  }`}
                >
                  {cat.shortLabel}
                </button>
              ))}
            </div>

            {/* Level + Role Focus */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-edge">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-mono text-ink-muted">Level:</span>
                <button
                  type="button"
                  onClick={() => setSelectedDifficulty('all')}
                  aria-label="All interview difficulty levels"
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono ${
                    selectedDifficulty === 'all'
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
                    onClick={() => setSelectedDifficulty(lvl.slug)}
                    aria-label={`Filter interview difficulty ${lvl.label}`}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono ${
                      selectedDifficulty === lvl.slug
                        ? 'bg-signal-soft text-signal border border-signal-edge'
                        : 'bg-elevated text-ink-secondary border border-edge'
                    }`}
                  >
                    {lvl.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-mono text-ink-muted">Role Focus:</span>
                <button
                  type="button"
                  onClick={() => setSelectedRole('all')}
                  aria-label="All role focuses"
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono ${
                    selectedRole === 'all'
                      ? 'bg-accent-soft text-accent border border-accent-edge'
                      : 'bg-elevated text-ink-secondary border border-edge'
                  }`}
                >
                  All Roles
                </button>
                {ROLE_OPTIONS.map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setSelectedRole(role)}
                    aria-label={`Filter role focus ${role}`}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono ${
                      selectedRole === role
                        ? 'bg-accent-soft text-accent border border-accent-edge'
                        : 'bg-elevated text-ink-secondary border border-edge'
                    }`}
                  >
                    {role}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Questions List */}
          {filteredQuestions.length === 0 ? (
            <div className="p-12 rounded-2xl border border-edge bg-surface text-center space-y-3">
              <HelpCircle className="w-10 h-10 text-ink-muted mx-auto" />
              <h2 className="text-lg font-bold text-ink">No matching interview questions</h2>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredQuestions.map((item, idx) => {
                const isExpanded = expandedIds.includes(item.id);
                const isRevealed = revealedIds.includes(item.id);
                const isMastered = masteredInterviews.includes(item.id);

                return (
                  <div
                    key={item.id}
                    id={`iq-${item.id}`}
                    className={`rounded-2xl border bg-surface overflow-hidden ${
                      focusId === item.id ? 'border-accent' : 'border-edge'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleExpand(item.id)}
                      aria-label={`Toggle question ${item.question.replace(/`/g, '')}`}
                      className="w-full flex items-start justify-between gap-4 p-5 sm:p-6 text-left hover:bg-elevated/50 transition-colors duration-150"
                    >
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                          <span className="px-2 py-0.5 rounded bg-signal-soft text-signal border border-signal-edge font-semibold">
                            {getCategoryLabel(item.category)}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-elevated text-ink-secondary border border-edge">
                            {item.roleFocus}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-primary text-ink-muted border border-edge">
                            {getDifficultyLabel(item.difficulty)}
                          </span>
                          {isMastered && (
                            <span className="inline-flex items-center gap-1 text-accent font-bold">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Mastered
                            </span>
                          )}
                        </div>
                        <h3 className="text-base sm:text-lg font-bold text-ink leading-snug">
                          Q{idx + 1}. <InlineMarkdown text={item.question} />
                        </h3>
                      </div>

                      <span className="p-2 rounded-lg bg-elevated border border-edge text-ink-muted shrink-0">
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </span>
                    </button>

                    {isExpanded && (
                      <div className="p-5 sm:p-6 pt-0 border-t border-edge space-y-4">
                        {selfTestMode && !isRevealed ? (
                          <div className="mt-4 p-6 rounded-xl border border-dashed border-edge-strong bg-primary text-center space-y-3">
                            <p className="text-xs font-mono text-ink-muted">
                              Self-Test Mode: Formulate your technical answer verbally before revealing.
                            </p>
                            <button
                              type="button"
                              onClick={() => toggleReveal(item.id)}
                              aria-label="Reveal answer for this interview question"
                              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-accent hover:bg-accent-hover text-accent-ink transition-colors duration-150"
                            >
                              <Eye className="w-4 h-4" />
                              <span>Reveal Complete Answer</span>
                            </button>
                          </div>
                        ) : (
                          <div className="pt-4 space-y-4">
                            <div className="p-4 rounded-xl bg-accent-soft border border-accent-edge">
                              <div className="text-xs font-mono font-bold uppercase tracking-wider text-accent mb-1">
                                Crisp Interview Summary
                              </div>
                              <p className="text-sm text-ink leading-relaxed">
                                <InlineMarkdown text={item.shortAnswer} />
                              </p>
                            </div>

                            <MarkdownRenderer content={item.detailedExplanation} />

                            {item.codeExample && (
                              <CodeBlock
                                code={item.codeExample}
                                language="systemverilog"
                                filename={item.codeFilename || 'interview_example.sv'}
                              />
                            )}

                            <div className="p-4 rounded-xl bg-primary border border-edge flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                              <div className="text-xs sm:text-sm">
                                <span className="font-mono font-bold text-signal block mb-0.5">
                                  EXPECTED INTERVIEWER FOLLOW-UP:
                                </span>
                                <span className="text-ink-secondary">
                                  <InlineMarkdown text={item.interviewerFollowUp} />
                                </span>
                              </div>

                              <button
                                type="button"
                                onClick={() => toggleInterviewMastered(item.id)}
                                aria-label={isMastered ? 'Unmark question as mastered' : 'Mark question as mastered'}
                                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors duration-150 shrink-0 whitespace-nowrap ${
                                  isMastered
                                    ? 'bg-accent text-accent-ink border-accent'
                                    : 'bg-elevated hover:bg-accent-soft text-ink border-edge'
                                }`}
                              >
                                <CheckCircle2 className="w-4 h-4" />
                                <span>{isMastered ? 'Mastered ✓' : 'Mark as Mastered'}</span>
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default InterviewPage;
