"use client"

import * as React from "react"

/**
 * Energetic flat-vector fitness & nutrition illustration inspired by
 * gradient-fitness-app-template (10085937.jpg & 10082482.jpg).
 */
export function HeroNutritionIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 260 150"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Background sun & organic shapes */}
      <circle cx="48" cy="42" r="22" fill="#FFE031" opacity="0.92" />
      <path
        d="M28 134C24 106 42 86 58 98C70 107 62 128 54 138H28V134Z"
        fill="#7ED321"
      />
      <path
        d="M196 138C194 112 212 92 228 104C240 113 234 130 226 138H196Z"
        fill="#B4EC51"
      />

      {/* Dynamic motion ribbons */}
      <path
        d="M36 92C74 72 118 112 168 84C190 71 214 78 228 92"
        stroke="#FFE031"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <path
        d="M52 108C92 94 138 118 192 98"
        stroke="#FFFFFF"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.7"
      />

      {/* Stylized active figure */}
      {/* Back leg */}
      <path
        d="M116 94L92 122L80 124"
        stroke="#111111"
        strokeWidth="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Front leg */}
      <path
        d="M132 94L154 114L146 132"
        stroke="#1D63ED"
        strokeWidth="11"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Torso (cobalt blue jersey) */}
      <path
        d="M112 56C118 48 136 48 142 58L146 92C146 97 139 100 132 100H116C110 100 106 94 108 88L112 56Z"
        fill="#0099FF"
      />
      {/* Arms */}
      <path
        d="M114 60L90 72L96 84"
        stroke="#FFD5B8"
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M140 60L166 66L174 54"
        stroke="#FFD5B8"
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Head & hair */}
      <circle cx="130" cy="36" r="12" fill="#FFD5B8" />
      <path
        d="M120 34C120 24 132 20 140 26C144 29 143 35 138 37C134 32 125 32 120 34Z"
        fill="#111111"
      />

      {/* Smoothie / Shaker cup */}
      <path d="M170 46H186L183 68H173L170 46Z" fill="#FFFFFF" />
      <rect x="168" y="42" width="20" height="5" rx="2.5" fill="#1D63ED" />
      <path d="M178 42L183 32" stroke="#111111" strokeWidth="2.5" strokeLinecap="round" />

      {/* Confetti accents */}
      <circle cx="88" cy="34" r="4" fill="#0099FF" />
      <circle cx="206" cy="40" r="3.5" fill="#FFFFFF" />
      <polygon points="74,64 82,58 84,68" fill="#FFE031" />
      <rect
        x="198"
        y="66"
        width="10"
        height="4"
        rx="2"
        transform="rotate(-25 198 66)"
        fill="#1D63ED"
      />
    </svg>
  )
}

/**
 * Clean white-line vector water glass illustration (inspired by 10082482.jpg Screen 2).
 */
export function WaterGlassIllustration({
  percent = 65,
  label,
  className,
}: {
  percent?: number
  label?: string
  className?: string
}) {
  const clamped = Math.max(15, Math.min(92, percent))
  const fillHeight = Math.round((clamped / 100) * 64)
  const fillY = 82 - fillHeight

  return (
    <svg
      viewBox="0 0 80 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <clipPath id="nmGlassClip">
          <path d="M14 14H66L58 84H22L14 14Z" />
        </clipPath>
      </defs>
      {/* Liquid fill */}
      <g clipPath="url(#nmGlassClip)">
        <rect
          x="10"
          y={fillY}
          width="60"
          height={fillHeight + 10}
          fill="#FFFFFF"
          opacity="0.92"
        />
      </g>
      {/* Glass outline */}
      <path
        d="M14 14H66L58 84H22L14 14Z"
        stroke="#FFFFFF"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {label && (
        <text
          x="40"
          y="36"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="11"
          fontWeight="700"
          fontFamily="var(--font-sans)"
        >
          {label}
        </text>
      )}
    </svg>
  )
}
