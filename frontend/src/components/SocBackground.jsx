import React from 'react';

/**
 * Lightweight, pointer-events-none enterprise SOC background.
 * Uses pure CSS-animated SVG telemetry paths and a subtle radar grid;
 * automatically freezes under prefers-reduced-motion.
 */
export default function SocBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#060a12]"
    >
      {/* Restrained top radial depth */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 45% at 50% -10%, rgba(14, 165, 233, 0.08), transparent 70%), radial-gradient(ellipse 55% 40% at 88% 12%, rgba(16, 185, 129, 0.045), transparent 65%)',
        }}
      />

      {/* Subtle tactical grid */}
      <div
        className="absolute inset-0 opacity-[0.16]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(30, 41, 59, 0.65) 1px, transparent 1px), linear-gradient(to bottom, rgba(30, 41, 59, 0.65) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          maskImage: 'radial-gradient(ellipse 85% 75% at 50% 30%, black 35%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 85% 75% at 50% 30%, black 35%, transparent 100%)',
        }}
      />

      {/* Slow drifting network topology SVG */}
      <svg
        className="absolute inset-0 h-full w-full opacity-[0.22]"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="socLinkGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.1" />
            <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0.15" />
          </linearGradient>
          <linearGradient id="socRadarGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Subtle top-right radar ring */}
        <g transform="translate(1220, 140)">
          <circle r="190" fill="none" stroke="rgba(56, 189, 248, 0.08)" strokeWidth="1" />
          <circle r="125" fill="none" stroke="rgba(56, 189, 248, 0.07)" strokeWidth="1" />
          <circle r="60" fill="none" stroke="rgba(16, 185, 129, 0.08)" strokeWidth="1" />
          <path
            d="M0,0 L190,0 A190,190 0 0,0 134,-134 Z"
            fill="url(#socRadarGrad)"
            className="soc-radar-sweep"
          />
        </g>

        {/* Network flow paths */}
        <g fill="none" stroke="url(#socLinkGrad)" strokeWidth="1.2">
          <path d="M -40 210 Q 340 130 720 230 T 1480 180" className="soc-flow-line" />
          <path
            d="M -40 520 Q 420 420 820 540 T 1480 460"
            className="soc-flow-line"
            style={{ animationDuration: '24s', animationDelay: '-6s' }}
          />
          <path
            d="M 180 -20 Q 520 340 940 310 T 1360 920"
            className="soc-flow-line"
            style={{ animationDuration: '28s', animationDelay: '-11s' }}
          />
        </g>

        {/* Restrained telemetry nodes */}
        <g>
          <circle cx="240" cy="176" r="3" fill="#38bdf8" className="soc-node-pulse" />
          <circle
            cx="720"
            cy="230"
            r="3.5"
            fill="#10b981"
            className="soc-node-pulse"
            style={{ animationDelay: '-1.8s' }}
          />
          <circle
            cx="1120"
            cy="202"
            r="3"
            fill="#38bdf8"
            className="soc-node-pulse"
            style={{ animationDelay: '-3.1s' }}
          />
          <circle
            cx="410"
            cy="474"
            r="3"
            fill="#38bdf8"
            className="soc-node-pulse"
            style={{ animationDelay: '-2.4s' }}
          />
          <circle
            cx="820"
            cy="540"
            r="3.5"
            fill="#10b981"
            className="soc-node-pulse"
            style={{ animationDelay: '-4.2s' }}
          />
          <circle
            cx="940"
            cy="310"
            r="3"
            fill="#38bdf8"
            className="soc-node-pulse"
            style={{ animationDelay: '-0.9s' }}
          />
        </g>
      </svg>
    </div>
  );
}
