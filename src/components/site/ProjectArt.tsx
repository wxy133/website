import { useId } from 'react';
import type { ArtStyle } from '~/data/site';

/**
 * 作品封面视觉：SVG 搭配本站的雕塑静帧，深浅主题下都保持一致质感。
 */
export default function ProjectArt({ art }: { art: ArtStyle }) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9]/g, '');
  const mono = "'JetBrains Mono Variable', ui-monospace, SFMono-Regular, Menlo, monospace";
  const sans = "'Space Grotesk Variable', ui-sans-serif, system-ui, sans-serif";

  if (art === 'orb') {
    return (
      <svg
        viewBox="0 0 800 560"
        preserveAspectRatio="xMidYMid slice"
        className="block h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`${uid}-sky`} x1="0" y1="1" x2="1" y2="0">
            <stop stopColor="#fddcd5" />
            <stop offset="0.48" stopColor="#e3d9fc" />
            <stop offset="1" stopColor="#a0b4fb" />
          </linearGradient>
        </defs>
        <rect width="800" height="560" fill={`url(#${uid}-sky)`} />
        <ellipse cx="400" cy="280" rx="374" ry="110" fill="none" stroke="#756cca" transform="rotate(-28 400 280)" />
        <g>
          <image
            href={`${import.meta.env.BASE_URL.replace(/\/$/, '')}/sculptures/knot.webp`}
            x="130"
            y="10"
            width="540"
            height="540"
          />
        </g>
        <text x="40" y="70" fill="#413899" fontFamily={mono} fontSize="15" letterSpacing="3">
          LIGHT STUDY
        </text>
        <text
          x="755"
          y="501"
          textAnchor="end"
          fill="#413899"
          fontFamily="Instrument Serif,serif"
          fontStyle="italic"
          fontSize="80"
        >
          Knot
        </text>
      </svg>
    );
  }

  if (art === 'wave') {
    return (
      <svg
        viewBox="0 0 800 560"
        preserveAspectRatio="xMidYMid slice"
        className="block h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`${uid}-sea`} x1="0" x2="0" y1="0" y2="1">
            <stop stopColor="#222a77" />
            <stop offset=".38" stopColor="#5177d9" />
            <stop offset=".65" stopColor="#f6b8bd" />
            <stop offset="1" stopColor="#2e459e" />
          </linearGradient>
          <linearGradient id={`${uid}-wave`} x1="0" x2="0" y1="0" y2="1">
            <stop stopColor="#6997ff" />
            <stop offset="1" stopColor="#1d2777" />
          </linearGradient>
        </defs>
        <rect width="800" height="560" fill={`url(#${uid}-sea)`} />
        <circle cx="626" cy="210" r="71" fill="#ffdfbf" />
        <text x="60" y="246" fontFamily="Instrument Serif,serif" fontSize="190" fontStyle="italic" fill="white">
          Tidal
        </text>
        <path d="M-5 320Q120 250 380 355T805 223V560H-5Z" fill={`url(#${uid}-wave)`} />
        <g fill="none" stroke="#cee3ff" strokeWidth="1.4">
          {Array.from({ length: 28 }, (_, i) => (
            <path
              key={i}
              d={`M-5 ${320 + i * 9} Q120 ${250 + i * 12} 380 ${355 + i * 2} T805 ${223 + i * 14}`}
              opacity={0.9 - i * 0.022}
            />
          ))}
        </g>
        <text x="60" y="503" fontSize="13" fontFamily={mono} letterSpacing="4" fill="white">
          LISTENING IN COLOR
        </text>
        <g stroke="white" strokeWidth="3" strokeLinecap="round">
          {[10, 18, 34, 15, 6, 23, 40, 25, 6, 15, 24, 15, 4].map((h, i) => (
            <path key={i} d={`M${622 + 8 * i} ${498 - h / 2}v${h}`} />
          ))}
        </g>
      </svg>
    );
  }

  if (art === 'grid') {
    return (
      <svg
        viewBox="0 0 800 560"
        preserveAspectRatio="xMidYMid slice"
        className="block h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <pattern id={`${uid}-grid`} width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M40 0H0V40" fill="none" stroke="rgba(10,12,10,0.16)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="800" height="560" fill="#ced7ff" />
        <rect width="800" height="560" fill={`url(#${uid}-grid)`} />
        <circle cx="86" cy="88" r="10" fill="#3731b7" />
        <text x="110" y="94" fill="#3731b7" fontSize="13" letterSpacing="3" fontFamily={mono}>
          ISOMETRIC STUDY
        </text>
        <g stroke="#3731b7" strokeWidth="2.5" strokeLinejoin="round">
          <polygon points="520,150 640,220 520,290 400,220" fill="#3731b7" />
          <polygon points="400,220 520,290 520,440 400,370" fill="#3731b7" opacity="0.86" />
          <polygon points="520,290 640,220 640,370 520,440" fill="#3731b7" opacity="0.66" />
          <polyline points="400,220 520,290 640,220" fill="none" stroke="#ced7ff" strokeWidth="2" />
          <line x1="520" y1="290" x2="520" y2="440" stroke="#ced7ff" strokeWidth="2" />
        </g>
        <g stroke="#3731b7" strokeWidth="2" fill="none" opacity="0.9">
          <polygon points="640,340 710,380 640,420 570,380" />
          <polyline points="570,380 570,450 640,490 710,450 710,380" />
          <line x1="640" y1="420" x2="640" y2="490" />
        </g>
        <text x="40" y="500" fill="#3731b7" fontSize="58" fontWeight="700" letterSpacing="-2" fontFamily={sans}>
          MONOLITH
        </text>
      </svg>
    );
  }

  if (art === 'sunset') {
    return (
      <svg
        viewBox="0 0 800 560"
        preserveAspectRatio="xMidYMid slice"
        className="block h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#524083" />
            <stop offset="34%" stopColor="#d8758f" />
            <stop offset="66%" stopColor="#ff7a59" />
            <stop offset="100%" stopColor="#ffd08a" />
          </linearGradient>
          <radialGradient id={`${uid}-sun`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff6dc" />
            <stop offset="70%" stopColor="#ffd38a" />
            <stop offset="100%" stopColor="#ffb07a" stopOpacity="0.2" />
          </radialGradient>
          <linearGradient id={`${uid}-hill`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#773767" />
            <stop offset="100%" stopColor="#442953" />
          </linearGradient>
        </defs>
        <rect width="800" height="560" fill={`url(#${uid}-sky)`} />
        <circle cx="540" cy="300" r="128" fill={`url(#${uid}-sun)`} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect
            key={i}
            x="400"
            y={272 + i * 18}
            width="300"
            height={3 + i * 1.6}
            fill="#ff7a59"
            opacity={0.55 - i * 0.06}
          />
        ))}
        <path d="M0 392 C 130 348, 240 400, 370 372 S 610 352, 800 404 L800 560 L0 560 Z" fill={`url(#${uid}-hill)`} />
        <path d="M0 454 C 170 420, 340 480, 520 446 S 720 430, 800 452 L800 560 L0 560 Z" fill="#352853" />
        <path
          d="M92 350 C 210 270, 330 210, 470 248"
          fill="none"
          stroke="#fff"
          strokeOpacity="0.7"
          strokeWidth="2"
          strokeDasharray="1 10"
          strokeLinecap="round"
        />
        <polygon points="470,248 500,234 486,262" fill="#fff" opacity="0.9" />
        <path
          d="M150 150 q 10 -10 20 0 M178 138 q 8 -8 16 0"
          fill="none"
          stroke="#524083"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.7"
        />
        <text
          x="400"
          y="153"
          textAnchor="middle"
          fill="white"
          fontSize="96"
          fontFamily="Instrument Serif,serif"
          fontStyle="italic"
        >
          Paperplanes
        </text>
        <text x="44" y="512" fill="#fff" opacity="0.85" fontSize="13" letterSpacing="3.5" fontFamily={mono}>
          PAPERPLANES — A POSTCARD
        </text>
      </svg>
    );
  }

  if (art === 'circle') {
    return (
      <svg
        viewBox="0 0 800 560"
        preserveAspectRatio="xMidYMid slice"
        className="block h-full w-full"
        aria-hidden="true"
      >
        <rect width="800" height="560" fill="#ffe7d1" />
        <circle cx="592" cy="244" r="196" fill="#ff6544" />
        <circle cx="592" cy="244" r="238" fill="none" stroke="#302553" strokeOpacity="0.25" strokeDasharray="1 7" />
        <line x1="44" y1="76" x2="756" y2="76" stroke="#302553" strokeOpacity="0.25" />
        <text x="44" y="60" fill="#302553" fontSize="13" letterSpacing="3" fontFamily={mono}>
          SHAPES IN FLIGHT
        </text>
        <text x="756" y="60" textAnchor="end" fill="#302553" fontSize="13" letterSpacing="3" fontFamily={mono}>
          POSTER STUDY
        </text>
        <text x="44" y="470" fill="#302553" fontSize="164" fontWeight="700" letterSpacing="-9" fontFamily={sans}>
          KITE
        </text>
        <g stroke="#302553" strokeWidth="2" fill="none">
          <path d="M692 118 L726 84 L700 150 Z" />
          <path d="M726 84 L736 116" />
        </g>
        <text x="44" y="520" fill="#302553" opacity="0.62" fontSize="13" letterSpacing="2.5" fontFamily={mono}>
          A CIRCLE IN THE WIND
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 800 560" preserveAspectRatio="xMidYMid slice" className="block h-full w-full" aria-hidden="true">
      <defs>
        <pattern id={`${uid}-scan`} width="4" height="4" patternUnits="userSpaceOnUse">
          <rect width="4" height="1" fill="rgba(218,207,255,0.1)" />
        </pattern>
        <radialGradient id={`${uid}-glow`} cx="70%" cy="30%" r="60%">
          <stop offset="0%" stopColor="#9252f2" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#313c91" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="800" height="560" fill="#352c77" />
      <rect width="800" height="560" fill={`url(#${uid}-glow)`} />
      <text x="530" y="474" fill="#f2b5ff" opacity="0.13" fontSize="440" fontWeight="700" fontFamily={mono}>
        P
      </text>
      <circle cx="66" cy="58" r="6" fill="#ff5f57" />
      <circle cx="88" cy="58" r="6" fill="#febc2e" />
      <circle cx="110" cy="58" r="6" fill="#87b4ff" />
      <text x="44" y="104" fill="#f2b5ff" opacity="0.7" fontSize="13" letterSpacing="3" fontFamily={mono}>
        POCKET NOTES — PAPER EDITION
      </text>
      <g fontFamily={mono} fontSize="23">
        <text x="62" y="190" fill="#fffcfc">
          <tspan fill="#f2b5ff">$</tspan> open pocket-notes
        </text>
        <text x="62" y="236" fill="#f2b5ff" opacity="0.75">
          → tear along the edge
        </text>
        <text x="62" y="282" fill="#f2b5ff" opacity="0.75">
          → scatter pixels
        </text>
        <text x="62" y="328" fill="#fffcfc">
          → pick a note
        </text>
        <rect x="252" y="310" width="11" height="22" fill="#f2b5ff" />
      </g>
      <text x="52" y="496" fontFamily={sans} fontSize="90" fill="#ece9ff" letterSpacing="-5">
        Pocket Notes
      </text>
      <rect width="800" height="560" fill={`url(#${uid}-scan)`} />
    </svg>
  );
}
