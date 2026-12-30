import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Disc3 } from 'lucide-react';
import LightDisc from './LightDisc';
import type { Edition } from '~/data/site';

export default function DiscShelf({ editions, owner }: { editions: Edition[]; owner: string }) {
  const center = useRef<HTMLButtonElement>(null);
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const start = useRef<number | null>(null);
  const dragged = useRef(false);
  const size = editions.length;
  const choose = (next: number) => {
    setOpen(false);
    setIndex((next + size) % size);
  };
  if (!size) return null;
  const { title, genre, note } = editions[index];
  return (
    <div
      className="listening-room"
      role="region"
      aria-label="唱片收藏"
      data-open={open}
      onKeyDown={(e) => {
        if (e.key === 'Escape') setOpen(false);
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault();
        choose(index + (e.key === 'ArrowLeft' ? -1 : 1));
        if (e.target === center.current) requestAnimationFrame(() => center.current?.focus({ preventScroll: true }));
      }}
    >
      <LightDisc key={title} edition={editions[index]} index={index} owner={owner} />
      <div className="disc-shelf" data-open={open}>
        <div className="shelf-header">
          <h3>
            <Disc3 size={22} /> <em className="serif-italic">{owner}’s collection</em>
          </h3>
          <span>
            {String(index + 1).padStart(2, '0')} / {String(size).padStart(2, '0')}
          </span>
        </div>
        <div
          className="case-stage"
          onPointerDown={(e) => {
            start.current = e.clientX;
            dragged.current = false;
            (e.target as HTMLElement).setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (start.current === null) return;
            const dx = Math.max(-120, Math.min(120, e.clientX - start.current));
            e.currentTarget.style.setProperty('--drag', `${dx * 0.45}px`);
          }}
          onPointerUp={(e) => {
            e.currentTarget.style.removeProperty('--drag');
            if (start.current === null) return;
            const dx = e.clientX - start.current;
            start.current = null;
            if (Math.abs(dx) > 34) {
              dragged.current = true;
              choose(index + (dx < 0 ? 1 : -1));
            }
          }}
          onPointerCancel={(e) => {
            e.currentTarget.style.removeProperty('--drag');
            start.current = null;
          }}
        >
          {editions.map(({ title: name, genre: kind, cover }, i) => {
            const middle = Math.floor(size / 2);
            const distance = ((i - index + size + middle) % size) - middle;
            const current = distance === 0;
            return (
              <button
                type="button"
                key={name}
                ref={current ? center : null}
                className="jewel-case"
                data-cover={cover}
                data-current={current}
                tabIndex={current ? 0 : -1}
                aria-label={current ? `${open ? '合上' : '打开'}唱片盒：${name}` : `切换到唱片：${name}`}
                aria-expanded={current && open}
                style={
                  {
                    '--offset': distance,
                    '--steps': Math.abs(distance),
                    '--side': Math.sign(distance),
                  } as React.CSSProperties
                }
                onClick={(e) => {
                  if (e.detail > 0 && dragged.current) return;
                  if (current) setOpen(!open);
                  else choose(i);
                }}
              >
                <span className="case-back" aria-hidden="true">
                  <span className="disc">
                    <i />
                  </span>
                </span>
                <span className="case-door" aria-hidden="true">
                  <span className="cover-print">
                    <span>{name}</span>
                    <small>
                      {owner.toUpperCase()} / 0{i + 1} &nbsp; {kind}
                    </small>
                  </span>
                  <span className="liner">
                    <span>{name}</span>
                    <i />
                    <small>{kind}</small>
                  </span>
                </span>
              </button>
            );
          })}
        </div>
        <div className="shelf-controls">
          <button type="button" className="icon-btn" aria-label="上一张唱片" onClick={() => choose(index - 1)}>
            <ArrowLeft size={17} />
          </button>
          <div aria-live="polite">
            <strong>{title}</strong> · {genre}
          </div>
          <button type="button" className="icon-btn" aria-label="下一张唱片" onClick={() => choose(index + 1)}>
            <ArrowRight size={17} />
          </button>
        </div>
        <p className="listening-note" aria-live="polite">
          <span key={title}>{note}</span>
        </p>
        <button type="button" className="case-hint" onClick={() => setOpen(!open)}>
          {open ? '合上唱片盒' : '左右滑动 · 点击打开唱片盒'}
        </button>
      </div>
    </div>
  );
}
