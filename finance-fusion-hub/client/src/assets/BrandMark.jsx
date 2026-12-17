import React from 'react';

export function BrandMark({ size = 34, variant = 'light' }) {
  const bg = variant === 'light' ? '#DCE7DD' : '#173F35';
  const stroke = variant === 'light' ? '#173F35' : '#F7F5EF';
  const accent = '#E47B50';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect width="36" height="36" rx="8" fill={bg} />
      <path
        d="M10 24V12H21"
        stroke={stroke}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 18H19"
        stroke={stroke}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="24.5" cy="22.5" r="3.5" fill={accent} />
    </svg>
  );
}
