import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Bookmark, Clock, FileText, Filter, Search, X } from 'lucide-react';
import SEOHead from '../components/common/SEOHead';
import { InlineMarkdown } from '../components/common/MarkdownRenderer';
import { notesData } from '../data/notesData';
import { siteConfig } from '../config/site';
import { buildBreadcrumbSchema } from '../utils/seo';
import {
  CATEGORIES,
  getCategoryLabel,
  isValidCategorySlug,
  type CategorySlug,
} from '../data/taxonomy';
import { useLearningProgress } from '../hooks/useLearningProgress';

export const NotesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState('');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);

  const { bookmarkedNotes, toggleNoteBookmark } = useLearningProgress();

  const rawCat = searchParams.get('category');
  const selectedCategory: CategorySlug | 'all' = isValidCategorySlug(rawCat) ? rawCat : 'all';

  const noteCategories = useMemo(() => {
    const present = new Set(notesData.map((n) => n.category));
    return CATEGORIES.filter((c) => present.has(c.slug));
  }, []);

  const setCategory = (slug: CategorySlug | 'all') => {
    const next = new URLSearchParams(searchParams);
    if (slug === 'all') next.delete('category');
    else next.set('category', slug);
    setSearchParams(next);
  };

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return notesData.filter((note) => {
      const catOk = selectedCategory === 'all' || note.category === selectedCategory;
      const bmOk = !bookmarkedOnly || bookmarkedNotes.includes(note.slug);
      const qOk =
        !q ||
        note.title.toLowerCase().includes(q) ||
        note.summary.toLowerCase().includes(q) ||
        note.content.toLowerCase().includes(q);
      return catOk && bmOk && qOk;
    });
  }, [selectedCategory, bookmarkedOnly, bookmarkedNotes, searchQuery]);

  return (
    <>
      <SEOHead
        title="VLSI & Verilog Technical Study Notes & Cheat Sheets"
        description="Printable cheat sheets and technical notes covering blocking vs non-blocking, Setup/Hold STA formulas, Async FIFO CDC, CMOS VTC, SVA, and Vivado XDC."
        keywords={['Verilog cheat sheet', 'Setup Hold STA formula', 'Async FIFO CDC notes', 'CMOS inverter VTC', 'SVA assertions reference']}
        structuredData={[
          buildBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Study Notes', path: '/notes' },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: 'VLSI & Verilog Study Notes',
            url: `${siteConfig.url}/notes`,
            mainEntity: {
              '@type': 'ItemList',
              itemListElement: notesData.map((n, idx) => ({
                '@type': 'ListItem',
                position: idx + 1,
                name: n.title,
                url: `${siteConfig.url}/notes/${n.slug}`,
              })),
            },
          },
        ]}
      />

      <section className="py-10 bg-surface border-b border-edge">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-accent mb-2">
              <FileText className="w-4 h-4" />
              <span>Reference Library · Print-Ready PDF Notes</span>
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-ink">
              Engineering Study Notes &amp; Cheat Sheets
            </h1>
            <p className="text-sm sm:text-base text-ink-secondary mt-2">
              Deep technical handouts with truth tables, equations, and syntax-highlighted RTL templates. Bookmark favorites or print cleanly as PDF.
            </p>
          </div>
          <div className="px-4 py-2 rounded-xl bg-primary border border-edge text-xs font-mono text-ink-muted shrink-0">
            Bookmarked: <span className="text-accent font-bold">{bookmarkedNotes.length}</span> / {notesData.length}
          </div>
        </div>
      </section>

      <div className="py-10 bg-primary min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Filter Bar */}
          <div className="p-5 rounded-2xl border border-edge bg-surface space-y-4">
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search formulas, keywords, SRAM, Setup Time, Gray code..."
                  aria-label="Search study notes"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-primary border border-edge focus:border-accent focus:outline-none text-sm text-ink placeholder:text-ink-muted"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear note search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setBookmarkedOnly((p) => !p)}
                aria-label="Toggle bookmarked notes only"
                className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition-colors duration-150 whitespace-nowrap ${
                  bookmarkedOnly
                    ? 'bg-accent text-accent-ink border-accent'
                    : 'bg-elevated text-ink-secondary hover:text-ink border-edge'
                }`}
              >
                <Bookmark className="w-4 h-4" />
                <span>Bookmarked ({bookmarkedNotes.length})</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-edge">
              <span className="inline-flex items-center gap-1 text-xs font-mono text-ink-muted mr-1">
                <Filter className="w-3.5 h-3.5" /> Topic:
              </span>
              <button
                type="button"
                onClick={() => setCategory('all')}
                aria-label="Show all study note topics"
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors duration-150 ${
                  selectedCategory === 'all'
                    ? 'bg-accent text-accent-ink'
                    : 'bg-elevated text-ink-secondary hover:text-ink border border-edge'
                }`}
              >
                All ({notesData.length})
              </button>
              {noteCategories.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => setCategory(cat.slug)}
                  aria-label={`Filter study notes by ${cat.label}`}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors duration-150 ${
                    selectedCategory === cat.slug
                      ? 'bg-accent text-accent-ink'
                      : 'bg-elevated text-ink-secondary hover:text-ink border border-edge'
                  }`}
                >
                  {cat.shortLabel}
                </button>
              ))}
            </div>
          </div>

          {/* Notes Grid */}
          {filteredNotes.length === 0 ? (
            <div className="p-12 rounded-2xl border border-edge bg-surface text-center space-y-3">
              <FileText className="w-10 h-10 text-ink-muted mx-auto" />
              <h2 className="text-lg font-bold text-ink">No matching study notes</h2>
              <button
                type="button"
                onClick={() => {
                  setCategory('all');
                  setBookmarkedOnly(false);
                  setSearchQuery('');
                }}
                aria-label="Reset note filters"
                className="px-4 py-2 rounded-xl text-xs font-bold bg-accent text-accent-ink"
              >
                Show All Notes
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredNotes.map((note) => {
                const isBookmarked = bookmarkedNotes.includes(note.slug);
                return (
                  <article
                    key={note.slug}
                    className="flex flex-col justify-between p-6 rounded-2xl border border-edge bg-surface"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="px-2.5 py-0.5 rounded-md text-[11px] font-mono font-semibold bg-signal-soft text-signal border border-signal-edge">
                          {getCategoryLabel(note.category)}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleNoteBookmark(note.slug)}
                          aria-label={`${isBookmarked ? 'Remove bookmark from' : 'Bookmark'} ${note.title}`}
                          className={`p-1.5 rounded-lg border transition-colors duration-150 ${
                            isBookmarked
                              ? 'bg-accent-soft text-accent border-accent-edge'
                              : 'bg-elevated text-ink-muted hover:text-ink border-edge'
                          }`}
                        >
                          <Bookmark className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <h3 className="text-lg font-bold text-ink leading-snug mb-2">
                        <Link
                          to={`/notes/${note.slug}`}
                          className="hover:text-accent transition-colors duration-150"
                        >
                          {note.title}
                        </Link>
                      </h3>

                      <p className="text-sm text-ink-secondary leading-relaxed mb-5 line-clamp-3">
                        <InlineMarkdown text={note.summary} />
                      </p>
                    </div>

                    <div className="pt-4 border-t border-edge flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-1 text-xs font-mono text-ink-muted">
                        <Clock className="w-3.5 h-3.5 text-accent" />
                        {note.readTime}
                      </span>

                      <Link
                        to={`/notes/${note.slug}`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-elevated hover:bg-accent text-ink hover:text-accent-ink border border-edge hover:border-accent transition-colors duration-150 whitespace-nowrap"
                      >
                        <span>Read Note</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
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

export default NotesPage;
