import { useRef, useState, type PointerEvent, type CSSProperties } from 'react';
import { FlipHorizontal2, Pause, Play } from 'lucide-react';
import type { Edition } from '~/data/site';

// Original label art. Printed shapes, the transparent spindle, and the optical
// coating sit on separate planes so only the coating sweeps across the ink.
function Label({ title, owner, number }: { title: string; owner: string; number: string }) {
  return (
    <svg viewBox="0 0 600 600" aria-hidden="true">
      <rect width="600" height="600" fill="var(--ink)" />
      <g fill="#fff2f9">
        <path d="M-14 289Q188 24 643 184 Q326 68 -30 446Z" />
        <path d="M-34 254Q203 -34 664 151 Q223 -78 -34 166Z" />
        <path d="M-60 442Q205 134 650 254 Q184 191 27 522Z" />
      </g>
      <path d="M-12 413Q231 237 615 413V645H-12Z" fill="#181335" />
      <g stroke="#21143d" strokeLinejoin="round">
        <g transform="rotate(-10 270 140) skewX(-5)">
          {[0, 1].map((i) => (
            <text
              key={i}
              x="306"
              y={159 - i * 8}
              fill={i ? 'var(--ink)' : '#8e3572'}
              paintOrder="stroke"
              strokeWidth={i ? 12 : 21}
              fontFamily="'Arial Black', system-ui"
              fontWeight="1000"
              letterSpacing="-5"
              fontSize="85"
              textAnchor="middle"
              textLength={Math.min(title.length * 48, 395)}
              lengthAdjust="spacingAndGlyphs"
            >
              {title}
            </text>
          ))}
          <path d="M129 177H496L462 218H143Z" fill="#28153e" strokeWidth="7" />
          <text
            x="310"
            y="208"
            fontFamily="var(--aw-font-heading)"
            stroke="none"
            fontWeight="900"
            fontSize="32"
            letterSpacing="6"
            textAnchor="middle"
            fill="#fff0cd"
          >
            SOUND TRIP
          </text>
        </g>
        <g transform="translate(493 296) rotate(12)" strokeWidth="7">
          <path
            fill="var(--ink)"
            d="M-41 -43Q-72 -123 -5 -65Q15 -52 35 -78Q81 -106 64 -40Q49 -13 88 -1Q122 19 71 33Q44 37 59 64Q76 114 14 75Q-10 54 -33 84Q-86 104 -63 51Q-48 27 -80 21Q-139 5 -78 -17Q-46 -18 -41 -43Z"
          />
          <path d="M-41 3q-1 -36 5 -35m35 31q-1 -34 4 -34m-41 56q21 20 37 -1" fill="none" strokeLinecap="round" />
          <path d="M-55 -17l7 -13M11 -15l4 -12" fill="none" stroke="#fff" strokeWidth="4" />
        </g>
      </g>
      <g fill="#ffeabc" fontFamily="var(--aw-font-mono)" textAnchor="middle">
        <g transform="translate(91,398)">
          <ellipse rx="52" ry="33" fill="#ffc768" stroke="#f6edff" strokeWidth="3" strokeDasharray="4 2" />
          <ellipse rx="44" ry="26" fill="#35224d" />
          <text y="-3" fontSize="10" fontWeight="bold">
            ORIGINAL
          </text>
          <text y="10" fontSize="8">
            EDITION
          </text>
        </g>
        <g transform="translate(197,427)" strokeWidth="7" stroke="#ffdfae">
          <path d="M0-28v56M-24-14l48 28M-24 14l48-28" />
        </g>
        <text x="342" y="415" fontSize="16" letterSpacing="7">
          {owner.toUpperCase()}
        </text>
        <text x="343" y="445" fontSize="28" fontFamily="var(--aw-font-heading)" fontWeight="bold" letterSpacing="3">
          SOUND CLUB
        </text>
        <rect x="473" y="379" width="47" height="62" fill="#fff4e2" />
        <text x="497" y="397" fill="#191735" fontSize="12">
          DISC
        </text>
        <text x="496" y="429" fontWeight="bold" fill="#191735" fontSize="31">
          {number}
        </text>
        <text x="300" y="499" fontSize="11" letterSpacing="1.1">
          FOR THE QUIET HOURS IN BETWEEN
        </text>
        <text x="300" y="524" fontSize="10" letterSpacing=".9">
          SC–{number} / VISUAL EDITION ✦ STEREO
        </text>
        <text x="300" y="552" fontSize="10">
          MADE OF LIGHT
        </text>
      </g>
    </svg>
  );
}

const inks = ['#ff79bc', '#8ed6ff', '#877afa', '#ff8969', '#66bcf8', '#fd6399', '#e098ff'];
export default function LightDisc({ edition, index, owner }: { edition: Edition; index: number; owner: string }) {
  const [flipped, setFlipped] = useState(false);
  const [paused, setPaused] = useState(false);
  const start = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const number = String(index + 1).padStart(2, '0');
  const move = (e: PointerEvent<HTMLButtonElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const dx = (e.clientX - box.left) / box.width - 0.5,
      dy = (e.clientY - box.top) / box.height - 0.5;
    if (start.current && Math.abs(e.clientX - start.current.x) > 6) swiped.current = true;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    e.currentTarget.style.setProperty('--rx', `${-dy * 46}deg`);
    e.currentTarget.style.setProperty('--ry', `${dx * 66}deg`);
    e.currentTarget.style.setProperty('--lx', `${50 + dx * 100}%`);
  };
  const reset = (e: PointerEvent<HTMLButtonElement>) => {
    start.current = null;
    for (const key of ['--rx', '--ry', '--lx']) e.currentTarget.style.removeProperty(key);
  };
  return (
    <div
      id="disc"
      className="disc-studio"
      data-paused={paused}
      style={{ '--ink': inks[index % inks.length] } as CSSProperties}
    >
      <div className="press-line">
        <span>
          ✦ {owner} / SC–{number}
        </span>
        <button
          type="button"
          className="press-pause"
          onClick={() => setPaused(!paused)}
          aria-label={paused ? '继续光盘动效' : '暂停光盘动效'}
        >
          {paused ? <Play size={14} /> : <Pause size={14} />}
        </button>
      </div>
      <button
        className="press-zone"
        type="button"
        aria-label={`翻转光盘：${edition.title}`}
        aria-pressed={flipped}
        onPointerDown={(e) => {
          if (!e.isPrimary) return;
          start.current = { x: e.clientX, y: e.clientY };
          swiped.current = false;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={move}
        onPointerLeave={reset}
        onPointerCancel={reset}
        onPointerUp={(e) => {
          if (start.current && Math.abs(e.clientX - start.current.x) > 55) setFlipped(!flipped);
          reset(e);
        }}
        onClick={(e) => {
          if (!e.detail || !swiped.current) setFlipped(!flipped);
        }}
      >
        <span className="press-angle">
          <span className="press-float">
            <span className="press-spin" data-flipped={flipped}>
              <span className="press-side print-side">
                <Label title={edition.title} owner={owner} number={number} />
                <i className="prismatic" />
              </span>
              <span className="press-side blank-side">
                <i className="prismatic" />
              </span>
            </span>
          </span>
        </span>
      </button>
      <button className="press-flip" type="button" onClick={() => setFlipped(!flipped)}>
        <FlipHorizontal2 size={16} />
        {flipped ? '翻回正面' : '转动光盘 · 点击翻面'}
      </button>
    </div>
  );
}
