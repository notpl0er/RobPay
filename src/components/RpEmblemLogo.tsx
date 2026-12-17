import React from 'react';

interface RpEmblemLogoProps {
  className?: string;
  size?: number;
}

export default function RpEmblemLogo({ className, size }: RpEmblemLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 200 215"
      width={size}
      height={size}
      aria-label="RobPay RP logo"
      className={className ?? 'w-11 h-12 object-contain shrink-0 drop-shadow-[0_2px_10px_rgba(180,255,0,0.25)]'}
    >
      <defs>
        <linearGradient id="rpLimeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#C2FF00" />
          <stop offset="50%" stopColor="#A8FF00" />
          <stop offset="100%" stopColor="#80EA00" />
        </linearGradient>
        <linearGradient id="rpHatRed" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FF3848" />
          <stop offset="40%" stopColor="#E51E30" />
          <stop offset="100%" stopColor="#A80D1A" />
        </linearGradient>
        <linearGradient id="rpHatHighlight" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFA4AC" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#FF3848" stopOpacity="0" />
        </linearGradient>
        <filter id="rpHatShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="4" stdDeviation="3.5" floodColor="#000000" floodOpacity="0.45" />
        </filter>
      </defs>

      {/* Slanted Lime Square */}
      <g id="rp-square">
        <polygon points="32,74 172,74 150,206 10,206" fill="url(#rpLimeGrad)" />

        {/* Holiday snow specks / micro sparkles */}
        <circle cx="42" cy="116" r="2.5" fill="#FFFFFF" opacity="0.65" />
        <circle cx="146" cy="125" r="2" fill="#FFFFFF" opacity="0.55" />
        <circle cx="118" cy="182" r="3" fill="#FFFFFF" opacity="0.5" />
        <circle cx="32" cy="176" r="2" fill="#FFFFFF" opacity="0.45" />
        <circle cx="132" cy="168" r="2.5" fill="#FFFFFF" opacity="0.4" />
        <circle cx="78" cy="194" r="1.8" fill="#FFFFFF" opacity="0.55" />
      </g>

      {/* RP Monogram in bold tactical gaming style */}
      <g id="rp-monogram" transform="skewX(-9)">
        <text
          x="105"
          y="172"
          textAnchor="middle"
          fontFamily="'Oswald', 'Impact', 'Arial Black', sans-serif"
          fontWeight="900"
          fontStyle="italic"
          fontSize="94"
          fill="#0C0E12"
          letterSpacing="-3"
        >
          RP
        </text>
      </g>

      {/* Festive Santa Hat covering the entire top of the square (x=20 to x=184) */}
      <g id="rp-santa-hat" filter="url(#rpHatShadow)">
        {/* Main Red Cap Body */}
        <path
          d="M 28 72 
             C 26 40, 56 10, 98 8 
             C 130 6, 160 22, 170 48 
             C 176 64, 186 72, 196 82 
             C 198 85, 194 90, 188 88 
             C 178 84, 170 74, 166 68 
             C 164 62, 162 68, 160 72 
             Z"
          fill="url(#rpHatRed)"
        />

        {/* Cap 3D highlight on crown */}
        <path
          d="M 112 10 
             C 140 18, 160 38, 168 62 
             C 162 52, 150 36, 130 24 
             Z"
          fill="url(#rpHatHighlight)"
        />

        {/* Shadow under right drooping fold */}
        <path
          d="M 166 66 
             C 172 74, 182 82, 194 84 
             C 188 87, 178 82, 168 70 
             Z"
          fill="#7B0712"
        />

        {/* Fluffy White Pompom at the drooping tip */}
        <circle cx="194" cy="86" r="14" fill="#F8FAFC" />
        <circle cx="196" cy="88" r="11" fill="#E2E8F0" opacity="0.6" />
        <circle cx="192" cy="84" r="8" fill="#FFFFFF" />

        {/* Fluffy White Fur Trim spanning the ENTIRE top edge of the square (from x=20 to x=184) */}
        {/* Trim base shadow on lime square */}
        <path
          d="M 24 74 Q 102 78 180 74 C 186 80, 178 86, 172 85 Q 102 88 32 85 C 24 85, 20 80, 24 74 Z"
          fill="#A0AEC0"
          opacity="0.4"
        />

        {/* Scalloped fluffy white trim brim */}
        <path
          d="M 20 74 
             C 18 64, 36 61, 48 63 
             C 58 59, 78 58, 92 59 
             C 108 57, 126 58, 140 60 
             C 152 58, 170 60, 180 64 
             C 190 68, 188 80, 180 83 
             C 170 86, 154 85, 140 84 
             C 124 86, 104 86, 92 85 
             C 76 86, 56 86, 44 84 
             C 30 83, 20 81, 20 74 Z"
          fill="#FFFFFF"
        />

        {/* Fluffy snow highlights across the brim */}
        <ellipse cx="38" cy="72" rx="12" ry="5.5" fill="#F1F5F9" />
        <ellipse cx="72" cy="71" rx="15" ry="6.5" fill="#F8FAFC" />
        <ellipse cx="108" cy="70" rx="17" ry="7" fill="#FFFFFF" />
        <ellipse cx="144" cy="71" rx="16" ry="6.5" fill="#F8FAFC" />
        <ellipse cx="172" cy="73" rx="12" ry="5.5" fill="#F1F5F9" />
      </g>
    </svg>
  );
}
