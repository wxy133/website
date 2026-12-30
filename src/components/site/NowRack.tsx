import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { useInView, useMotionValue, useMotionValueEvent, useReducedMotion, useSpring } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from 'lucide-react';
import type { Activity } from '~/data/site';

const paper = [
  '#c9dcff',
  '#ffdbbe',
  '#ddd2ff',
  '#fce899',
  '#c9e6fa',
  '#ffd3dd',
  '#d1e8db',
  '#f7dec1',
  '#d8cff6',
  '#ffdd99',
];
const wrap = (n: number, count: number) => ((n % count) + count) % count;

// The rail is the projected circle z = cos(a). A constant focal length keeps
// every hook on the same ellipse, even while a ticket swings out below it.
function project(angle: number, velocity: number) {
  const z = Math.cos(angle),
    x = Math.sin(angle),
    scale = 1 / (1 - 0.43 * z);
  const facing = (z - 0.43) / Math.sqrt(1.1849 - 0.86 * z);
  const horizontal = Math.max(0.065, Math.abs(facing));
  const swing = Math.max(-24, Math.min(24, velocity * 3.8)) * facing;
  const left = 310 * x * scale,
    top = 295 - 112 * scale;
  const round = (x: number) => Number(x.toFixed(4));
  return {
    zIndex: Math.round(100 + z * 90),
    transform: `translate(${round((left / 136 - 0.5) * 100)}%,${round((top / 258) * 100)}%) scale(${round(scale)}) rotate(${round(swing)}deg) skewY(${round(x * 5 * Math.sign(facing))}deg) scaleX(${round(horizontal)})`,
  };
}

function Rail() {
  return (
    <svg className="rack-metal" viewBox="0 0 800 630" aria-hidden="true">
      <defs>
        <linearGradient id="rack-post">
          <stop stopColor="#454252" />
          <stop offset=".22" stopColor="#fbfbfa" />
          <stop offset=".4" stopColor="#898996" />
          <stop offset=".65" stopColor="#36323d" />
          <stop offset=".82" stopColor="#bebec8" />
          <stop offset="1" stopColor="#403e48" />
        </linearGradient>
        <linearGradient id="rack-chrome" x1="0" x2="0.1" y2="1">
          <stop stopColor="#363441" />
          <stop offset=".42" stopColor="#9699ae" />
          <stop offset=".62" stopColor="#35303a" />
          <stop offset="1" stopColor="#aaaabd" />
        </linearGradient>
        <filter id="floor-blur">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      <g fill="url(#rack-post)">
        {[86, 218, 562, 714].map((x, i) => (
          <path key={x} d={`M${x} -5h${i % 3 === 0 ? 12 : 10}v${i % 3 === 0 ? 141 : 206}h-12z`} />
        ))}
      </g>
      <g fill="none">
        <ellipse cx="400" cy="161" rx="343" ry="59" stroke="#191928" strokeWidth="18" />
        <ellipse cx="400" cy="151" rx="343" ry="59" stroke="url(#rack-chrome)" strokeWidth="19" />
        <ellipse cx="400" cy="145" rx="343" ry="59" stroke="#cccdd5" strokeWidth="4" />
        <ellipse cx="400" cy="144" rx="343" ry="59" stroke="white" strokeWidth="1.5" />
        <ellipse cx="400" cy="156" rx="343" ry="59" stroke="#282632" strokeWidth="4" />
        <ellipse cx="400" cy="156" rx="343" ry="59" stroke="#fefeff" strokeWidth="1.5" />
        <ellipse
          cx="400"
          cy="593"
          rx="320"
          ry="27"
          stroke="#473d73"
          strokeWidth="17"
          opacity=".12"
          filter="url(#floor-blur)"
        />
      </g>
    </svg>
  );
}

function Slip({ item, i, owner }: { item: Activity; i: number; owner: string }) {
  const code = String(i + 1).padStart(2, '0');
  return (
    <svg viewBox="0 0 136 258" aria-hidden="true">
      <rect x="54" y="-5" width="28" height="16" rx="2" fill="#22212c" />
      <rect x="57" y="-4" width="21" height="5" rx="2" fill="#494956" />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {['#3f3b4b', '#eeeef4'].map((stroke, j) => (
          <path
            key={stroke}
            d="M68 11v6 M57 28a11 11 0 1 1 11 11v16L2 89H134L68 55"
            stroke={stroke}
            strokeWidth={j ? 1 : 3.2}
            transform={`translate(0 ${-j * 0.6})`}
          />
        ))}
      </g>
      <g fontFamily="var(--aw-font-mono)" fill="#2c3785">
        <path d="M2 91h132v163H2z" fill={paper[i % paper.length]} />
        <path d="M5 89H130V253H5z" fill="none" stroke="#ffffff85" strokeWidth="2" />
        <path d="M8 91L37 91L21 254H8ZM45 91H50L37 254H33Z" fill="#ffffff30" />
        <rect x="10" y="99" width="36" height="9" rx="5" fill="#4b4aba" />
        <text x="28" y="105.5" textAnchor="middle" fontSize="5.5" fill="#fff">
          {owner.toUpperCase()}
        </text>
        <text x="125" y="106" textAnchor="end" fontWeight="bold" fontSize="6.5">
          P / {code}
        </text>
        <g textAnchor="middle">
          <text x="68" y="129" fontFamily="var(--aw-font-heading)" fontSize="18" fontWeight="700" fill="#bc3942">
            10{code}
          </text>
          <text x="68" y="141" fontWeight="bold" fontSize="8.6">
            {item.label} / LOG {code}
          </text>
          <text
            x="68"
            y="159"
            fontFamily="var(--aw-font-sans)"
            fontSize={item.title.length > 11 ? 7.6 : 8.5}
            fontWeight="600"
          >
            {item.title}
          </text>
        </g>
        <path
          stroke="#414680"
          strokeWidth=".5"
          opacity=".7"
          fill="none"
          d="M11 166H125V242H11ZM11 176H125M11 186H125M11 196H125M11 206H125M11 216H125M11 226H125M11 235H125M36 166V242M57 166V242M75 166V242M101 166V242"
        />
        <text x="13" y="173" fontSize="5.7">
          MON TUE WED THU FRI SAT
        </text>
        <text x="14" y="183" fontSize="5.3">
          NOTES
        </text>
        <text x="14" y="193" fontSize="5.3">
          IDEAS
        </text>
        <path d={`M${39 + (i % 3) * 19} 183l3 4 8 -11`} stroke="#292335" strokeWidth="1.6" fill="none" />
        <text
          x="70"
          y="217"
          transform={`rotate(${i % 2 ? 7 : -7} 68 213)`}
          textAnchor="middle"
          fontFamily="'Segoe Print', 'Comic Sans MS', cursive"
          fontSize="16"
          fontWeight="900"
          fontStyle="italic"
          stroke="#241c31"
          strokeWidth=".65"
          fill="#241c31"
        >
          {item.status}
        </text>
        <text x="68" y="249" textAnchor="middle" fontSize="4.6" letterSpacing="1.1">
          POCKET JOURNAL
        </text>
      </g>
    </svg>
  );
}

export default function NowRack({ items, owner }: { items: Activity[]; owner: string }) {
  const container = useRef<HTMLDivElement>(null);
  const slips = useRef<(HTMLButtonElement | null)[]>([]);
  const n = items.length;
  const angle = (2 * Math.PI) / n;
  const target = useMotionValue(0);
  const rotation = useSpring(target, { stiffness: 96, damping: 14, mass: 1.08 });
  const reduced = useReducedMotion();
  const visible = useInView(container, { amount: 0.35 });
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const gesture = useRef({ start: 0, from: 0, drag: false });
  const current = items[index];
  useMotionValueEvent(rotation, 'change', (value) => {
    const speed = reduced ? 0 : rotation.getVelocity();
    slips.current.forEach((el, i) => {
      if (el) Object.assign(el.style, project((i - value) * angle, speed));
    });
    setIndex(wrap(Math.round(value), n));
  });
  const go = (to: number) => {
    setPaused(true);
    target.set(to);
    if (reduced) rotation.jump(to);
  };
  useEffect(() => {
    if (!visible || paused || reduced || hover) return;
    const timer = setInterval(() => target.set(Math.round(target.get()) + 1), 3700);
    return () => clearInterval(timer);
  }, [visible, paused, reduced, hover, target]);
  const open = (i: number) => {
    setPaused(true);
    if (i !== index) {
      go(Math.round(rotation.get()) + wrap(i - index + Math.floor(n / 2), n) - Math.floor(n / 2));
      return;
    }
    const item = items[i];
    window.dispatchEvent(
      new CustomEvent(item.type === 'section' ? 'site:scroll' : `site:open-${item.type}`, { detail: item.target })
    );
  };
  const drag = (e: PointerEvent<HTMLDivElement>) => {
    const dx = e.clientX - gesture.current.start;
    if (!e.currentTarget.hasPointerCapture(e.pointerId) || Math.abs(dx) < 5) return;
    gesture.current.drag = true;
    go(gesture.current.from - dx / (e.currentTarget.clientWidth * 0.32));
  };
  const release = () => {
    if (gesture.current.drag) go(Math.round(target.get() + Math.max(-1, Math.min(1, rotation.getVelocity() * 0.075))));
  };
  return (
    <div
      className="now-rack"
      ref={container}
      role="region"
      aria-label="最近在忙什么"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={(e) => {
        if (e.target.matches(':focus-visible')) setPaused(true);
      }}
      onKeyDown={(e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        go(Math.round(target.get()) + (e.key === 'ArrowRight' ? 1 : -1));
      }}
    >
      <div className="rack-top">
        <h3>最近在忙什么</h3>
        <span>
          {String(index + 1).padStart(2, '0')} / {n}
        </span>
        <button type="button" aria-label={paused ? '自动轮换挂单' : '暂停轮换挂单'} onClick={() => setPaused(!paused)}>
          {paused ? <Play size={14} /> : <Pause size={14} />}
        </button>
      </div>
      <div
        className="rack-stage"
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          gesture.current = { start: e.clientX, from: rotation.get(), drag: false };
          setPaused(true);
        }}
        onPointerMove={(e) => {
          if (e.isPrimary && e.buttons === 1 && Math.abs(e.clientX - gesture.current.start) > 5)
            e.currentTarget.setPointerCapture(e.pointerId);
          drag(e);
        }}
        onPointerUp={release}
        onPointerCancel={release}
      >
        <Rail />
        {items.map((item, i) => (
          <button
            key={item.target}
            className="hanging-slip"
            type="button"
            tabIndex={-1}
            ref={(el) => {
              slips.current[i] = el;
            }}
            aria-label={`${i === index ? '打开' : '转到'}挂单：${item.title}`}
            style={project(i * angle, 0)}
            onClick={(e) => {
              if (!e.detail || !gesture.current.drag) open(i);
            }}
          >
            <Slip item={item} i={i} owner={owner} />
          </button>
        ))}
      </div>
      <div className="rack-footer">
        <button
          type="button"
          className="icon-btn"
          aria-label="上一张挂单"
          onClick={() => go(Math.round(target.get()) - 1)}
        >
          <ArrowLeft size={17} />
        </button>
        <button type="button" className="rack-caption" onClick={() => open(index)}>
          <small>{current.label} · 拖动挂架切换</small>
          <strong>
            {current.title}
            <ArrowUpRight size={15} />
          </strong>
        </button>
        <button
          type="button"
          className="icon-btn"
          aria-label="下一张挂单"
          onClick={() => go(Math.round(target.get()) + 1)}
        >
          <ArrowRight size={17} />
        </button>
      </div>
    </div>
  );
}
