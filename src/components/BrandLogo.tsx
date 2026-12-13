import React from 'react';
import { BUSINESS_CONFIG } from '../config/business';

interface BrandLogoProps {
  variant?: 'dark' | 'light';
}

export function BrandLogo({ variant = 'dark' }: BrandLogoProps) {
  const textColor = variant === 'light' ? 'text-white' : 'text-[#174D36]';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        width="36"
        height="36"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Roof & House */}
        <path
          d="M32 10L10 28h7v21h30V28h7L32 10z"
          stroke={variant === 'light' ? '#FFFFFF' : '#174D36'}
          strokeWidth="4.2"
          strokeLinejoin="round"
        />
        {/* Heart */}
        <path
          d="M32 41s-9-5.5-9-11.8c0-3 2.3-5.3 5.2-5.3 1.7 0 3.2.8 3.8 2.1.6-1.3 2.1-2.1 3.8-2.1 2.9 0 5.2 2.3 5.2 5.3 0 6.3-9 11.8-9 11.8z"
          fill="#F5B928"
        />
        {/* Supportive hands arc */}
        <path
          d="M15 47c4.5 5 10.5 7.5 17 7.5s12.5-2.5 17-7.5"
          stroke="#2E8B57"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>
      <span className={`font-display text-lg font-bold tracking-tight ${textColor}`}>
        {BUSINESS_CONFIG.name}
      </span>
    </span>
  );
}
