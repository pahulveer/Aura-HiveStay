import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  showWordmark = true,
}) => {
  const emblemSize = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-12 w-12' : 'h-10 w-10';
  const textSize =
    size === 'sm' ? 'text-sm tracking-[0.22em]' : size === 'lg' ? 'text-lg tracking-[0.26em]' : 'text-base tracking-[0.24em]';

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <svg
        viewBox="0 0 64 64"
        className={`${emblemSize} shrink-0 drop-shadow-[0_2px_10px_rgba(226,180,92,0.2)]`}
        aria-label="Aura Hive Stay Emblem"
      >
        {/* Warm Cream Circular Badge */}
        <circle cx="32" cy="32" r="30" fill="#F5F0E6" stroke="#E2B45C" strokeWidth="2" />
        <circle cx="32" cy="32" r="26.5" fill="none" stroke="#0B1120" strokeWidth="0.75" strokeOpacity="0.2" />

        {/* Dark Navy Roof */}
        <path
          d="M15 28 L32 15 L49 28"
          fill="none"
          stroke="#0B1120"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M41 18.5 V14 H44.5 V21" fill="#0B1120" />

        {/* AH Monogram: A in Navy, H in Gold */}
        <text
          x="18.5"
          y="43"
          fill="#0B1120"
          fontSize="20"
          fontWeight="800"
          fontFamily="Plus Jakarta Sans, sans-serif"
          letterSpacing="-1"
        >
          A
        </text>
        <text
          x="31.5"
          y="43"
          fill="#C9963B"
          fontSize="20"
          fontWeight="800"
          fontFamily="Plus Jakarta Sans, sans-serif"
          letterSpacing="-1"
        >
          H
        </text>

        {/* Olive Leaf Accent */}
        <path
          d="M46 47 C46 41, 51 37, 54 36 C53 41, 50 46, 46 47 Z"
          fill="#34D399"
          fillOpacity="0.88"
        />
        <path
          d="M46 47 C43 44, 41 40, 41 37 C44 39, 46 43, 46 47 Z"
          fill="#0B1120"
          fillOpacity="0.75"
        />
      </svg>

      {showWordmark && (
        <div className="flex flex-col leading-none">
          <span className={`${textSize} font-bold text-[#F5F0E6] uppercase`}>
            AURA HIVE
          </span>
          <span className="text-[10px] tracking-[0.2em] text-[#E2B45C] uppercase mt-0.5 font-medium">
            STAY • LPU
          </span>
        </div>
      )}
    </div>
  );
};
