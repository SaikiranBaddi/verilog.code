import React, { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Instagram, Menu, Moon, Search, Sun, Youtube } from 'lucide-react';
import ChipLogo from '../common/ChipLogo';
import MobileMenu from './MobileMenu';
import SearchModal from '../common/SearchModal';
import { useTheme } from '../../context/ThemeContext';
import { siteConfig } from '../../config/site';

const NAV_LINKS = [
  { name: 'Courses', path: '/courses' },
  { name: 'Bug Hunt', path: '/bug-hunt' },
  { name: 'Notes', path: '/notes' },
  { name: 'MCQs', path: '/mcqs' },
  { name: 'Projects', path: '/projects' },
  { name: 'Interview Prep', path: '/interview' },
];

export const Navbar: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const handleShortcut = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-primary/90 border-b border-edge transition-colors duration-150">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          {/* Left: Chip Brand Logo */}
          <Link to="/" className="shrink-0" aria-label="verilog.code Home">
            <ChipLogo size="md" />
          </Link>

          {/* Center: Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                className={({ isActive }) =>
                  `px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors duration-150 ${
                    isActive
                      ? 'bg-accent-soft text-accent border border-accent-edge font-semibold'
                      : 'text-ink-secondary hover:text-ink hover:bg-elevated border border-transparent'
                  }`
                }
              >
                {link.name}
              </NavLink>
            ))}
          </nav>

          {/* Right Controls: Search, Theme Toggle, Social Icons, Mobile Drawer */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Open global search (Ctrl+K)"
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-surface hover:bg-elevated text-ink-secondary hover:text-ink border border-edge text-xs transition-colors duration-150 whitespace-nowrap"
            >
              <Search className="w-3.5 h-3.5 text-accent" />
              <span className="hidden sm:inline font-medium">Search</span>
              <kbd className="hidden md:inline-block px-1.5 py-0.5 text-[10px] font-mono rounded bg-elevated border border-edge text-ink-muted">
                Ctrl+K
              </kbd>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'Engineering Notebook Light' : 'Silicon Lab Dark'} theme`}
              className="p-2 rounded-xl bg-surface hover:bg-elevated text-ink-secondary hover:text-ink border border-edge transition-colors duration-150"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-accent" />
              ) : (
                <Moon className="w-4 h-4 text-ink" />
              )}
            </button>

            <a
              href={siteConfig.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Follow @verilog.code on Instagram"
              className="hidden sm:inline-flex p-2 rounded-xl bg-surface hover:bg-elevated text-ink-secondary hover:text-accent border border-edge transition-colors duration-150"
            >
              <Instagram className="w-4 h-4" />
            </a>

            <a
              href={siteConfig.youtube}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Subscribe to verilog.code on YouTube"
              className="hidden sm:inline-flex p-2 rounded-xl bg-surface hover:bg-elevated text-ink-secondary hover:text-signal border border-edge transition-colors duration-150"
            >
              <Youtube className="w-4 h-4" />
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open mobile navigation menu"
              className="lg:hidden p-2 rounded-xl bg-surface hover:bg-elevated text-ink border border-edge transition-colors duration-150"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <MobileMenu isOpen={mobileOpen} onClose={() => setMobileOpen(false)} navLinks={NAV_LINKS} />
      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
};

export default Navbar;
