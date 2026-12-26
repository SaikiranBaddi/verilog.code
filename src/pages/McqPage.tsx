import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Flame,
  HelpCircle,
  RotateCcw,
  Shuffle,
  Timer,
  XCircle,
} from 'lucide-react';
import SEOHead from '../components/common/SEOHead';
import CodeBlock from '../components/common/CodeBlock';
import { InlineMarkdown } from '../components/common/MarkdownRenderer';
import { mcqsData, type McqItem } from '../data/mcqsData';
import { siteConfig } from '../config/site';
import { buildBreadcrumbSchema } from '../utils/seo';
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

type Mode = 'practice' | 'mock';

const MOCK_DURATION_SEC = 15 * 60;
const MOCK_QUESTION_COUNT = 15;

export const McqPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { mcqAttempts, saveMcqAttempt, clearMcqs } = useLearningProgress();

  const [mode, setMode] = useState<Mode>('practice');
  const [unansweredOrWrongOnly, setUnansweredOrWrongOnly] = useState(false);

  const rawCat = searchParams.get('category');
  const selectedCategory: CategorySlug | 'all' = isValidCategorySlug(rawCat) ? rawCat : 'all';
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyLevel | 'all'>('all');

  // Practice mode states
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [streak, setStreak] = useState(0);

  // Mock test states
  const [mockQuestions, setMockQuestions] = useState<McqItem[]>([]);
  const [mockIdx, setMockIdx] = useState(0);
  const [mockAnswers, setMockAnswers] = useState<Record<string, number>>({});
  const [mockTimeLeft, setMockTimeLeft] = useState(MOCK_DURATION_SEC);
  const [mockFinished, setMockFinished] = useState(false);

  const filteredQuestions = useMemo(() => {
    return mcqsData.filter((q) => {
      const catOk = selectedCategory === 'all' || q.category === selectedCategory;
      const lvlOk = selectedDifficulty === 'all' || q.difficulty === selectedDifficulty;
      const attempt = mcqAttempts[q.id];
      const statusOk = !unansweredOrWrongOnly || !attempt || !attempt.correct;
      return catOk && lvlOk && statusOk;
    });
  }, [selectedCategory, selectedDifficulty, unansweredOrWrongOnly, mcqAttempts]);

  // Honor ?mcq=<id> deep-link on load
  const paramMcqId = searchParams.get('mcq');
  useEffect(() => {
    if (!paramMcqId) return;
    const idx = filteredQuestions.findIndex((q) => q.id === paramMcqId);
    if (idx >= 0) {
      setMode('practice');
      setCurrentIndex(idx);
      setSelectedOption(null);
      setSubmitted(false);
    }
  }, [paramMcqId, filteredQuestions]);

  // Clamp index cleanly
  const safeIndex = Math.min(currentIndex, Math.max(0, filteredQuestions.length - 1));
  const activeQuestion = filteredQuestions[safeIndex];

  // Overall persisted topic accuracy
  const attemptValues = useMemo(() => Object.values(mcqAttempts), [mcqAttempts]);
  const totalSolved = attemptValues.length;
  const totalCorrect = attemptValues.filter((a) => a.correct).length;

  // Mock test countdown timer
  useEffect(() => {
    if (mode !== 'mock' || mockFinished || mockQuestions.length === 0) return;
    const id = window.setInterval(() => {
      setMockTimeLeft((prev) => {
        if (prev <= 1) {
          setMockFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [mode, mockFinished, mockQuestions.length]);

  const setCategoryFilter = (cat: CategorySlug | 'all') => {
    const next = new URLSearchParams(searchParams);
    next.delete('mcq');
    if (cat === 'all') next.delete('category');
    else next.set('category', cat);
    setSearchParams(next);
    setCurrentIndex(0);
    setSelectedOption(null);
    setSubmitted(false);
  };

  const handleSubmitPractice = () => {
    if (!activeQuestion || selectedOption === null || submitted) return;
    const isCorrect = selectedOption === activeQuestion.correctIndex;
    setSubmitted(true);
    setStreak((prev) => (isCorrect ? prev + 1 : 0));
    saveMcqAttempt(activeQuestion.id, selectedOption, isCorrect, activeQuestion.category);
  };

  const handleRandomPractice = () => {
    if (filteredQuestions.length <= 1) return;
    let nextIdx = Math.floor(Math.random() * filteredQuestions.length);
    if (nextIdx === safeIndex) {
      nextIdx = (safeIndex + 1) % filteredQuestions.length;
    }
    setCurrentIndex(nextIdx);
    setSelectedOption(null);
    setSubmitted(false);
  };

  const startMockTest = () => {
    const shuffled = [...mcqsData].sort(() => Math.random() - 0.5).slice(0, MOCK_QUESTION_COUNT);
    setMockQuestions(shuffled);
    setMockIdx(0);
    setMockAnswers({});
    setMockTimeLeft(MOCK_DURATION_SEC);
    setMockFinished(false);
    setMode('mock');
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const mockBreakdown = useMemo(() => {
    const byCat: Record<string, { total: number; correct: number }> = {};
    for (const q of mockQuestions) {
      if (!byCat[q.category]) byCat[q.category] = { total: 0, correct: 0 };
      byCat[q.category].total += 1;
      if (mockAnswers[q.id] === q.correctIndex) {
        byCat[q.category].correct += 1;
      }
    }
    return byCat;
  }, [mockQuestions, mockAnswers]);

  const mockCorrectCount = useMemo(
    () => mockQuestions.filter((q) => mockAnswers[q.id] === q.correctIndex).length,
    [mockQuestions, mockAnswers]
  );

  return (
    <>
      <SEOHead
        title={`Interactive Verilog & VLSI MCQs (${mcqsData.length} Questions)`}
        description="Practice conceptual & output-prediction MCQs across Verilog, SystemVerilog, STA/CDC, Digital Electronics, VLSI, and FPGA with timed Mock Tests."
        keywords={['Verilog MCQs', 'VLSI objective questions', 'SystemVerilog quiz', 'GATE ECE digital electronics MCQs', 'STA setup hold quiz']}
        structuredData={[
          buildBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'MCQs', path: '/mcqs' },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'Quiz',
            name: `VLSI & Verilog MCQs (${mcqsData.length} Questions)`,
            description: 'Interactive quiz bank across Digital Electronics, Verilog RTL, SystemVerilog/UVM, CMOS VLSI, STA/CDC, and FPGA design.',
            url: `${siteConfig.url}/mcqs`,
            isAccessibleForFree: true,
            educationalLevel: 'Beginner to Advanced',
          },
        ]}
      />

      {/* Header + Mode Switcher */}
      <section className="py-10 bg-surface border-b border-edge">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-accent mb-2">
              <HelpCircle className="w-4 h-4" />
              <span>Interactive Assessment Engine</span>
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-ink">
              VLSI &amp; Verilog MCQs ({mcqsData.length} Questions)
            </h1>
            <p className="text-sm sm:text-base text-ink-secondary mt-2">
              Practice topic-by-topic with step-by-step explanations or run a timed 15-minute Mock Placement Test.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMode('practice')}
              aria-label="Switch to Practice Mode"
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition-colors duration-150 whitespace-nowrap ${
                mode === 'practice'
                  ? 'bg-accent text-accent-ink border-accent'
                  : 'bg-elevated text-ink-secondary hover:text-ink border-edge'
              }`}
            >
              <HelpCircle className="w-4 h-4" />
              <span>Practice Mode</span>
            </button>

            <button
              type="button"
              onClick={startMockTest}
              aria-label="Start 15-question 15-minute timed mock test"
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition-colors duration-150 whitespace-nowrap ${
                mode === 'mock'
                  ? 'bg-signal text-accent-ink border-signal'
                  : 'bg-elevated text-ink-secondary hover:text-ink border-edge'
              }`}
            >
              <Timer className="w-4 h-4" />
              <span>Timed Mock Test (15Q / 15m)</span>
            </button>
          </div>
        </div>
      </section>

      <div className="py-10 bg-primary min-h-screen">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {mode === 'practice' ? (
            <>
              {/* Live Score + Streak Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-xl bg-surface border border-edge">
                  <div className="text-[11px] font-mono text-ink-muted">Accuracy</div>
                  <div className="text-lg font-extrabold font-mono text-accent">
                    {totalSolved > 0 ? Math.round((totalCorrect / totalSolved) * 100) : 0}% ({totalCorrect}/{totalSolved})
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-surface border border-edge">
                  <div className="text-[11px] font-mono text-ink-muted flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-amber-400" /> Current Streak
                  </div>
                  <div className="text-lg font-extrabold font-mono text-ink">{streak}</div>
                </div>
                <div className="p-3.5 rounded-xl bg-surface border border-edge">
                  <div className="text-[11px] font-mono text-ink-muted">Filtered Pool</div>
                  <div className="text-lg font-extrabold font-mono text-signal">
                    {filteredQuestions.length} Qs
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-surface border border-edge flex items-center justify-between">
                  <button
                    type="button"
                    onClick={clearMcqs}
                    aria-label="Reset saved MCQ progress"
                    className="inline-flex items-center gap-1.5 text-xs font-mono text-ink-muted hover:text-rose-400 transition-colors duration-150"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Progress</span>
                  </button>
                </div>
              </div>

              {/* Filter Bar */}
              <div className="p-5 rounded-2xl border border-edge bg-surface space-y-4">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setCategoryFilter('all')}
                    aria-label="Show all MCQ categories"
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors duration-150 ${
                      selectedCategory === 'all'
                        ? 'bg-accent text-accent-ink'
                        : 'bg-elevated text-ink-secondary hover:text-ink border border-edge'
                    }`}
                  >
                    All ({mcqsData.length})
                  </button>
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.slug}
                      type="button"
                      onClick={() => setCategoryFilter(cat.slug)}
                      aria-label={`Filter MCQs by ${cat.label}`}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors duration-150 ${
                        selectedCategory === cat.slug
                          ? 'bg-accent text-accent-ink'
                          : 'bg-elevated text-ink-secondary hover:text-ink border border-edge'
                      }`}
                    >
                      {cat.shortLabel}
                    </button>
                  ))}
                </div>

                <div className="pt-3 border-t border-edge flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-mono text-ink-muted">Level:</span>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDifficulty('all');
                        setCurrentIndex(0);
                      }}
                      aria-label="Filter all difficulties"
                      className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-colors duration-150 ${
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
                        onClick={() => {
                          setSelectedDifficulty(lvl.slug);
                          setCurrentIndex(0);
                        }}
                        aria-label={`Filter level ${lvl.label}`}
                        className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-colors duration-150 ${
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
                    <button
                      type="button"
                      onClick={() => {
                        setUnansweredOrWrongOnly((p) => !p);
                        setCurrentIndex(0);
                      }}
                      aria-label="Toggle unanswered or incorrect questions only"
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors duration-150 ${
                        unansweredOrWrongOnly
                          ? 'bg-accent-soft text-accent border-accent-edge'
                          : 'bg-elevated text-ink-secondary border-edge'
                      }`}
                    >
                      Unanswered / Incorrect Only
                    </button>

                    <button
                      type="button"
                      onClick={handleRandomPractice}
                      aria-label="Pick a random question"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-elevated hover:bg-primary text-ink border border-edge transition-colors duration-150"
                    >
                      <Shuffle className="w-3.5 h-3.5 text-signal" />
                      <span>Random Question</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Active Question Card */}
              {!activeQuestion ? (
                <div className="p-10 rounded-2xl border border-edge bg-surface text-center space-y-3">
                  <Award className="w-10 h-10 text-accent mx-auto" />
                  <h2 className="text-lg font-bold text-ink">
                    {unansweredOrWrongOnly
                      ? 'You have solved every question correctly in this filter!'
                      : 'No MCQs matched your filter'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setUnansweredOrWrongOnly(false);
                      setSelectedDifficulty('all');
                      setCategoryFilter('all');
                    }}
                    aria-label="Show all MCQ questions"
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-accent text-accent-ink"
                  >
                    Reset Filter
                  </button>
                </div>
              ) : (
                <div className="p-6 sm:p-8 rounded-2xl border border-edge bg-surface space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-edge">
                    <div className="flex items-center gap-2 text-xs font-mono">
                      <span className="px-2.5 py-1 rounded bg-signal-soft text-signal border border-signal-edge font-semibold">
                        {getCategoryLabel(activeQuestion.category)}
                      </span>
                      <span className="px-2.5 py-1 rounded bg-elevated text-ink-secondary border border-edge">
                        {getDifficultyLabel(activeQuestion.difficulty)}
                      </span>
                    </div>
                    <span className="text-xs font-mono text-ink-muted">
                      Question {safeIndex + 1} of {filteredQuestions.length}
                    </span>
                  </div>

                  <h2 className="text-lg sm:text-xl font-bold text-ink leading-snug">
                    <InlineMarkdown text={activeQuestion.question} />
                  </h2>

                  {activeQuestion.codeSnippet && (
                    <CodeBlock
                      code={activeQuestion.codeSnippet}
                      language="verilog"
                      filename="snippet.v"
                    />
                  )}

                  <div className="space-y-3">
                    {activeQuestion.options.map((opt, idx) => {
                      const isPicked = selectedOption === idx;
                      const isCorrect = idx === activeQuestion.correctIndex;

                      let cls =
                        'border-edge bg-primary hover:bg-elevated text-ink-secondary';
                      if (submitted) {
                        if (isCorrect) {
                          cls = 'border-accent bg-accent-soft text-ink font-semibold';
                        } else if (isPicked) {
                          cls = 'border-rose-500/70 bg-rose-500/10 text-ink';
                        }
                      } else if (isPicked) {
                        cls = 'border-signal bg-signal-soft text-ink font-semibold';
                      }

                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={submitted}
                          onClick={() => setSelectedOption(idx)}
                          aria-label={`Select option ${String.fromCharCode(65 + idx)}`}
                          className={`w-full flex items-center justify-between gap-3 p-4 rounded-xl border text-left text-xs sm:text-sm transition-colors duration-150 ${cls}`}
                        >
                          <div className="flex items-start gap-3">
                            <span className="w-6 h-6 rounded-md bg-elevated border border-edge font-mono text-xs font-bold text-ink flex items-center justify-center shrink-0">
                              {String.fromCharCode(65 + idx)}
                            </span>
                            <span className="leading-relaxed">
                              <InlineMarkdown text={opt} />
                            </span>
                          </div>
                          {submitted && isCorrect && (
                            <CheckCircle2 className="w-5 h-5 text-accent shrink-0" />
                          )}
                          {submitted && isPicked && !isCorrect && (
                            <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <button
                      type="button"
                      disabled={safeIndex === 0}
                      onClick={() => {
                        setCurrentIndex((i) => Math.max(0, i - 1));
                        setSelectedOption(null);
                        setSubmitted(false);
                      }}
                      aria-label="Previous MCQ question"
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-elevated hover:bg-primary text-ink border border-edge disabled:opacity-40 transition-colors duration-150"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Previous</span>
                    </button>

                    {!submitted ? (
                      <button
                        type="button"
                        disabled={selectedOption === null}
                        onClick={handleSubmitPractice}
                        aria-label="Submit selected answer"
                        className="px-6 py-2.5 rounded-xl text-xs font-bold bg-accent hover:bg-accent-hover text-accent-ink disabled:opacity-40 transition-colors duration-150"
                      >
                        Check Answer
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={safeIndex >= filteredQuestions.length - 1}
                        onClick={() => {
                          setCurrentIndex((i) => Math.min(filteredQuestions.length - 1, i + 1));
                          setSelectedOption(null);
                          setSubmitted(false);
                        }}
                        aria-label="Next MCQ question"
                        className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl text-xs font-bold bg-accent hover:bg-accent-hover text-accent-ink disabled:opacity-40 transition-colors duration-150"
                      >
                        <span>Next Question</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {submitted && (
                    <div className="p-5 rounded-xl bg-accent-soft border border-accent-edge space-y-1.5">
                      <div className="text-xs font-mono font-bold uppercase tracking-wider text-accent">
                        Step-by-Step Explanation
                      </div>
                      <p className="text-sm text-ink leading-relaxed">
                        <InlineMarkdown text={activeQuestion.explanation} />
                      </p>
                    </div>
                  )}
                </div>
              )}
            </>
          ) : (
            /* TIMED MOCK TEST MODE */
            <div className="p-6 sm:p-8 rounded-2xl border border-edge bg-surface space-y-6">
              {mockFinished ? (
                <div className="space-y-6">
                  <div className="text-center space-y-2 pb-6 border-b border-edge">
                    <Award className="w-12 h-12 text-accent mx-auto" />
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-ink">
                      Mock Test Complete: {mockCorrectCount} / {mockQuestions.length} (
                      {Math.round((mockCorrectCount / mockQuestions.length) * 100)}%)
                    </h2>
                    <p className="text-sm text-ink-secondary">
                      Review your domain-by-domain accuracy breakdown below.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {Object.entries(mockBreakdown).map(([slug, stat]) => {
                      const pct = Math.round((stat.correct / stat.total) * 100);
                      return (
                        <div key={slug} className="p-4 rounded-xl bg-primary border border-edge space-y-2">
                          <div className="text-xs font-mono text-ink-muted">
                            {getCategoryLabel(slug as CategorySlug)}
                          </div>
                          <div className="text-lg font-extrabold font-mono text-ink">
                            {stat.correct} / {stat.total} ({pct}%)
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-elevated overflow-hidden">
                            <div className="h-full bg-accent" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Answer Key Review */}
                  <div className="space-y-3 pt-4 border-t border-edge">
                    <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-ink-muted">
                      Question-by-Question Review
                    </h3>
                    {mockQuestions.map((q, i) => {
                      const picked = mockAnswers[q.id];
                      const ok = picked === q.correctIndex;
                      return (
                        <div
                          key={q.id}
                          className={`p-4 rounded-xl border text-xs space-y-1.5 ${
                            ok ? 'border-accent-edge bg-accent-soft' : 'border-rose-500/40 bg-rose-500/5'
                          }`}
                        >
                          <div className="font-bold text-ink">
                            Q{i + 1}. <InlineMarkdown text={q.question} />
                          </div>
                          <div className="text-ink-secondary">
                            Your answer:{' '}
                            <span className="font-semibold text-ink">
                              {picked !== undefined ? (
                                <InlineMarkdown text={q.options[picked]} />
                              ) : (
                                'Unanswered'
                              )}
                            </span>{' '}
                            | Correct:{' '}
                            <span className="font-semibold text-accent">
                              <InlineMarkdown text={q.options[q.correctIndex]} />
                            </span>
                          </div>
                          <div className="text-ink-muted">
                            <InlineMarkdown text={q.explanation} />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap gap-3 pt-2">
                    <button
                      type="button"
                      onClick={startMockTest}
                      aria-label="Retake timed mock test"
                      className="px-5 py-2.5 rounded-xl text-xs font-bold bg-accent text-accent-ink"
                    >
                      New 15-Question Mock Test
                    </button>
                    <button
                      type="button"
                      onClick={() => setMode('practice')}
                      aria-label="Return to Practice Mode"
                      className="px-5 py-2.5 rounded-xl text-xs font-bold bg-elevated text-ink border border-edge"
                    >
                      Return to Practice Mode
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* Mock Timer Header */}
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-edge">
                    <div className="flex items-center gap-2 text-xs font-mono text-ink-muted">
                      <span>
                        Mock Q {mockIdx + 1} / {mockQuestions.length}
                      </span>
                      <span>·</span>
                      <span>{Object.keys(mockAnswers).length} Answered</span>
                    </div>

                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-signal-soft border border-signal-edge text-signal font-mono text-xs font-bold">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{formatTimer(mockTimeLeft)}</span>
                    </div>
                  </div>

                  {mockQuestions[mockIdx] && (
                    <div className="space-y-5">
                      <h2 className="text-lg sm:text-xl font-bold text-ink">
                        <InlineMarkdown text={mockQuestions[mockIdx].question} />
                      </h2>
                      {mockQuestions[mockIdx].codeSnippet && (
                        <CodeBlock
                          code={mockQuestions[mockIdx].codeSnippet!}
                          language="verilog"
                        />
                      )}

                      <div className="space-y-2.5">
                        {mockQuestions[mockIdx].options.map((opt, idx) => {
                          const picked = mockAnswers[mockQuestions[mockIdx].id] === idx;
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() =>
                                setMockAnswers((prev) => ({
                                  ...prev,
                                  [mockQuestions[mockIdx].id]: idx,
                                }))
                              }
                              aria-label={`Select mock answer ${String.fromCharCode(65 + idx)}`}
                              className={`w-full flex items-center gap-3 p-4 rounded-xl border text-left text-xs sm:text-sm transition-colors duration-150 ${
                                picked
                                  ? 'border-accent bg-accent-soft text-ink font-semibold'
                                  : 'border-edge bg-primary hover:bg-elevated text-ink-secondary'
                              }`}
                            >
                              <span className="w-6 h-6 rounded-md bg-elevated border border-edge font-mono text-xs font-bold flex items-center justify-center shrink-0">
                                {String.fromCharCode(65 + idx)}
                              </span>
                              <span>
                                <InlineMarkdown text={opt} />
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-edge">
                        <div className="flex gap-2">
                          <button
                            type="button"
                            disabled={mockIdx === 0}
                            onClick={() => setMockIdx((i) => Math.max(0, i - 1))}
                            aria-label="Previous mock question"
                            className="px-4 py-2 rounded-xl text-xs font-bold bg-elevated text-ink border border-edge disabled:opacity-40"
                          >
                            Previous
                          </button>
                          <button
                            type="button"
                            disabled={mockIdx >= mockQuestions.length - 1}
                            onClick={() => setMockIdx((i) => Math.min(mockQuestions.length - 1, i + 1))}
                            aria-label="Next mock question"
                            className="px-4 py-2 rounded-xl text-xs font-bold bg-elevated text-ink border border-edge disabled:opacity-40"
                          >
                            Next
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => setMockFinished(true)}
                          aria-label="Submit mock test for grading"
                          className="px-5 py-2.5 rounded-xl text-xs font-bold bg-accent hover:bg-accent-hover text-accent-ink transition-colors duration-150"
                        >
                          Finish &amp; Grade Mock Test
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default McqPage;
