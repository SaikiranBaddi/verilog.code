import React from 'react';
import { siteConfig } from '../../config/site';

interface ChipLogoProps {
  size?: 'sm' | 'md' | 'lg';
}

export const ChipLogo: React.FC<ChipLogoProps> = ({ size = 'md' }) => {
  const dims = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-12 h-12' : 'w-9 h-9';
  const textSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className={`${dims} rounded-full bg-black border border-edge-strong overflow-hidden flex items-center justify-center shrink-0 shadow-sm`}
      >
        <img
          src={siteConfig.logo}
          alt={`${siteConfig.name} logo`}
          className="w-full h-full object-cover"
          onError={(e) => {
            const img = e.currentTarget;
            if (!img.dataset.fallbackApplied) {
              img.dataset.fallbackApplied = '1';
              img.src = siteConfig.logoFallback;
            }
          }}
        />
      </span>
      <span className={`font-mono font-bold tracking-tight text-ink ${textSize}`}>
        verilog<span className="text-accent">.code</span>
      </span>
    </span>
  );
};

export default ChipLogo;
