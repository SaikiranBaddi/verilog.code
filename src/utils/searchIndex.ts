import Fuse from 'fuse.js';
import { coursesData } from '../data/coursesData';
import { bugHuntsData } from '../data/bugHunts';
import { notesData } from '../data/notesData';
import { mcqsData } from '../data/mcqsData';
import { projectsData } from '../data/projectsData';
import { interviewData } from '../data/interviewData';
import { getCategoryLabel, type CategorySlug } from '../data/taxonomy';

export type SearchGroupType =
  | 'course'
  | 'lesson'
  | 'bug-hunt'
  | 'note'
  | 'mcq'
  | 'project'
  | 'interview';

export interface SearchDocument {
  id: string;
  type: SearchGroupType;
  groupLabel: string;
  title: string;
  subtitle: string;
  keywords: string;
  category: CategorySlug;
  url: string;
}

export const GROUP_ORDER: { type: SearchGroupType; label: string }[] = [
  { type: 'course', label: 'Courses' },
  { type: 'lesson', label: 'Course Lessons' },
  { type: 'bug-hunt', label: 'RTL Bug Hunt' },
  { type: 'note', label: 'Study Notes' },
  { type: 'project', label: 'RTL & FPGA Projects' },
  { type: 'interview', label: 'Interview Prep' },
  { type: 'mcq', label: 'Practice MCQs' },
];

let cachedFuse: Fuse<SearchDocument> | null = null;
let cachedDocs: SearchDocument[] | null = null;

export function getSearchDocuments(): SearchDocument[] {
  if (cachedDocs) return cachedDocs;
  const docs: SearchDocument[] = [];

  for (const c of coursesData) {
    docs.push({
      id: `course:${c.slug}`,
      type: 'course',
      groupLabel: 'Courses',
      title: c.title,
      subtitle: `${getCategoryLabel(c.category)} · ${c.duration}`,
      keywords: `${c.tagline} ${c.description} ${c.learningOutcomes.join(' ')}`,
      category: c.category,
      url: `/courses/${c.slug}`,
    });

    for (const m of c.modules) {
      for (const l of m.lessons) {
        docs.push({
          id: `lesson:${c.slug}:${l.id}`,
          type: 'lesson',
          groupLabel: 'Course Lessons',
          title: l.title,
          subtitle: `${c.title} · ${m.title}`,
          keywords: `${l.summary} ${l.markdown} ${l.revisionPoints.join(' ')}`,
          category: c.category,
          url: `/courses/${c.slug}?lesson=${encodeURIComponent(l.id)}`,
        });
      }
    }
  }

  for (const b of bugHuntsData) {
    docs.push({
      id: `bug:${b.id}`,
      type: 'bug-hunt',
      groupLabel: 'RTL Bug Hunt',
      title: b.title,
      subtitle: `${b.reelTag} · ${getCategoryLabel(b.category)}`,
      keywords: `${b.summary} ${b.hardwareImpact} ${b.interviewTakeaway} ${b.buggyCode}`,
      category: b.category,
      url: `/bug-hunt?bug=${encodeURIComponent(b.slug)}`,
    });
  }

  for (const n of notesData) {
    docs.push({
      id: `note:${n.slug}`,
      type: 'note',
      groupLabel: 'Study Notes',
      title: n.title,
      subtitle: `${getCategoryLabel(n.category)} · ${n.readTime}`,
      keywords: `${n.summary} ${n.keyTakeaways.join(' ')} ${n.content}`,
      category: n.category,
      url: `/notes/${n.slug}`,
    });
  }

  for (const p of projectsData) {
    docs.push({
      id: `proj:${p.slug}`,
      type: 'project',
      groupLabel: 'RTL & FPGA Projects',
      title: p.title,
      subtitle: `${getCategoryLabel(p.category)} · ${p.board}`,
      keywords: `${p.summary} ${p.skills.join(' ')} ${p.technologies.join(' ')} ${p.architectureOverview}`,
      category: p.category,
      url: `/projects/${p.slug}`,
    });
  }

  for (const iq of interviewData) {
    docs.push({
      id: `int:${iq.id}`,
      type: 'interview',
      groupLabel: 'Interview Prep',
      title: iq.question,
      subtitle: `${iq.roleFocus} · ${getCategoryLabel(iq.category)}`,
      keywords: `${iq.shortAnswer} ${iq.detailedExplanation}`,
      category: iq.category,
      url: `/interview?q=${encodeURIComponent(iq.id)}`,
    });
  }

  for (const m of mcqsData) {
    docs.push({
      id: `mcq:${m.id}`,
      type: 'mcq',
      groupLabel: 'Practice MCQs',
      title: m.question,
      subtitle: `${getCategoryLabel(m.category)} · ${m.difficulty}`,
      keywords: `${m.explanation} ${m.options.join(' ')}`,
      category: m.category,
      url: `/mcqs?mcq=${encodeURIComponent(m.id)}`,
    });
  }

  cachedDocs = docs;
  return docs;
}

export function runGlobalSearch(rawQuery: string): Record<SearchGroupType, SearchDocument[]> {
  const q = rawQuery.trim();
  const empty: Record<SearchGroupType, SearchDocument[]> = {
    course: [],
    lesson: [],
    'bug-hunt': [],
    note: [],
    project: [],
    interview: [],
    mcq: [],
  };
  if (!q) return empty;

  if (!cachedFuse) {
    cachedFuse = new Fuse(getSearchDocuments(), {
      keys: [
        { name: 'title', weight: 0.55 },
        { name: 'subtitle', weight: 0.2 },
        { name: 'keywords', weight: 0.25 },
      ],
      threshold: 0.36,
      ignoreLocation: true,
      minMatchCharLength: 2,
    });
  }

  const hits = cachedFuse.search(q, { limit: 35 }).map((r) => r.item);
  for (const item of hits) {
    if (empty[item.type].length < 4) {
      empty[item.type].push(item);
    }
  }
  return empty;
}
