import type Lenis from 'lenis';
import { useEffect, useRef } from 'react';

/**
 * 全站动效控制器（无可见内容）：
 * - Lenis 平滑滚动 + GSAP ScrollTrigger 滚动渐入
 * - 磁吸按钮、跟随光斑、顶部阅读进度
 * - 统一的滚动锁（弹窗 / 命令面板可同时持锁）
 * - 全局轻提示 toast
 */
export default function GlobalMotion() {
  const toastRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let disposed = false;
    const cleanups: Array<() => void> = [];
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const locks = new Set<string>();
    let toastTimer = 0;

    let lenis: Lenis | null = null;

    const setProgress = (p: number) => {
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${Math.min(1, Math.max(0, p))})`;
    };

    const applyLocks = () => {
      const locked = locks.size > 0;
      document.documentElement.classList.toggle('modal-open', locked);
      if (locked) lenis?.stop();
      else lenis?.start();
    };

    const onLock = (e: Event) => {
      locks.add(String((e as CustomEvent).detail ?? 'lock'));
      applyLocks();
    };
    const onUnlock = (e: Event) => {
      locks.delete(String((e as CustomEvent).detail ?? 'lock'));
      applyLocks();
    };
    const onToast = (e: Event) => {
      const el = toastRef.current;
      if (!el) return;
      el.textContent = String((e as CustomEvent).detail ?? '');
      el.classList.add('is-visible');
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => el.classList.remove('is-visible'), 2200);
    };

    // Normal anchors stay with Astro so hash history, back and deep links still work.
    const onScrollEvent = (e: Event) => {
      const el = document.getElementById((e as CustomEvent<string>).detail);
      if (!el) return;
      if (lenis) lenis.scrollTo(el, { duration: 1.15 });
      else el.scrollIntoView({ behavior: motion.matches ? 'instant' : 'smooth' });
    };

    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? window.scrollY / max : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    cleanups.push(() => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    });
    window.addEventListener('site:lock', onLock);
    window.addEventListener('site:unlock', onUnlock);
    window.addEventListener('site:toast', onToast);
    window.addEventListener('site:scroll', onScrollEvent);

    void (async () => {
      try {
        const [{ default: Lenis }, { gsap }, { ScrollTrigger }] = await Promise.all([
          import('lenis'),
          import('gsap'),
          import('gsap/ScrollTrigger'),
        ]);
        if (disposed) return;
        gsap.registerPlugin(ScrollTrigger);

        const media = gsap.matchMedia();
        cleanups.push(() => media.revert());
        media.add('(prefers-reduced-motion: no-preference)', () => {
          lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9, autoRaf: true });
          applyLocks();

          gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
            gsap.from(el, {
              y: 34,
              opacity: 0,
              duration: 0.9,
              ease: 'power3.out',
              clearProps: 'opacity,transform',
              scrollTrigger: { trigger: el, start: 'top 90%', once: true },
            });
          });

          const hero = document.getElementById('hero');
          if (hero) {
            gsap.to('.hero-copy', {
              yPercent: 16,
              opacity: 0.3,
              ease: 'none',
              scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
            });
          }
          return () => {
            lenis?.destroy();
            lenis = null;
          };
        });

        media.add('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
          const controller = new AbortController();
          const { signal } = controller;
          document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
            const xTo = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3.out' });
            const yTo = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3.out' });
            el.addEventListener(
              'pointermove',
              (ev) => {
                const r = el.getBoundingClientRect();
                xTo((ev.clientX - r.left - r.width / 2) * 0.18);
                yTo((ev.clientY - r.top - r.height / 2) * 0.3);
              },
              { signal }
            );
            el.addEventListener(
              'pointerleave',
              () => {
                xTo(0);
                yTo(0);
              },
              { signal }
            );
          });

          // The glow only updates while the pointer moves, rather than on every idle frame.
          const glow = glowRef.current;
          if (glow) {
            const xTo = gsap.quickTo(glow, 'x', { duration: 0.65, ease: 'power3.out' });
            const yTo = gsap.quickTo(glow, 'y', { duration: 0.65, ease: 'power3.out' });
            window.addEventListener(
              'pointermove',
              (ev) => {
                xTo(ev.clientX - 220);
                yTo(ev.clientY - 220);
                glow.classList.add('is-active');
              },
              { passive: true, signal }
            );
            document.documentElement.addEventListener('pointerleave', () => glow.classList.remove('is-active'), {
              signal,
            });
          }
          return () => {
            controller.abort();
            glow?.classList.remove('is-active');
          };
        });

        const onLayout = () => {
          ScrollTrigger.refresh();
          lenis?.resize();
          onScroll();
        };
        window.addEventListener('site:layout', onLayout);
        cleanups.push(() => window.removeEventListener('site:layout', onLayout));

        const refresh = window.setTimeout(onLayout, 700);
        cleanups.push(() => window.clearTimeout(refresh));
      } catch (err) {
        console.warn('[GlobalMotion] init failed:', err);
      }
    })();

    return () => {
      disposed = true;
      window.removeEventListener('site:lock', onLock);
      window.removeEventListener('site:unlock', onUnlock);
      window.removeEventListener('site:toast', onToast);
      window.removeEventListener('site:scroll', onScrollEvent);
      window.clearTimeout(toastTimer);
      cleanups.forEach((fn) => fn());
      document.documentElement.classList.remove('modal-open');
    };
  }, []);

  return (
    <>
      <div className="scroll-progress" aria-hidden="true">
        <span ref={progressRef} />
      </div>
      <div ref={glowRef} className="cursor-glow" aria-hidden="true" />
      <div ref={toastRef} className="site-toast" role="status" aria-live="polite" />
    </>
  );
}
