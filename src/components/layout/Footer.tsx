import React from 'react';
import { Link } from 'react-router-dom';
import { Github, Instagram, Youtube } from 'lucide-react';
import ChipLogo from '../common/ChipLogo';
import { siteConfig } from '../../config/site';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full bg-surface text-ink-secondary border-t border-edge pt-14 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-10 border-b border-edge">
          {/* Col 1: Brand + Mission */}
          <div className="space-y-4">
            <ChipLogo size="md" />
            <p className="text-sm text-ink-secondary leading-relaxed">
              {siteConfig.description}
            </p>
            <p className="text-xs font-mono text-ink-muted">
              100% Free Forever · Built for ECE students &amp; silicon freshers.
            </p>
          </div>

          {/* Col 2: Learn */}
          <div>
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-ink mb-4">
              Learn
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/courses" className="hover:text-accent transition-colors duration-150">All Courses</Link></li>
              <li><Link to="/bug-hunt" className="hover:text-accent transition-colors duration-150">RTL Bug Hunt</Link></li>
              <li><Link to="/notes" className="hover:text-accent transition-colors duration-150">Study Notes</Link></li>
              <li><Link to="/mcqs" className="hover:text-accent transition-colors duration-150">Interactive MCQs</Link></li>
              <li><Link to="/projects" className="hover:text-accent transition-colors duration-150">RTL &amp; FPGA Projects</Link></li>
              <li><Link to="/interview" className="hover:text-accent transition-colors duration-150">Interview Prep</Link></li>
            </ul>
          </div>

          {/* Col 3: Community */}
          <div>
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-ink mb-4">
              Community
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href={siteConfig.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-accent transition-colors duration-150"
                >
                  <Instagram className="w-4 h-4 text-accent" />
                  <span>Instagram ({siteConfig.instagramHandle})</span>
                </a>
              </li>
              <li>
                <a
                  href={siteConfig.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-signal transition-colors duration-150"
                >
                  <Youtube className="w-4 h-4 text-signal" />
                  <span>YouTube ({siteConfig.youtubeHandle})</span>
                </a>
              </li>
              <li>
                <a
                  href={siteConfig.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-ink transition-colors duration-150"
                >
                  <Github className="w-4 h-4 text-ink-muted" />
                  <span>GitHub ({siteConfig.githubHandle})</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Col 4: Website */}
          <div>
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-ink mb-4">
              Website
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/about" className="hover:text-accent transition-colors duration-150">About Mission</Link></li>
              <li><Link to="/contact" className="hover:text-accent transition-colors duration-150">Contact Us</Link></li>
              <li><Link to="/legal#privacy" className="hover:text-accent transition-colors duration-150">Privacy Policy</Link></li>
              <li><Link to="/legal#terms" className="hover:text-accent transition-colors duration-150">Terms of Use</Link></li>
              <li><Link to="/legal#disclaimer" className="hover:text-accent transition-colors duration-150">Disclaimer</Link></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-ink-muted">
          <p>
            © {siteConfig.year} <span className="font-semibold text-ink">verilog.code</span>. Open Educational Hardware Resource.
          </p>
          <p>Silicon Lab Dark &amp; Engineering Notebook Light</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
