import React from 'react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  light?: boolean;
}

export function LogoIcon({ className = '', size = 'md' }: { className?: string; size?: 'sm' | 'md' | 'lg' | 'xl' }) {
  const sizeClasses = {
    sm: 'w-6 h-6',
    md: 'w-10 h-10',
    lg: 'w-16 h-16',
    xl: 'w-24 h-24',
  };

  return (
    <svg
      viewBox="0 0 120 120"
      className={`${sizeClasses[size]} ${className}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Background radial gradient to give a subtle high-end look */}
      <defs>
        <linearGradient id="logoBlue" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0a3d62" />
          <stop offset="100%" stopColor="#0f4c81" />
        </linearGradient>
        <linearGradient id="logoTeal" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00b4d8" />
          <stop offset="100%" stopColor="#0d9488" />
        </linearGradient>
        <linearGradient id="orbitGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0a3d62" />
          <stop offset="50%" stopColor="#0d9488" />
          <stop offset="100%" stopColor="#00b4d8" />
        </linearGradient>
      </defs>

      {/* Outer Sweeping Orbit Ring */}
      <path
        d="M 25 75 C 10 50, 40 20, 75 25 C 100 28, 115 55, 100 80 C 88 100, 50 115, 25 100 C 15 94, 12 85, 18 78"
        stroke="url(#orbitGrad)"
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
      />

      {/* Inner circular frame */}
      <path
        d="M 32 60 A 26 26 0 1 1 88 60 A 26 26 0 1 1 32 60"
        stroke="url(#logoBlue)"
        strokeWidth="2.5"
        strokeDasharray="130 30"
        strokeLinecap="round"
        fill="none"
      />

      {/* Integrated Gear on the Orbit Ring (Right side) */}
      <g transform="translate(88, 55)">
        <circle cx="0" cy="0" r="8" fill="#0d9488" />
        <circle cx="0" cy="0" r="3.5" fill="#ffffff" />
        {/* Gear Teeth */}
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
          <path
            key={angle}
            d="M -2.5 -8 L 2.5 -8 L 1.5 -10 L -1.5 -10 Z"
            fill="#0d9488"
            transform={`rotate(${angle})`}
          />
        ))}
      </g>

      {/* Decorative Planetary Dots (Left side) */}
      <circle cx="36" cy="45" r="2.5" fill="#00b4d8" />
      <circle cx="32" cy="52" r="3.5" fill="#0a3d62" />
      <circle cx="34" cy="62" r="2" fill="#0d9488" />

      {/* Central Elements: Graduation Cap, Open Book, and Pen Nib */}
      <g transform="translate(10, 8)">
        {/* Open Book Pages */}
        {/* Left Page */}
        <path
          d="M 50 55 C 40 51, 30 53, 24 57 L 24 37 C 30 33, 40 31, 50 35 Z"
          fill="#00b4d8"
          opacity="0.15"
        />
        <path
          d="M 50 55 C 40 51, 30 53, 24 57 L 24 37 C 30 33, 40 31, 50 35"
          stroke="url(#logoTeal)"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />

        {/* Right Page */}
        <path
          d="M 50 55 C 60 51, 70 53, 76 57 L 76 37 C 70 33, 60 31, 50 35 Z"
          fill="#00b4d8"
          opacity="0.15"
        />
        <path
          d="M 50 55 C 60 51, 70 53, 76 57 L 76 37 C 70 33, 60 31, 50 35"
          stroke="url(#logoTeal)"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />

        {/* Central Fountain Pen Nib & Mortarboard Cap Combination */}
        {/* 1. Graduation Cap Top (Mortarboard Diamond) */}
        <path
          d="M 50 14 L 68 22 L 50 30 L 32 22 Z"
          fill="url(#logoTeal)"
        />
        {/* Tassel */}
        <path
          d="M 32 22 L 28 28 L 28 34"
          stroke="#00b4d8"
          strokeWidth="1.5"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="28" cy="34" r="1.5" fill="#00b4d8" />

        {/* Cap Base / Neck of Pen Nib */}
        <path
          d="M 44 27 L 44 34 L 56 34 L 56 27 Z"
          fill="url(#logoBlue)"
        />

        {/* 2. Pen Nib Body */}
        <path
          d="M 44 34 C 44 34, 40 40, 40 48 L 50 63 L 60 48 C 60 40, 56 34, 56 34 Z"
          fill="url(#logoBlue)"
        />
        
        {/* Highlight details on Pen Nib */}
        <path
          d="M 40 48 L 50 63 L 50 34"
          stroke="#ffffff"
          strokeWidth="1.2"
          opacity="0.3"
          fill="none"
        />

        {/* Breather Hole and Slit */}
        <circle cx="50" cy="45" r="2.5" fill="#ffffff" />
        <line x1="50" y1="47.5" x2="50" y2="61" stroke="#ffffff" strokeWidth="1.5" />
      </g>
    </svg>
  );
}

export default function Logo({ className = '', size = 'md', showText = true, light = false }: LogoProps) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <LogoIcon size={size} />
      
      {showText && (
        <div className="flex flex-col select-none">
          <div className="flex items-baseline font-sans text-xl tracking-tight leading-none">
            <span className={`font-extrabold ${light ? 'text-white' : 'text-slate-900'}`}>Omni</span>
            <span className={`font-semibold ${light ? 'text-cyan-300' : 'text-teal-600'}`}>Academia</span>
          </div>
          <span className={`text-[10px] font-medium tracking-wide mt-0.5 leading-none ${light ? 'text-slate-300' : 'text-slate-500'}`}>
            Smart Management. Modern Teaching.
          </span>
        </div>
      )}
    </div>
  );
}
