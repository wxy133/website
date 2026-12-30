import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig, useInView } from 'motion/react';
import { ArrowUpRight, Asterisk, FolderOpen, LayoutGrid, List } from 'lucide-react';
import DetailDialog from './DetailDialog';
import ProjectArt from './ProjectArt';
import type { Project } from '~/data/site';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function WorkGallery({ projects }: { projects: Project[] }) {
  const categories = useMemo(() => ['全部', ...Array.from(new Set(projects.map((p) => p.category)))], [projects]);
  const [category, setCategory] = useState('全部');
  const [view, setView] = useState<'folder' | 'grid' | 'list'>('folder');
  const archive = useRef<HTMLDivElement>(null);
  const inView = useInView(archive, { once: true, amount: 0.33 });
  const [manualSpread, setSpread] = useState<boolean | null>(null);
  const spread = manualSpread ?? inView;
  const [hovered, setHovered] = useState<string | null>(null);
  const list = view !== 'grid';
  const scrollAfterClose = useRef<string | null>(null);
  const [active, setActive] = useState<Project | null>(null);

  const filtered = useMemo(
    () => (category === '全部' ? projects : projects.filter((p) => p.category === category)),
    [projects, category]
  );

  // 命令面板打开某个作品
  useEffect(() => {
    const onOpen = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      const found = projects.find((p) => p.id === id);
      if (found) setActive(found);
    };
    window.addEventListener('site:open-project', onOpen);
    return () => window.removeEventListener('site:open-project', onOpen);
  }, [projects]);

  useEffect(() => {
    const timer = window.setTimeout(() => window.dispatchEvent(new Event('site:layout')), 480);
    return () => window.clearTimeout(timer);
  }, [category, view]);

  const handleMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const card = e.currentTarget;
    // Measure the untransformed wrapper, so the tilt never feeds back into its own position.
    const rect = card.parentElement!.getBoundingClientRect();
    card.style.setProperty('--dx', String((e.clientX - rect.left) / rect.width - 0.5));
    card.style.setProperty('--dy', String((e.clientY - rect.top) / rect.height - 0.5));
  };
  return (
    <MotionConfig reducedMotion="user">
      <div>
        <div className="work-toolbar">
          <div className="filter-bar" role="group" aria-label="作品分类">
            {categories.map((c) => {
              const count = c === '全部' ? projects.length : projects.filter((p) => p.category === c).length;
              return (
                <button
                  key={c}
                  type="button"
                  aria-pressed={category === c}
                  onClick={() => {
                    setCategory(c);
                    setSpread(true);
                    setHovered(null);
                  }}
                  className={`filter-chip${category === c ? ' is-active' : ''}`}
                >
                  {c}
                  <span className="filter-count">{String(count).padStart(2, '0')}</span>
                </button>
              );
            })}
          </div>
          <div className="view-switch" role="group" aria-label="作品布局">
            <button
              type="button"
              onClick={() => {
                setView('folder');
                setSpread(true);
              }}
              aria-pressed={view === 'folder'}
              title="文件夹视图"
              aria-label="文件夹视图"
            >
              <FolderOpen size={18} />
            </button>
            <button
              type="button"
              onClick={() => setView('grid')}
              aria-pressed={view === 'grid'}
              title="网格视图"
              aria-label="网格视图"
            >
              <LayoutGrid size={17} />
            </button>
            <button
              type="button"
              onClick={() => setView('list')}
              aria-pressed={view === 'list'}
              title="列表视图"
              aria-label="列表视图"
            >
              <List size={19} />
            </button>
          </div>
        </div>
        <div className={view === 'folder' ? 'archive-layout' : ''}>
          {view === 'folder' && (
            <div ref={archive} className="archive-stage" data-spread={spread}>
              <div className="folder-back"></div>
              <div className="archive-files" id="archive-files" inert={!spread}>
                {filtered.map((p, i) => {
                  const offset = i - (filtered.length - 1) / 2;
                  const position = offset / Math.max(2.5, (filtered.length - 1) / 2);
                  return (
                    <button
                      data-art={p.art}
                      type="button"
                      key={p.id}
                      aria-label={`预览作品：${p.title}`}
                      aria-haspopup="dialog"
                      data-current={hovered === p.id}
                      onPointerEnter={() => setHovered(p.id)}
                      onPointerLeave={() => setHovered(null)}
                      onFocus={() => setHovered(p.id)}
                      onBlur={() => setHovered(null)}
                      onClick={() => setActive(p)}
                      style={
                        {
                          '--fan-x': position * 146 + '%',
                          '--fan-y': Math.abs(position) ** 2 * 36 + '%',
                          '--angle': position * 26 + 'deg',
                          '--delay': `${i * 42}ms`,
                        } as React.CSSProperties
                      }
                    >
                      <span>
                        <ProjectArt art={p.art} />
                      </span>
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                className="folder-front"
                aria-controls="archive-files"
                aria-expanded={spread}
                aria-label={spread ? '收起作品文件夹' : '展开作品文件夹'}
                onClick={() => {
                  setSpread(!spread);
                  setHovered(null);
                }}
              >
                <span aria-hidden="true">
                  <Asterisk size="1.4em" strokeWidth={2.1} />
                </span>
              </button>
              <p className="archive-label" aria-hidden="true">
                {filtered.find((p) => p.id === hovered)?.title ??
                  (spread ? '点封面查看作品 · 点文件夹收起' : '点击展开文件夹')}
              </p>
            </div>
          )}
          <div className={list ? `work-list${view === 'list' ? ' with-covers' : ''}` : 'work-grid'}>
            <AnimatePresence initial={false} mode="popLayout">
              {filtered.map((p, i) => (
                <motion.article
                  layout="position"
                  key={p.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.38, ease: EASE, delay: i * 0.02 }}
                >
                  <button
                    type="button"
                    aria-haspopup="dialog"
                    onClick={() => setActive(p)}
                    onPointerMove={list ? undefined : handleMove}
                    onPointerEnter={() => setHovered(p.id)}
                    onPointerLeave={() => setHovered(null)}
                    onFocus={() => setHovered(p.id)}
                    onBlur={() => setHovered(null)}
                    data-current={hovered === p.id}
                    className="work-card"
                    aria-label={`查看作品：${p.title}`}
                  >
                    {view === 'folder' ? (
                      <span className="work-number">{String(i + 1).padStart(2, '0')}</span>
                    ) : (
                      <motion.div
                        layoutId={`art-${p.id}`}
                        className="work-cover"
                        transition={{ duration: 0.44, ease: EASE }}
                      >
                        <div className="project-art h-full w-full">
                          <ProjectArt art={p.art} />
                        </div>
                      </motion.div>
                    )}
                    <div className="work-caption">
                      <h3>{p.title}</h3>
                      <span>{p.category}</span>
                    </div>
                    <span className="work-summary">{p.summary}</span>
                    <span className="work-arrow">
                      <ArrowUpRight size={20} strokeWidth={1.7} />
                    </span>
                  </button>
                </motion.article>
              ))}
            </AnimatePresence>
          </div>
        </div>
        <AnimatePresence
          onExitComplete={() => {
            const target = scrollAfterClose.current;
            if (!target) return;
            scrollAfterClose.current = null;
            requestAnimationFrame(() => window.dispatchEvent(new CustomEvent('site:scroll', { detail: target })));
          }}
        >
          {active && (
            <DetailDialog key="project" title={active.title} onClose={() => setActive(null)}>
              <motion.div layoutId={`art-${active.id}`} className="relative aspect-[10/7] w-full overflow-hidden">
                <ProjectArt art={active.art} />
              </motion.div>

              <div className="p-6 md:p-9">
                <div className="section-id">{active.category}</div>
                <h3 className="mt-3 font-heading text-3xl font-semibold tracking-tight md:text-4xl">{active.title}</h3>
                <p className="mt-4 text-lg font-medium text-accent">{active.summary}</p>
                <p className="mt-3 text-[15px] leading-loose text-default md:text-base">{active.description}</p>
                <div className="mt-6 flex flex-wrap items-center gap-3 border-t hairline pt-5">
                  {active.link && (
                    <button
                      type="button"
                      onClick={() => {
                        scrollAfterClose.current = active.link?.target ?? null;
                        setActive(null);
                      }}
                      className="btn-solid"
                    >
                      {active.link.label}
                      <ArrowUpRight size={16} />
                    </button>
                  )}
                  <button type="button" onClick={() => setActive(null)} className="btn-ghost">
                    返回作品
                  </button>
                </div>
              </div>
            </DetailDialog>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
