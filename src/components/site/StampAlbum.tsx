import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Pin } from 'lucide-react';
import { stamps } from '~/data/stamps';

const storageKey = 'walks:cover';

// The cover and the album hydrate independently. A saved selection is local to this visitor.
function useCover() {
  const [cover, setCover] = useState(0);
  useEffect(() => {
    const read = (id: string | null) =>
      setCover(
        Math.max(
          0,
          stamps.findIndex((stamp) => stamp.id === id)
        )
      );
    try {
      read(localStorage.getItem(storageKey));
    } catch {
      /* Storage can be disabled. */
    }
    const sync = (e: Event) => read((e as CustomEvent<string>).detail);
    window.addEventListener('site:stamp', sync);
    return () => window.removeEventListener('site:stamp', sync);
  }, []);
  return cover;
}

function Stamp({ index }: { index: number }) {
  const stamp = stamps[index];
  return (
    <span className="perforated" aria-hidden="true">
      <span className="stamp-face">
        <img width="432" height="432" draggable="false" src={stamp.image} alt="" />
        <span>{stamp.time}</span>
        <span>{stamp.place}</span>
        <span>N° 0{index + 1}</span>
        <span>:)</span>
      </span>
    </span>
  );
}

export function HeroStamp() {
  const index = useCover();
  const stamp = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const el = stamp.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // A new cover is chosen far below the fold. Wait until it scrolls back into view to press it down.
    const land = () => {
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.intersectionRatio < 0.86) return;
          observer.disconnect();
          el.animate(
            [
              { transform: 'translateY(-24%) scale(1.32) rotate(14deg)' },
              { transform: 'scale(.92)', offset: 0.68 },
              { transform: 'none' },
            ],
            { duration: 560, easing: 'ease-out' }
          );
        },
        { threshold: 0.86 }
      );
      observer.observe(el);
      return observer;
    };
    let pending: IntersectionObserver | undefined;
    const pin = () => {
      pending?.disconnect();
      pending = land();
    };
    window.addEventListener('site:stamp', pin);
    return () => {
      window.removeEventListener('site:stamp', pin);
      pending?.disconnect();
    };
  }, []);
  return (
    <a
      ref={stamp}
      className="hero-stamp"
      href="#stamps"
      aria-label={`打开集邮册：${stamps[index].title}`}
      title="去集邮册换一张"
    >
      <Stamp key={index} index={index} />
    </a>
  );
}

export function StampAlbum() {
  const cover = useCover();
  const [chosen, choose] = useState<number | null>(null);
  const index = chosen ?? cover;
  const stamp = stamps[index];
  const change = (by: number) => choose((index + by + stamps.length) % stamps.length);
  const pin = () => {
    try {
      localStorage.setItem(storageKey, stamp.id);
    } catch {
      /* Keep the selection in memory. */
    }
    window.dispatchEvent(new CustomEvent('site:stamp', { detail: stamp.id }));
  };
  return (
    <div
      className="stamp-book"
      onKeyDown={(e) => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault();
        const by = e.key === 'ArrowRight' ? 1 : -1;
        const buttons = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('.stamp-grid button'));
        const focused = buttons.findIndex((button) => button === e.target);
        if (focused === -1) {
          change(by);
          return;
        }
        const next = (focused + by + stamps.length) % stamps.length;
        buttons[next].focus();
        choose(next);
      }}
    >
      <div className="stamp-page">
        <div className="book-line">
          <span>WALKING CLUB</span>
          <span>VOL. 01</span>
        </div>
        <div className="stamp-grid" role="group" aria-label="挑选邮票">
          {stamps.map((item, i) => (
            <button
              key={item.id}
              type="button"
              aria-label={`查看邮票：${item.title}`}
              aria-pressed={index === i}
              onClick={() => choose(i)}
            >
              <Stamp index={i} />
              {cover === i && (
                <span className="stamp-pin" title="已贴在首页">
                  <Pin size={14} fill="currentColor" />
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
      <div className="story-page">
        <div className="book-line">
          <span>散步手记</span>
          <span>
            0{index + 1} / 0{stamps.length}
          </span>
        </div>
        <div className="stamp-story" aria-live="polite" aria-atomic="true">
          <div className="story-art" key={stamp.id}>
            <Stamp index={index} />
            <svg
              className="cancellation"
              viewBox="0 0 165 88"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <circle cx="43" cy="44" r="39" />
              <circle cx="43" cy="44" r="33" strokeWidth="1" />
              <path d="M5 35h76M5 53h76M28 27l7-6 5 4 8-9 11 11M28 61q14 12 30 0" />
              <text x="43" y="48" fontSize="11" fill="currentColor" stroke="none" textAnchor="middle">
                {stamp.time}
              </text>
              {[24, 34, 44, 54, 64].map((y) => (
                <path key={y} d={`M86 ${y}q16 -9 35 0t39 0`} />
              ))}
            </svg>
          </div>
          <h3>{stamp.title}</h3>
          <p>{stamp.story}</p>
        </div>
        <div className="story-controls">
          <button type="button" aria-label="上一枚邮票" className="icon-btn" onClick={() => change(-1)}>
            <ArrowLeft size={16} />
          </button>
          <a className="pin-stamp" href="#hero" onClick={pin}>
            {index === cover ? (
              <>
                <Check size={15} />
                已贴在首页 · 去看
              </>
            ) : (
              <>
                <Pin size={15} />
                贴到首页
              </>
            )}
          </a>
          <button type="button" aria-label="下一枚邮票" className="icon-btn" onClick={() => change(1)}>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
