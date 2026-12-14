import { useId } from 'react';

interface BrandLogoProps {
  height?: number;
}

export function BrandLogo({ height = 32 }: BrandLogoProps) {
  const uid = useId();
  const mainGradId = `dengi-gradient-${uid}`;
  const promptGradId = `prompt-gradient-${uid}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 340 100"
      fill="none"
      height={height}
      role="img"
      aria-label="DEngi"
      style={{ display: 'block', width: 'auto' }}
    >
      <defs>
        <linearGradient id={mainGradId} x1="10" y1="10" x2="110" y2="90" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00FF88" />
          <stop offset="50%" stopColor="#00E5FF" />
          <stop offset="100%" stopColor="#8B5CF6" />
        </linearGradient>
        <linearGradient id={promptGradId} x1="20" y1="30" x2="55" y2="70" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00FF88" />
          <stop offset="100%" stopColor="#00E5FF" />
        </linearGradient>
      </defs>

      <g id="dengi-symbol">
        <rect x="16" y="14" width="14" height="14" rx="3" stroke="#00FF88" strokeWidth="4" />
        <rect x="16" y="72" width="14" height="14" rx="3" stroke="#00E5FF" strokeWidth="4" />
        <path
          d="M 38 21 H 54 C 76 21 88 34 88 50 C 88 66 76 79 54 79 H 38"
          stroke={`url(#${mainGradId})`}
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        <path
          d="M 46 31 H 53 C 68 31 76 39 76 50 C 76 61 68 69 53 69 H 46"
          stroke={`url(#${mainGradId})`}
          strokeWidth="4.5"
          strokeLinecap="round"
          opacity="0.85"
        />
        <path
          d="M 22 36 L 40 50 L 22 64"
          stroke={`url(#${promptGradId})`}
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="78" y="41" width="18" height="18" rx="4" fill="#8B5CF6" />
        <path d="M 87 45 V 55 M 82 50 H 92" stroke="#0B0F19" strokeWidth="2" strokeLinecap="round" />
      </g>

      <g id="dengi-wordmark" transform="translate(118, 69)">
        <text
          fontFamily="'Inter', 'Helvetica Neue', Arial, sans-serif"
          fontWeight="800"
          fontSize="56"
          letterSpacing="-2"
        >
          <tspan fill={`url(#${mainGradId})`}>D</tspan>
          <tspan fill="var(--text-primary)">Engi</tspan>
        </text>
      </g>
    </svg>
  );
}
