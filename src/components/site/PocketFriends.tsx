import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { Folder, Disc3, Ticket, Stamp } from 'lucide-react';

// Each outline has eight equal segments. Keeping their order makes them interpolate without a crossfade.
const friends = [
  {
    name: '看作品',
    id: 'work',
    color: '#aa92f9',
    ink: '#5c3198',
    icon: Folder,
    face: 'M50 18 Q69 -2 80 22 Q106 31 85 50 Q104 70 78 79 Q69 101 50 83 Q29 104 20 79 Q-3 70 14 50 Q-2 26 22 21 Q29 -2 50 18Z',
    badge:
      'M50 25 Q60 25 65 25 Q90 25 90 49 Q90 76 80 79 Q70 82 50 82 Q28 82 20 80 Q10 78 10 50 Q10 18 22 18 Q39 16 50 25Z',
  },
  {
    name: '挑唱片',
    id: 'records',
    color: '#ffb561',
    ink: '#98432b',
    icon: Disc3,
    face: 'M50 6 Q55 6 78 30 Q96 48 93 57 Q92 76 73 83 Q64 90 50 90 Q36 91 22 81 Q8 71 7 57 Q6 44 24 27 Q46 5 50 6Z',
    badge: 'M50 8 Q67 8 80 20 Q92 32 92 50 Q92 68 80 80 Q68 92 50 92 Q32 92 20 80 Q8 68 8 50 Q8 32 20 20 Q32 8 50 8Z',
  },
  {
    name: '逛邮册',
    id: 'stamps',
    color: '#78c1ff',
    ink: '#1a4688',
    icon: Stamp,
    face: 'M50 20 Q85 -9 84 26 Q108 36 88 59 Q92 85 67 79 Q60 99 44 83 Q21 94 19 70 Q-3 61 15 42 Q8 11 31 24 Q39 3 50 20Z',
    badge:
      'M50 11 Q78 11 85 18 Q89 24 89 50 Q89 79 82 84 Q78 89 50 89 Q23 89 17 83 Q11 76 11 50 Q11 23 18 17 Q24 11 50 11Z',
  },
  {
    name: '刮刮乐',
    id: 'scratch',
    color: '#fc95ab',
    ink: '#992d58',
    icon: Ticket,
    face: 'M50 21 Q73 -15 77 27 Q106 27 86 56 Q102 83 71 78 Q63 102 48 81 Q17 102 25 73 Q-7 72 15 48 Q-2 21 29 28 Q35 0 50 21Z',
    badge:
      'M50 22 Q87 22 89 25 Q93 34 84 50 Q96 69 88 76 Q82 79 50 79 Q18 79 12 76 Q5 70 16 50 Q6 32 12 25 Q14 22 50 22Z',
  },
];

export default function PocketFriends() {
  const row = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const visible = useInView(row);
  const [pointed, point] = useState(-1);
  const [turn, setTurn] = useState(-1);
  useEffect(() => {
    if (!visible || reduced || pointed !== -1) return;
    let index = 0,
      leave = 0;
    const timer = window.setInterval(() => {
      setTurn(index++ % friends.length);
      leave = window.setTimeout(() => setTurn(-1), 1150);
    }, 3200);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(leave);
      setTurn(-1);
    };
  }, [visible, pointed, reduced]);
  return (
    <nav
      className="pocket-friends"
      aria-label="小伙伴带路"
      ref={row}
      onPointerMove={(e) => {
        if (reduced || e.pointerType === 'touch') return;
        const box = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty('--look-x', `${((e.clientX - box.left) / box.width) * 7 - 3.5}px`);
        e.currentTarget.style.setProperty('--look-y', `${((e.clientY - box.top) / box.height) * 5 - 3}px`);
      }}
    >
      {friends.map(({ name, id, ink, color, face, badge, icon: Icon }, i) => {
        const active = pointed === i || (pointed < 0 && turn === i);
        return (
          <a
            key={id}
            href={`#${id}`}
            style={{ '--delay': `${-i * 0.916}s` } as CSSProperties}
            data-active={active}
            onPointerEnter={(e) => {
              if (e.pointerType !== 'touch') point(i);
            }}
            onPointerLeave={() => point(-1)}
            onFocus={() => point(i)}
            onBlur={() => point(-1)}
          >
            <svg viewBox="0 0 100 100" aria-hidden="true" className="pal">
              <motion.path
                initial={false}
                animate={{ d: active ? badge : face }}
                fill={color}
                transition={{ duration: reduced ? 0 : 0.42, ease: [0.4, 0, 0.18, 1] }}
              />
              <g className="pal-face">
                <g className="pal-eyes">
                  {[34, 66].map((x) => (
                    <g key={x}>
                      <ellipse cx={x} cy="47" rx="10" ry="12" fill="#fffbf7" />
                      <ellipse className="pal-pupil" cx={x + 1} cy="48" rx="5.2" ry="7" fill="#231e41" />
                    </g>
                  ))}
                </g>
                <g stroke={ink} strokeWidth="2.7" fill="none" strokeLinecap="round">
                  <path
                    d={
                      [
                        'M42 63q8 10 16 0',
                        'M48 60q11 3 12 -5',
                        'M42 62q5 7 9 0q5 5 8 -1',
                        'M46 64q10 -6 10 3q-8 7 -10 -3',
                      ][i]
                    }
                  />
                  <path d={i % 2 === 0 ? 'M24 33q5 -6 14 -4M64 29l10 2' : 'M29 32l9 -3M61 30q7 -4 12 2'} />
                </g>
              </g>
              <Icon className="pal-icon" x={29} y={29} width={42} height={42} color={ink} strokeWidth={1.85} />
            </svg>
            <span>{name}</span>
          </a>
        );
      })}
    </nav>
  );
}
