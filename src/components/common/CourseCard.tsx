import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Clock, ArrowRight, CheckCircle2 } from 'lucide-react';
import type { CourseItem } from '../../data/coursesData';
import { CATEGORY_MAP, getDifficultyLabel } from '../../data/taxonomy';
import { useLearningProgress } from '../../hooks/useLearningProgress';

export const CourseCard: React.FC<{ course: CourseItem }> = ({ course }) => {
  const { completedLessons } = useLearningProgress();

  const allLessonKeys = course.modules.flatMap((m) =>
    m.lessons.map((l) => `${course.slug}:${l.id}`)
  );
  const completedCount = allLessonKeys.filter((k) => completedLessons.includes(k)).length;
  const pct = allLessonKeys.length > 0 ? Math.round((completedCount / allLessonKeys.length) * 100) : 0;

  const categoryMeta = CATEGORY_MAP[course.category];

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-edge bg-surface p-6">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold bg-accent-soft text-accent border border-accent-edge">
            {categoryMeta.label}
          </span>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium bg-elevated text-ink-secondary border border-edge">
            {getDifficultyLabel(course.level)}
          </span>
        </div>

        <h3 className="text-lg sm:text-xl font-bold text-ink leading-snug mb-2">
          <Link
            to={`/courses/${course.slug}`}
            className="hover:text-accent transition-colors duration-150"
          >
            {course.title}
          </Link>
        </h3>

        <p className="text-sm text-ink-secondary leading-relaxed mb-5 line-clamp-3">
          {course.tagline}
        </p>
      </div>

      <div>
        {/* Progress bar when started */}
        {completedCount > 0 && (
          <div className="mb-4">
            <div className="flex items-center justify-between text-[11px] font-mono text-ink-muted mb-1.5">
              <span className="inline-flex items-center gap-1 text-accent">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {completedCount}/{allLessonKeys.length} lessons
              </span>
              <span>{pct}%</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-elevated overflow-hidden">
              <div
                className="h-full bg-accent"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex items-center justify-between text-xs text-ink-muted pt-4 mb-4 border-t border-edge font-mono">
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-signal" />
            {allLessonKeys.length} Lessons
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-accent" />
            {course.duration}
          </span>
        </div>

        <Link
          to={`/courses/${course.slug}`}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm bg-elevated hover:bg-accent text-ink hover:text-accent-ink border border-edge hover:border-accent transition-colors duration-150 whitespace-nowrap"
        >
          <span>{completedCount > 0 ? 'Continue Course' : 'Open Course'}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </article>
  );
};

export default CourseCard;
