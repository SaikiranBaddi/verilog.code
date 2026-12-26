import React from 'react';

interface ChipLogoProps {
  size?: 'sm' | 'md' | 'lg';
}

export const ChipLogo: React.FC<ChipLogoProps> = ({ size = 'md' }) => {
  const dims = size === 'sm' ? 'w-7 h-7' : size === 'lg' ? 'w-10 h-10' : 'w-8 h-8';
  const textSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className={`${dims} rounded-lg bg-elevated border border-edge-strong flex items-center justify-center shrink-0`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none">
          {/* Minimal IC Chip + Square Clock Pulse Waveform */}
          <rect
            x="6"
            y="6"
            width="12"
            height="12"
            rx="2"
            stroke="currentColor"
            strokeWidth="1.6"
            className="text-ink"
          />
          <path
            d="M8.5 13.5H10.2V9.5H13.3V14.5H15.5"
            stroke="var(--accent)"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M9 3V6M15 3V6M9 18V21M15 18V21M3 9H6M3 15H6M18 9H21M18 15H21"
            stroke="var(--signal-cyan)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className={`font-mono font-bold tracking-tight text-ink ${textSize}`}>
        verilog<span className="text-accent">.code</span>
      </span>
    </span>
  );
};

export default ChipLogo;
