import React from 'react';
import { NavLink } from 'react-router-dom';
import { Instagram, X, Youtube } from 'lucide-react';
import ChipLogo from '../common/ChipLogo';
import { siteConfig } from '../../config/site';

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  navLinks: { name: string; path: string }[];
}

export const MobileMenu: React.FC<MobileMenuProps> = ({ isOpen, onClose, navLinks }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Mobile menu">
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      <div className="fixed inset-y-0 right-0 w-full max-w-xs bg-surface border-l border-edge shadow-2xl flex flex-col justify-between p-6 z-10">
        <div>
          <div className="flex items-center justify-between pb-5 border-b border-edge">
            <ChipLogo size="sm" />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close mobile menu"
              className="p-2 rounded-xl text-ink-muted hover:text-ink hover:bg-elevated transition-colors duration-150"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="mt-5 space-y-1.5" aria-label="Mobile navigation links">
            {navLinks.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `block px-4 py-2.5 rounded-xl font-medium text-sm transition-colors duration-150 ${
                    isActive
                      ? 'bg-accent-soft text-accent border border-accent-edge font-semibold'
                      : 'text-ink-secondary hover:text-ink hover:bg-elevated border border-transparent'
                  }`
                }
              >
                {item.name}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="pt-5 border-t border-edge space-y-2.5">
          <a
            href={siteConfig.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-xs bg-accent hover:bg-accent-hover text-accent-ink transition-colors duration-150 whitespace-nowrap"
          >
            <Instagram className="w-4 h-4" />
            <span>Follow {siteConfig.instagramHandle}</span>
          </a>
          <a
            href={siteConfig.youtube}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-xs bg-elevated hover:bg-surface text-ink border border-edge transition-colors duration-150 whitespace-nowrap"
          >
            <Youtube className="w-4 h-4 text-signal" />
            <span>YouTube Channel</span>
          </a>
        </div>
      </div>
    </div>
  );
};

export default MobileMenu;
