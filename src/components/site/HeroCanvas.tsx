import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, MousePointer2, Pause, Play } from 'lucide-react';
import { createSculpture } from './sculpture';

const forms = [
  { name: '流光结', file: 'knot' },
  { name: '液态环', file: 'flux' },
  { name: '潮汐花', file: 'bloom' },
];

export default function HeroCanvas({ assetPath }: { assetPath: string }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [live, setLive] = useState(false);
  const stage = useRef<HTMLButtonElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const update = useRef<(index: number, paused: boolean) => void>(null);
  const dragged = useRef(false);
  const change = (step: number) => setIndex((i) => (i + step + forms.length) % forms.length);

  useEffect(() => {
    const el = stage.current;
    const surface = canvas.current;
    if (!el || !surface) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let renderer = createSculpture(surface);
    let visible = false;
    let stopped = false;
    let painted = false;
    let raf = 0;
    let last = 0;
    let time = 0;
    let turnX = 0,
      turnY = 0;
    let targetX = 0,
      targetY = 0;
    let pointerX = 0,
      pointerY = 0;
    let drag: { id: number; x: number; y: number; startX: number; startY: number } | undefined;
    let current = 0;
    const weights = [1, 0, 0];

    // Only the canvas animates per frame; no React renders while dragging or idling.
    const frame = (now: number) => {
      raf = 0;
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60;
      const auto = !stopped && !reduce.matches;
      // Cap continuous rotation at 30 fps; keep manual input and morphs responsive.
      if (auto && renderer && !drag && weights[current] === 1 && last && dt < 0.031 && !pointerX && !pointerY) {
        raf = requestAnimationFrame(frame);
        return;
      }
      last = now;
      const ease = auto && renderer ? 1 - Math.exp(-dt * (drag ? 26 : 8)) : 1;
      if (auto) time += dt * 0.72;
      turnX += (targetX + (auto ? pointerX : 0) - turnX) * ease;
      turnY += (targetY + (auto ? pointerY : 0) - turnY) * ease;
      for (let i = 0; i < weights.length; i++) {
        const goal = i === current ? 1 : 0;
        weights[i] += (goal - weights[i]) * ease;
        if (Math.abs(goal - weights[i]) < 0.001) weights[i] = goal;
      }
      if (renderer) {
        renderer.draw(time, turnX, turnY, weights);
        if (!painted) {
          painted = true;
          setLive(true);
        }
      } else {
        // Keep the prerendered artwork interactive even without a GPU.
        el.style.setProperty('--turn', `${turnX - turnY}rad`);
      }
      if (auto && renderer) raf = requestAnimationFrame(frame);
    };
    const request = () => {
      if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame);
    };
    const sync = () => {
      cancelAnimationFrame(raf);
      raf = last = 0;
      request();
    };
    update.current = (index, paused) => {
      if (index !== current) {
        current = index;
        targetX = targetY = 0;
      }
      stopped = paused;
      request();
    };
    const resize = new ResizeObserver(() => {
      const size = Math.min(1152, Math.round(el.clientWidth * Math.min(devicePixelRatio, 1.75)));
      if (size && surface.width !== size) surface.width = surface.height = size;
      request();
    });
    resize.observe(el);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(el);

    const down = (e: PointerEvent) => {
      if (!e.isPrimary || e.button !== 0) return;
      dragged.current = false;
      el.setPointerCapture(e.pointerId);
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, startX: targetX, startY: targetY };
    };
    const move = (e: PointerEvent) => {
      if (!e.isPrimary) return;
      if (drag) {
        const dx = e.clientX - drag.x,
          dy = e.clientY - drag.y;
        if (Math.hypot(dx, dy) < 5 && !dragged.current) return;
        dragged.current = true;
        const speed = 5 / el.clientWidth;
        targetX = drag.startX + dx * speed;
        targetY = drag.startY + dy * speed;
        request();
      } else if (e.pointerType === 'mouse' && !stopped && !reduce.matches) {
        const rect = el.getBoundingClientRect();
        pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.95;
        pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.95;
      }
    };
    const release = (e: PointerEvent) => {
      if (e.pointerId === drag?.id) drag = undefined;
    };
    const leave = () => {
      pointerX = pointerY = 0;
    };
    const lost = (e: Event) => {
      e.preventDefault();
      renderer = null;
      painted = false;
      setLive(false);
      sync();
    };
    const restore = () => {
      renderer = createSculpture(surface);
      sync();
    };
    const controller = new AbortController();
    const { signal } = controller;
    el.addEventListener('pointerdown', down, { signal });
    el.addEventListener('pointermove', move, { signal });
    el.addEventListener('lostpointercapture', release, { signal });
    el.addEventListener('pointerleave', leave, { signal });
    surface.addEventListener('webglcontextlost', lost, { signal });
    surface.addEventListener('webglcontextrestored', restore, { signal });
    document.addEventListener('visibilitychange', sync, { signal });
    reduce.addEventListener('change', sync, { signal });
    return () => {
      update.current = null;
      controller.abort();
      resize.disconnect();
      observer.disconnect();
      cancelAnimationFrame(raf);
      renderer?.destroy();
    };
  }, []);

  useEffect(() => {
    update.current?.(index, paused);
  }, [index, paused]);

  return (
    <>
      <div className="hero-visual" data-paused={paused}>
        <div className="orbit" aria-hidden="true">
          <span />
        </div>
        <button
          className="sculpture"
          type="button"
          ref={stage}
          aria-label={`互动雕塑：${forms[index].name}，点击切换形态`}
          aria-describedby="sculpture-hint"
          onClick={(e) => {
            if (!e.detail || !dragged.current) change(1);
          }}
          onKeyDown={(e) => {
            if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
            e.preventDefault();
            change(e.key === 'ArrowRight' ? 1 : -1);
          }}
        >
          {!live && (
            <img
              src={`${assetPath}/${forms[index].file}.webp`}
              width="1080"
              height="1080"
              alt=""
              fetchPriority="high"
              draggable={false}
            />
          )}
          <canvas ref={canvas} aria-hidden="true" />
        </button>
      </div>
      <div className="sculpture-tools hero-in d5" role="group" aria-label="互动雕塑控制">
        <span className="sculpture-hint" id="sculpture-hint">
          <MousePointer2 size={15} aria-hidden="true" />
          拖动旋转 · 点击切换
        </span>
        <span className="form-name" aria-live="polite" aria-atomic="true">
          <span key={index}>{forms[index].name}</span>
          <b>0{index + 1}</b> / 0{forms.length}
        </span>
        <button type="button" aria-label="上一个形态" onClick={() => change(-1)}>
          <ArrowLeft size={17} />
        </button>
        <button type="button" aria-label="下一个形态" onClick={() => change(1)}>
          <ArrowRight size={17} />
        </button>
        <button
          type="button"
          className="pause-form"
          aria-label={paused ? '播放雕塑动画' : '暂停雕塑动画'}
          onClick={() => setPaused(!paused)}
        >
          {paused ? <Play size={14} fill="currentColor" /> : <Pause size={14} fill="currentColor" />}
        </button>
      </div>
    </>
  );
}
