import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Bookmark, CheckCircle2, Clock, List, Printer } from 'lucide-react';
import SEOHead from '../components/common/SEOHead';
import MarkdownRenderer, { InlineMarkdown } from '../components/common/MarkdownRenderer';
import { notesData } from '../data/notesData';
import { siteConfig } from '../config/site';
import { getCategoryLabel } from '../data/taxonomy';
import { extractHeadings } from '../utils/markdown';
import { buildBreadcrumbSchema, stripMarkdownForSchema } from '../utils/seo';
import { useLearningProgress } from '../hooks/useLearningProgress';

export const NoteDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { bookmarkedNotes, toggleNoteBookmark } = useLearningProgress();

  const note = useMemo(
    () => notesData.find((n) => n.slug === slug) || notesData[0],
    [slug]
  );

  const headings = useMemo(() => extractHeadings(note.content), [note.content]);
  const isBookmarked = bookmarkedNotes.includes(note.slug);

  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      <SEOHead
        title={`${note.title} — Study Note`}
        description={stripMarkdownForSchema(note.summary)}
        ogType="article"
        keywords={[note.title, getCategoryLabel(note.category), 'VLSI cheat sheet', 'Verilog study note']}
        structuredData={[
          buildBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Study Notes', path: '/notes' },
            { name: note.title, path: `/notes/${note.slug}` },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'TechArticle',
            headline: note.title,
            description: stripMarkdownForSchema(note.summary),
            url: `${siteConfig.url}/notes/${note.slug}`,
            isAccessibleForFree: true,
            proficiencyLevel: 'Beginner to Advanced',
            author: { '@type': 'Organization', name: siteConfig.name, url: siteConfig.url },
            publisher: { '@type': 'Organization', name: siteConfig.name, url: siteConfig.url },
            about: getCategoryLabel(note.category),
          },
        ]}
      />

      <section className="no-print py-8 bg-surface border-b border-edge">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <Link
            to="/notes"
            className="inline-flex items-center gap-1.5 text-xs font-mono text-ink-muted hover:text-accent transition-colors duration-150"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to All Notes</span>
          </Link>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold bg-signal-soft text-signal border border-signal-edge">
                  {getCategoryLabel(note.category)}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-mono text-ink-muted">
                  <Clock className="w-3.5 h-3.5 text-accent" />
                  {note.readTime} · {note.updatedAt}
                </span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold text-ink">{note.title}</h1>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => toggleNoteBookmark(note.slug)}
                aria-label={isBookmarked ? 'Remove note bookmark' : 'Bookmark this note'}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition-colors duration-150 whitespace-nowrap ${
                  isBookmarked
                    ? 'bg-accent text-accent-ink border-accent'
                    : 'bg-elevated hover:bg-primary text-ink border-edge'
                }`}
              >
                <Bookmark className="w-4 h-4" />
                <span>{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
              </button>

              <button
                type="button"
                onClick={handlePrint}
                aria-label="Print or Save Note as PDF"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-accent hover:bg-accent-hover text-accent-ink transition-colors duration-150 whitespace-nowrap"
              >
                <Printer className="w-4 h-4" />
                <span>Print / Save as PDF</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="py-10 bg-primary min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Table of Contents */}
          <aside className="no-print lg:col-span-3 lg:sticky lg:top-24 space-y-4">
            <div className="p-5 rounded-2xl border border-edge bg-surface space-y-3">
              <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-ink-muted flex items-center gap-2">
                <List className="w-4 h-4 text-accent" />
                <span>On This Note</span>
              </h2>
              <nav className="space-y-1.5" aria-label="Note sections">
                {headings.map((h) => (
                  <a
                    key={h.id}
                    href={`#${h.id}`}
                    className={`block text-xs hover:text-accent transition-colors duration-150 ${
                      h.level === 3 ? 'pl-3 text-ink-muted' : 'font-semibold text-ink-secondary'
                    }`}
                  >
                    <InlineMarkdown text={h.text} />
                  </a>
                ))}
              </nav>
            </div>
          </aside>

          {/* Printable Article Body */}
          <article className="print-container lg:col-span-9 p-6 sm:p-10 rounded-2xl border border-edge bg-surface space-y-6">
            {/* Print-only header */}
            <div className="hidden print:block border-b border-gray-300 pb-4 mb-4">
              <div className="text-xs font-mono uppercase">verilog.code Technical Study Sheet</div>
              <p className="text-2xl font-bold mt-1">{note.title}</p>
            </div>

            <div className="p-5 rounded-xl bg-accent-soft border border-accent-edge space-y-2">
              <div className="text-xs font-mono font-bold uppercase tracking-wider text-accent flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>Key Takeaways</span>
              </div>
              <ul className="space-y-1.5 text-sm text-ink">
                {note.keyTakeaways.map((kt, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="font-mono font-bold text-accent">•</span>
                    <span>
                      <InlineMarkdown text={kt} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <MarkdownRenderer content={note.content} />
          </article>
        </div>
      </div>
    </>
  );
};

export default NoteDetailPage;
