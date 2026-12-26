import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Bug,
  Code2,
  FileText,
  HelpCircle,
  Layers,
  Search,
  X,
} from 'lucide-react';
import { GROUP_ORDER, runGlobalSearch, type SearchGroupType } from '../../utils/searchIndex';
import { InlineMarkdown } from './MarkdownRenderer';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SUGGESTIONS = ['FSM', 'Setup Time', 'X-Optimism', 'ALU', 'Non-blocking', 'Async FIFO'];

const GROUP_ICONS: Record<SearchGroupType, React.ComponentType<{ className?: string }>> = {
  course: BookOpen,
  lesson: Layers,
  'bug-hunt': Bug,
  note: FileText,
  project: Code2,
  interview: Briefcase,
  mcq: HelpCircle,
};

export const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 20);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const groupedResults = useMemo(() => runGlobalSearch(query), [query]);
  const totalCount = useMemo(
    () => Object.values(groupedResults).reduce((sum, list) => sum + list.length, 0),
    [groupedResults]
  );

  if (!isOpen) return null;

  const handleSelect = (url: string) => {
    navigate(url);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Global resource search"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl rounded-2xl border border-edge-strong bg-surface shadow-2xl overflow-hidden flex flex-col">
        {/* Input Row */}
        <div className="flex items-center px-4 py-3.5 border-b border-edge gap-3">
          <Search className="w-5 h-5 text-accent shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search FSM, Setup Time, X-Optimism, ALU, Non-blocking..."
            aria-label="Search Verilog, VLSI, courses, notes, bug hunts, MCQs, and interviews"
            className="w-full bg-transparent text-ink placeholder:text-ink-muted focus:outline-none text-sm sm:text-base font-medium"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search query"
              className="p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-elevated transition-colors duration-150"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search dialog"
            className="px-2 py-1 text-[11px] font-mono rounded border border-edge bg-elevated text-ink-muted hover:text-ink transition-colors duration-150"
          >
            ESC
          </button>
        </div>

        {/* Results Container */}
        <div className="max-h-[65vh] overflow-y-auto p-3 sm:p-4 space-y-4">
          {!query.trim() ? (
            <div className="py-4 px-2 space-y-3">
              <div className="text-xs font-mono uppercase tracking-wider text-ink-muted">
                Quick Try Queries
              </div>
              <div className="flex flex-wrap gap-2">
                {SUGGESTIONS.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQuery(term)}
                    aria-label={`Search for ${term}`}
                    className="px-3 py-1.5 rounded-lg text-xs font-mono bg-elevated hover:bg-accent-soft text-ink-secondary hover:text-accent border border-edge hover:border-accent-edge transition-colors duration-150"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          ) : totalCount === 0 ? (
            <div className="py-10 text-center text-sm text-ink-muted">
              No VLSI or RTL resources matched <span className="font-mono text-ink">"{query}"</span>.
            </div>
          ) : (
            GROUP_ORDER.map(({ type, label }) => {
              const items = groupedResults[type];
              if (items.length === 0) return null;
              const Icon = GROUP_ICONS[type];

              return (
                <div key={type} className="space-y-1.5">
                  <div className="px-2 flex items-center gap-2 text-[11px] font-mono font-semibold uppercase tracking-wider text-ink-muted">
                    <Icon className="w-3.5 h-3.5 text-signal" />
                    <span>{label}</span>
                  </div>
                  <div className="space-y-1">
                    {items.map((doc) => (
                      <button
                        key={doc.id}
                        type="button"
                        onClick={() => handleSelect(doc.url)}
                        aria-label={`Open ${doc.title}`}
                        className="w-full text-left flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl hover:bg-elevated border border-transparent hover:border-edge transition-colors duration-150 group"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-ink group-hover:text-accent truncate transition-colors duration-150">
                            <InlineMarkdown text={doc.title} />
                          </div>
                          <div className="text-xs text-ink-muted truncate font-mono mt-0.5">
                            {doc.subtitle}
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-ink-muted group-hover:text-accent shrink-0 transition-colors duration-150" />
                      </button>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchModal;
