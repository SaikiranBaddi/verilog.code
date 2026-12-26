import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BookOpen, Compass, Filter, Search, X } from 'lucide-react';
import SEOHead from '../components/common/SEOHead';
import CourseCard from '../components/common/CourseCard';
import { coursesData } from '../data/coursesData';
import { siteConfig } from '../config/site';
import { buildBreadcrumbSchema } from '../utils/seo';
import {
  CATEGORIES,
  DIFFICULTY_LEVELS,
  ROADMAP_TRACKS,
  isValidCategorySlug,
  isValidDifficultyLevel,
  isValidTrackSlug,
  type CategorySlug,
  type DifficultyLevel,
  type TrackSlug,
} from '../data/taxonomy';

export const CoursesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState('');

  // Derive filter state 1-to-1 from canonical URL query parameters
  const rawCat = searchParams.get('category');
  const rawLevel = searchParams.get('level');
  const rawTrack = searchParams.get('track');

  const selectedCategory: CategorySlug | 'all' = isValidCategorySlug(rawCat) ? rawCat : 'all';
  const selectedLevel: DifficultyLevel | 'all' = isValidDifficultyLevel(rawLevel) ? rawLevel : 'all';
  const selectedTrack: TrackSlug | 'all' = isValidTrackSlug(rawTrack) ? rawTrack : 'all';

  const updateParam = (key: 'category' | 'level' | 'track', value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value === 'all') next.delete(key);
    else next.set(key, value);
    setSearchParams(next);
  };

  const resetAllFilters = () => {
    setSearchQuery('');
    setSearchParams(new URLSearchParams());
  };

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return coursesData.filter((course) => {
      const catMatch = selectedCategory === 'all' || course.category === selectedCategory;
      const lvlMatch = selectedLevel === 'all' || course.level === selectedLevel;
      const trkMatch = selectedTrack === 'all' || course.tracks.includes(selectedTrack);
      const txtMatch =
        !q ||
        course.title.toLowerCase().includes(q) ||
        course.tagline.toLowerCase().includes(q) ||
        course.description.toLowerCase().includes(q);
      return catMatch && lvlMatch && trkMatch && txtMatch;
    });
  }, [selectedCategory, selectedLevel, selectedTrack, searchQuery]);

  return (
    <>
      <SEOHead
        title="All Engineering Courses — VLSI, Verilog, SV/UVM & FPGA"
        description="Structured curriculum across VLSI, Verilog HDL, SystemVerilog/UVM, Static Timing Analysis, and FPGA design."
        keywords={['Verilog course', 'VLSI fundamentals course', 'SystemVerilog UVM tutorial', 'FPGA design Vivado', 'Static Timing Analysis course']}
        structuredData={[
          buildBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Courses', path: '/courses' },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: 'Free VLSI & RTL Engineering Courses',
            url: `${siteConfig.url}/courses`,
            mainEntity: {
              '@type': 'ItemList',
              itemListElement: coursesData.map((c, idx) => ({
                '@type': 'ListItem',
                position: idx + 1,
                name: c.title,
                url: `${siteConfig.url}/courses/${c.slug}`,
              })),
            },
          },
        ]}
      />

      <section className="py-10 bg-surface border-b border-edge">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-accent">
            Curriculum Catalog
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-ink mt-1">
            All {coursesData.length} Free VLSI &amp; RTL Courses
          </h1>
          <p className="text-sm sm:text-base text-ink-secondary mt-2 max-w-2xl">
            Progress from CMOS transistor switches to synthesizable Verilog pipelines, SystemVerilog verification, and STA signoff — with saved lesson progress.
          </p>
        </div>
      </section>

      <div className="py-10 bg-primary min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Unified Filter Box */}
          <div className="p-5 sm:p-6 rounded-2xl border border-edge bg-surface space-y-5">
            {/* Search Box */}
            <div className="relative">
              <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search courses by protocol, topic, or keyword..."
                aria-label="Filter courses by keyword"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-primary border border-edge focus:border-accent focus:outline-none text-sm text-ink placeholder:text-ink-muted"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear course search query"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Category Slugs */}
            <div className="space-y-2 pt-2 border-t border-edge">
              <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-ink-muted flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5" /> Category
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => updateParam('category', 'all')}
                  aria-label="Filter all categories"
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors duration-150 ${
                    selectedCategory === 'all'
                      ? 'bg-accent text-accent-ink'
                      : 'bg-elevated text-ink-secondary hover:text-ink border border-edge'
                  }`}
                >
                  All Topics
                </button>
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() => updateParam('category', cat.slug)}
                    aria-label={`Filter category ${cat.label}`}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors duration-150 ${
                      selectedCategory === cat.slug
                        ? 'bg-accent text-accent-ink'
                        : 'bg-elevated text-ink-secondary hover:text-ink border border-edge'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Level + Track Filters */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2 border-t border-edge">
              <div className="space-y-2">
                <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-ink-muted">
                  Difficulty Level
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => updateParam('level', 'all')}
                    aria-label="Filter all levels"
                    className={`px-3 py-1 rounded-lg text-xs font-mono transition-colors duration-150 ${
                      selectedLevel === 'all'
                        ? 'bg-signal-soft text-signal border border-signal-edge font-semibold'
                        : 'bg-elevated text-ink-secondary hover:text-ink border border-edge'
                    }`}
                  >
                    All Levels
                  </button>
                  {DIFFICULTY_LEVELS.map((lvl) => (
                    <button
                      key={lvl.slug}
                      type="button"
                      onClick={() => updateParam('level', lvl.slug)}
                      aria-label={`Filter level ${lvl.label}`}
                      className={`px-3 py-1 rounded-lg text-xs font-mono transition-colors duration-150 ${
                        selectedLevel === lvl.slug
                          ? 'bg-signal-soft text-signal border border-signal-edge font-semibold'
                          : 'bg-elevated text-ink-secondary hover:text-ink border border-edge'
                      }`}
                    >
                      {lvl.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-ink-muted flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5" /> Career Track
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => updateParam('track', 'all')}
                    aria-label="Filter all career tracks"
                    className={`px-3 py-1 rounded-lg text-xs font-mono transition-colors duration-150 ${
                      selectedTrack === 'all'
                        ? 'bg-accent-soft text-accent border border-accent-edge font-semibold'
                        : 'bg-elevated text-ink-secondary hover:text-ink border border-edge'
                    }`}
                  >
                    All Tracks
                  </button>
                  {ROADMAP_TRACKS.map((trk) => (
                    <button
                      key={trk.slug}
                      type="button"
                      onClick={() => updateParam('track', trk.slug)}
                      aria-label={`Filter career track ${trk.title}`}
                      className={`px-3 py-1 rounded-lg text-xs font-mono transition-colors duration-150 ${
                        selectedTrack === trk.slug
                          ? 'bg-accent-soft text-accent border border-accent-edge font-semibold'
                          : 'bg-elevated text-ink-secondary hover:text-ink border border-edge'
                      }`}
                    >
                      {trk.title}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Courses Grid */}
          {filteredCourses.length === 0 ? (
            <div className="p-12 rounded-2xl border border-edge bg-surface text-center space-y-3">
              <BookOpen className="w-10 h-10 text-ink-muted mx-auto" />
              <h2 className="text-lg font-bold text-ink">No matching courses found</h2>
              <p className="text-sm text-ink-muted">
                Clear one of your active filters to view available modules.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                aria-label="Reset all course filters"
                className="px-4 py-2 rounded-xl text-xs font-bold bg-accent text-accent-ink"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCourses.map((course) => (
                <CourseCard key={course.slug} course={course} />
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default CoursesPage;
