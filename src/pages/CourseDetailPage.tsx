import React, { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Code2,
  HelpCircle,
} from 'lucide-react';
import SEOHead from '../components/common/SEOHead';
import MarkdownRenderer, { InlineMarkdown } from '../components/common/MarkdownRenderer';
import { coursesData } from '../data/coursesData';
import { siteConfig } from '../config/site';
import { buildBreadcrumbSchema, stripMarkdownForSchema } from '../utils/seo';
import { getCategoryLabel, getDifficultyLabel } from '../data/taxonomy';
import { projectsData } from '../data/projectsData';
import { interviewData } from '../data/interviewData';
import { useLearningProgress } from '../hooks/useLearningProgress';

export const CourseDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { completedLessons, toggleLesson } = useLearningProgress();

  const course = useMemo(
    () => coursesData.find((c) => c.slug === slug) || coursesData[0],
    [slug]
  );

  const allLessons = useMemo(
    () =>
      course.modules.flatMap((mod) =>
        mod.lessons.map((l) => ({ module: mod, lesson: l }))
      ),
    [course]
  );

  const requestedLessonId = searchParams.get('lesson');
  const activeEntry = useMemo(() => {
    if (requestedLessonId) {
      const match = allLessons.find((e) => e.lesson.id === requestedLessonId);
      if (match) return match;
    }
    return allLessons[0];
  }, [requestedLessonId, allLessons]);

  const activeIdx = allLessons.findIndex((e) => e.lesson.id === activeEntry.lesson.id);
  const prevLesson = activeIdx > 0 ? allLessons[activeIdx - 1] : null;
  const nextLesson = activeIdx < allLessons.length - 1 ? allLessons[activeIdx + 1] : null;

  const [openModuleIds, setOpenModuleIds] = useState<string[]>(() =>
    course.modules.map((m) => m.id)
  );

  const toggleModuleCollapse = (id: string) => {
    setOpenModuleIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectLesson = (lessonId: string) => {
    const next = new URLSearchParams(searchParams);
    next.set('lesson', lessonId);
    setSearchParams(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const completedInCourse = allLessons.filter((e) =>
    completedLessons.includes(`${course.slug}:${e.lesson.id}`)
  ).length;
  const progressPct =
    allLessons.length > 0 ? Math.round((completedInCourse / allLessons.length) * 100) : 0;

  const relatedProjects = useMemo(
    () => projectsData.filter((p) => course.relatedProjectSlugs.includes(p.slug)),
    [course]
  );

  const relatedInterviews = useMemo(
    () =>
      interviewData.filter((q) =>
        activeEntry.lesson.relatedInterviewIds.includes(q.id)
      ),
    [activeEntry]
  );

  const activeLessonKey = `${course.slug}:${activeEntry.lesson.id}`;
  const isCurrentCompleted = completedLessons.includes(activeLessonKey);

  const cleanLessonTitle = activeEntry.lesson.title.replace(/`/g, '');

  return (
    <>
      <SEOHead
        title={`${cleanLessonTitle} — ${course.title}`}
        description={stripMarkdownForSchema(activeEntry.lesson.summary)}
        keywords={[course.title, cleanLessonTitle, getCategoryLabel(course.category), getDifficultyLabel(course.level), 'Verilog', 'VLSI']}
        structuredData={[
          buildBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Courses', path: '/courses' },
            { name: course.title, path: `/courses/${course.slug}` },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'Course',
            name: course.title,
            description: stripMarkdownForSchema(course.description),
            url: `${siteConfig.url}/courses/${course.slug}`,
            isAccessibleForFree: true,
            educationalLevel: getDifficultyLabel(course.level),
            provider: {
              '@type': 'EducationalOrganization',
              name: siteConfig.name,
              url: siteConfig.url,
            },
            teaches: course.learningOutcomes,
          },
        ]}
      />

      {/* Course Header + Live Progress Bar */}
      <section className="py-8 bg-surface border-b border-edge">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <Link
            to="/courses"
            className="inline-flex items-center gap-1.5 text-xs font-mono text-ink-muted hover:text-accent transition-colors duration-150"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to All Courses</span>
          </Link>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold bg-accent-soft text-accent border border-accent-edge">
                  {getCategoryLabel(course.category)}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-elevated text-ink-secondary border border-edge">
                  {getDifficultyLabel(course.level)}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-mono text-ink-muted">
                  <Clock className="w-3.5 h-3.5 text-signal" />
                  {course.duration}
                </span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold text-ink">{course.title}</h1>
              <p className="text-sm text-ink-secondary">{course.description}</p>
            </div>

            {/* Course Progress Bar */}
            <div className="w-full lg:w-72 p-4 rounded-xl bg-primary border border-edge shrink-0">
              <div className="flex items-center justify-between text-xs font-mono mb-2">
                <span className="text-ink-muted">Course Progress</span>
                <span className="font-bold text-accent">
                  {completedInCourse}/{allLessons.length} ({progressPct}%)
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-elevated overflow-hidden">
                <div className="h-full bg-accent" style={{ width: `${progressPct}%` }} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main 2-Column Workspace */}
      <div className="py-8 bg-primary min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Collapsible Syllabus */}
          <aside className="lg:col-span-4 space-y-4">
            <div className="rounded-2xl border border-edge bg-surface p-4 space-y-3">
              <div className="flex items-center justify-between px-1 pb-2 border-b border-edge">
                <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-ink-muted flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-signal" />
                  <span>Course Syllabus</span>
                </h2>
                <span className="text-xs font-mono text-ink-muted">{allLessons.length} lessons</span>
              </div>

              <div className="space-y-2.5">
                {course.modules.map((mod) => {
                  const isOpen = openModuleIds.includes(mod.id);
                  return (
                    <div key={mod.id} className="rounded-xl border border-edge bg-primary overflow-hidden">
                      <button
                        type="button"
                        onClick={() => toggleModuleCollapse(mod.id)}
                        aria-label={`Toggle ${mod.title}`}
                        className="w-full flex items-center justify-between gap-2 p-3 text-left text-xs font-bold text-ink hover:bg-elevated transition-colors duration-150"
                      >
                        <span className="leading-snug">{mod.title}</span>
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4 text-ink-muted shrink-0" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-ink-muted shrink-0" />
                        )}
                      </button>

                      {isOpen && (
                        <div className="border-t border-edge divide-y divide-edge">
                          {mod.lessons.map((lesson) => {
                            const key = `${course.slug}:${lesson.id}`;
                            const done = completedLessons.includes(key);
                            const isActive = lesson.id === activeEntry.lesson.id;

                            return (
                              <div
                                key={lesson.id}
                                className={`flex items-start gap-2.5 p-3 ${
                                  isActive ? 'bg-accent-soft' : 'bg-surface'
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() => toggleLesson(key)}
                                  aria-label={`Mark ${lesson.title.replace(/`/g, '')} as ${done ? 'incomplete' : 'completed'}`}
                                  className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-colors duration-150 ${
                                    done
                                      ? 'bg-accent border-accent text-accent-ink'
                                      : 'bg-primary border-edge-strong hover:border-accent'
                                  }`}
                                >
                                  {done && <Check className="w-3.5 h-3.5" />}
                                </button>

                                <button
                                  type="button"
                                  onClick={() => selectLesson(lesson.id)}
                                  aria-label={`Open lesson ${lesson.title.replace(/`/g, '')}`}
                                  className="flex-1 text-left"
                                >
                                  <div
                                    className={`text-xs font-semibold leading-snug transition-colors duration-150 ${
                                      isActive ? 'text-accent' : 'text-ink hover:text-accent'
                                    }`}
                                  >
                                    <InlineMarkdown text={lesson.title} />
                                  </div>
                                  <div className="text-[11px] font-mono text-ink-muted mt-0.5">
                                    {lesson.duration}
                                  </div>
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Learning Outcomes Box */}
            <div className="rounded-2xl border border-edge bg-surface p-5 space-y-3">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-ink">
                What You Will Master
              </h3>
              <ul className="space-y-2 text-xs text-ink-secondary">
                {course.learningOutcomes.map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-accent shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          {/* Right Lesson Content Reader */}
          <section className="lg:col-span-8 space-y-6" aria-label="Lesson reader">
            <article className="rounded-2xl border border-edge bg-surface p-6 sm:p-8 space-y-6">
              {/* Lesson Top Metadata */}
              <div className="pb-5 border-b border-edge flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-mono text-signal font-semibold">
                    {activeEntry.module.title}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-ink mt-1">
                    <InlineMarkdown text={activeEntry.lesson.title} />
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => toggleLesson(activeLessonKey)}
                  aria-label={isCurrentCompleted ? 'Mark lesson incomplete' : 'Mark lesson completed'}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition-colors duration-150 shrink-0 whitespace-nowrap ${
                    isCurrentCompleted
                      ? 'bg-accent text-accent-ink border-accent'
                      : 'bg-elevated hover:bg-accent-soft text-ink border-edge hover:border-accent-edge'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isCurrentCompleted ? 'Completed ✓' : 'Mark Completed'}</span>
                </button>
              </div>

              {/* Rendered Markdown Lesson */}
              <MarkdownRenderer content={activeEntry.lesson.markdown} />

              {/* Quick Revision Checklist */}
              <div className="p-5 rounded-xl bg-accent-soft border border-accent-edge space-y-2.5">
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-accent flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Quick Revision Checklist</span>
                </h3>
                <ul className="space-y-1.5 text-sm text-ink">
                  {activeEntry.lesson.revisionPoints.map((pt, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-accent font-mono font-bold">✓</span>
                      <span>
                        <InlineMarkdown text={pt} />
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Direct Practice Links: MCQs + Interview Qs + Projects */}
              <div className="p-5 rounded-xl bg-primary border border-edge space-y-4">
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-ink-muted">
                  Apply What You Learned
                </h3>

                <div className="flex flex-wrap gap-3">
                  <Link
                    to={`/mcqs?category=${activeEntry.lesson.relatedMcqCategory}`}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-surface hover:bg-elevated text-ink border border-edge hover:border-signal transition-colors duration-150 whitespace-nowrap"
                  >
                    <HelpCircle className="w-4 h-4 text-signal" />
                    <span>Practice {getCategoryLabel(activeEntry.lesson.relatedMcqCategory)} MCQs</span>
                  </Link>

                  {relatedInterviews.map((iq) => (
                    <Link
                      key={iq.id}
                      to={`/interview?q=${encodeURIComponent(iq.id)}`}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-surface hover:bg-elevated text-ink border border-edge hover:border-accent transition-colors duration-150"
                    >
                      <Briefcase className="w-4 h-4 text-accent shrink-0" />
                      <span className="truncate max-w-xs">
                        Interview Q: <InlineMarkdown text={iq.question} />
                      </span>
                    </Link>
                  ))}

                  {relatedProjects.slice(0, 2).map((proj) => (
                    <Link
                      key={proj.slug}
                      to={`/projects/${proj.slug}`}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-surface hover:bg-elevated text-ink border border-edge hover:border-signal transition-colors duration-150 whitespace-nowrap"
                    >
                      <Code2 className="w-4 h-4 text-signal" />
                      <span>Project: {proj.title}</span>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Prev / Next Lesson Controls */}
              <div className="pt-5 border-t border-edge flex items-center justify-between gap-4">
                {prevLesson ? (
                  <button
                    type="button"
                    onClick={() => selectLesson(prevLesson.lesson.id)}
                    aria-label={`Previous lesson: ${prevLesson.lesson.title}`}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-elevated hover:bg-primary text-ink border border-edge transition-colors duration-150"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Previous Lesson</span>
                  </button>
                ) : (
                  <div />
                )}

                {nextLesson ? (
                  <button
                    type="button"
                    onClick={() => selectLesson(nextLesson.lesson.id)}
                    aria-label={`Next lesson: ${nextLesson.lesson.title}`}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-accent hover:bg-accent-hover text-accent-ink transition-colors duration-150"
                  >
                    <span>Next Lesson</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <Link
                    to="/bug-hunt"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-accent hover:bg-accent-hover text-accent-ink transition-colors duration-150"
                  >
                    <span>Test Skills in Bug Hunt</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                )}
              </div>
            </article>
          </section>
        </div>
      </div>
    </>
  );
};

export default CourseDetailPage;
