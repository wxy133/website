import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { ArrowRight, Bookmark, Check, RefreshCw, Sparkles } from 'lucide-react';
import type { Note } from '~/data/site';
import sleeve from '~/assets/images/pocket/sleeve.webp?url';
import reverse from '~/assets/images/pocket/reverse.webp?url';
import sunset from '~/assets/images/pocket/window.webp?url';
import book from '~/assets/images/pocket/white.webp?url';
import rain from '~/assets/images/pocket/rain.webp?url';
import plane from '~/assets/images/pocket/undo.webp?url';
import moon from '~/assets/images/pocket/moon.webp?url';
import { createBurst } from './packBurst';

const illustrations = { camera: sunset, book, rain, pen: plane, moon };
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
type Phase = 'sealed' | 'drag' | 'opening' | 'back' | 'front';
interface Props {
  owner: string;
  notes: Note[];
  saved: string[];
  onSave: (id: string) => void;
  onRead: (note: Note) => void;
  exclude?: string;
}

export default function NotePack({ owner, notes, saved, onSave, onRead, exclude }: Props) {
  const [phase, setPhase] = useState<Phase>('sealed');
  const [drawn, setDrawn] = useState<Note | null>(null);
  const [reward, setReward] = useState(0);
  const wrapper = useRef<HTMLImageElement>(null);
  const back = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const swipe = useRef({ start: 0, rip: 0, direction: 1, ignoreClick: false });
  const deck = useRef<Note[]>([]);
  const collected = drawn && saved.includes(drawn.id);
  const label =
    phase === 'back'
      ? '翻开随记卡'
      : phase === 'front'
        ? '阅读随记'
        : phase === 'opening'
          ? '跳过动画'
          : '拆开随记卡包';

  const open = () => {
    if (phase !== 'drag' && phase !== 'sealed') return;
    if (!deck.current.length) deck.current = [...notes];
    const last = drawn?.id ?? exclude;
    const choices = deck.current.filter((n) => n.id !== last);
    const next = choices[Math.floor(Math.random() * choices.length)] ?? deck.current[0];
    deck.current = deck.current.filter((n) => n !== next);
    setDrawn(next);
    setReward(0);
    setPhase(reduced() ? 'back' : 'opening');
  };
  const reset = () => {
    setPhase('sealed');
    setReward(0);
    swipe.current.rip = 0;
    swipe.current.ignoreClick = false;
    button.current?.focus({ preventScroll: true });
  };
  useEffect(() => {
    if (phase !== 'drag' && phase !== 'opening') return;
    const render = createBurst(canvas.current!, wrapper.current!, back.current!);
    if (!render) {
      if (phase === 'opening') setPhase('back');
      return;
    }
    const start = performance.now(),
      from = swipe.current.rip;
    const tearDuration = (1 - from) * 520;
    let frame = 0;
    const tick = (time: number) => {
      const elapsed = Math.max(0, time - start);
      if (phase === 'drag') render(swipe.current.rip, 0, elapsed, swipe.current.direction);
      else {
        const rip = Math.min(1, from + elapsed / 520);
        const progress = Math.max(0, (elapsed - tearDuration - 165) / 1750);
        if (progress >= 1 || reduced()) {
          setPhase('back');
          return;
        }
        render(rip, progress, elapsed, swipe.current.direction);
      }
      frame = requestAnimationFrame(tick);
    };
    tick(start);
    return () => cancelAnimationFrame(frame);
  }, [phase]);

  const move = (e: PointerEvent<HTMLButtonElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    if (phase === 'front' && !reduced()) {
      const dx = (e.clientX - box.left) / box.width - 0.5,
        dy = (e.clientY - box.top) / box.height - 0.5;
      e.currentTarget.style.setProperty('--pitch', `${-dy * 38}deg`);
      e.currentTarget.style.setProperty('--yaw', `${dx * 44}deg`);
      e.currentTarget.style.setProperty('--glint', `${50 + dx * 100}%`);
    }
    if (!e.currentTarget.hasPointerCapture(e.pointerId) || (phase !== 'sealed' && phase !== 'drag')) return;
    const delta = e.clientX - swipe.current.start;
    if (phase === 'sealed' && Math.abs(delta) < 5) return;
    swipe.current.direction = delta < 0 ? -1 : 1;
    swipe.current.rip = Math.min(1, Math.abs(delta) / (box.width * 0.76));
    swipe.current.ignoreClick = true;
    if (phase === 'sealed' && !reduced()) setPhase('drag');
  };
  const release = (cancelled: boolean) => {
    if (phase === 'opening' || phase === 'front' || phase === 'back') return;
    if (!cancelled && swipe.current.rip >= 0.38) open();
    else {
      swipe.current.rip = 0;
      setPhase('sealed');
    }
  };
  const activate = () => {
    if (phase === 'back' || phase === 'opening') setPhase('front');
    else if (phase === 'front' && drawn) onRead(drawn);
    else open();
  };
  return (
    <div className="pack-stage" data-phase={phase}>
      <div className="pack-sky" aria-hidden="true" />
      <div className="pack-meta">
        <span>
          <Sparkles size={15} />
          {owner} / 01
        </span>
        <span>
          {saved.length} / {notes.length} 已收藏
        </span>
      </div>
      <div className="pack-scene">
        <button
          type="button"
          ref={button}
          className="pack"
          aria-label={label}
          onPointerDown={(e) => {
            if (!e.isPrimary || e.button !== 0) return;
            swipe.current = { start: e.clientX, rip: 0, direction: 1, ignoreClick: false };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={move}
          onPointerLeave={(e) => {
            e.currentTarget.style.removeProperty('--yaw');
            e.currentTarget.style.removeProperty('--pitch');
            e.currentTarget.style.removeProperty('--glint');
          }}
          onPointerUp={() => release(false)}
          onPointerCancel={() => release(true)}
          onClick={(e) => {
            if (e.detail === 0 || !swipe.current.ignoreClick) activate();
          }}
        >
          <img ref={wrapper} className="foil-sleeve" src={sleeve} draggable={false} alt="" />
          <canvas ref={canvas} className="pixel-field" width={1080} height={1120} aria-hidden="true" />
          <span className="card-tilt">
            <span className="holo-turn">
              <img ref={back} className="holo-back" src={reverse} alt="" draggable={false} />
              {drawn && (
                <span className="holo-front">
                  <img src={illustrations[drawn.stamp]} alt="" draggable={false} />
                  <span className="holo-caption">
                    <small>
                      {owner} ✦ {drawn.category}
                    </small>
                    <strong>{drawn.title}</strong>
                    <span>
                      POCKET NOTES · {String(notes.indexOf(drawn) + 1).padStart(2, '0')} /{' '}
                      {String(notes.length).padStart(2, '0')}
                    </span>
                  </span>
                  <span className="holo-shine" />
                </span>
              )}
            </span>
          </span>
        </button>
        {reward > 0 && (
          <span className="coin-wave" key={reward} aria-hidden="true">
            {Array.from({ length: 27 }, (_, i) => (
              <i
                key={i}
                style={
                  {
                    '--x': `${Math.sin(i * 2.4) * 41}cqw`,
                    '--y': `${Math.cos(i * 2.4) * 36 - 19}cqw`,
                    '--delay': `${(i % 8) * 31}ms`,
                  } as CSSProperties
                }
              >
                ✦
              </i>
            ))}
          </span>
        )}
      </div>
      <div className="pack-actions" aria-live="polite">
        {phase === 'front' && drawn ? (
          <>
            <button type="button" className="pack-tool" aria-label="再抽一张" title="再抽一张" onClick={reset}>
              <RefreshCw size={17} />
            </button>
            <button
              type="button"
              className="pack-tool"
              aria-label="收藏闪卡"
              aria-pressed={!!collected}
              onClick={() => {
                if (!collected) setReward((v) => v + 1);
                onSave(drawn.id);
              }}
            >
              {collected ? <Check size={17} /> : <Bookmark size={16} />}
            </button>
            <button type="button" className="pack-cta" onClick={() => onRead(drawn)}>
              阅读随记 <ArrowRight size={16} />
            </button>
          </>
        ) : phase === 'opening' ? (
          <button type="button" onClick={activate}>
            跳过动画 →
          </button>
        ) : phase === 'back' ? (
          <button className="pack-cta" type="button" onClick={activate}>
            点击翻牌 <Sparkles size={15} />
          </button>
        ) : (
          <button className="rip-tip" type="button" onClick={open}>
            横划撕开 <ArrowRight size={17} /> 或点击拆包
          </button>
        )}
      </div>
    </div>
  );
}
