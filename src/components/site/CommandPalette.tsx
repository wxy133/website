import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { Copy, Disc3, Hash, Layers, Mail, Search, Sparkles, Stamp, SunMoon, X, type LucideIcon } from 'lucide-react';
import { copyText } from '~/utils/clipboard';

interface Entry {
  id: string;
  title: string;
  category: string;
}

interface Props {
  sections: { id: string; label: string; hint: string; keywords: string }[];
  home: string;
  projects: Entry[];
  notes: Entry[];
  email: string;
}

type IconName = 'hash' | 'layers' | 'sparkles' | 'mail' | 'copy' | 'sun' | 'disc' | 'stamp';

interface CmdItem {
  id: string;
  label: string;
  hint?: string;
  keywords?: string;
  icon: IconName;
  run: () => void;
}

const ICONS: Record<IconName, LucideIcon> = {
  hash: Hash,
  layers: Layers,
  sparkles: Sparkles,
  mail: Mail,
  copy: Copy,
  sun: SunMoon,
  disc: Disc3,
  stamp: Stamp,
};

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function CommandPalette({ sections, home, projects, notes, email }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // 全局快捷键 ⌘K / Ctrl+K + 头部按钮触发的自定义事件
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const search =
        e.key === '/' &&
        !e.altKey &&
        !e.metaKey &&
        !e.ctrlKey &&
        !(e.target as HTMLElement)?.closest('input, textarea, [contenteditable]');
      if (search || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault();
        if (!document.querySelector('dialog[open]')) setOpen((v) => !v);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener('keydown', onKey);
    window.addEventListener('site:open-command', onOpen);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('site:open-command', onOpen);
    };
  }, []);

  // 打开时：重置状态、聚焦输入框、锁定滚动、Esc 关闭
  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActiveIndex(0);
    window.dispatchEvent(new CustomEvent('site:lock', { detail: 'command-palette' }));
    const timer = window.setTimeout(() => {
      // Do not cover mobile navigation with the software keyboard.
      if (window.matchMedia('(pointer: coarse)').matches) document.getElementById('cmd-item-0')?.focus();
      else inputRef.current?.focus();
    }, 40);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('keydown', onKey);
      window.dispatchEvent(new CustomEvent('site:unlock', { detail: 'command-palette' }));
    };
  }, [open]);

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const match = (text: string) => !q || text.toLowerCase().includes(q);

    const sectionIcons: Record<string, IconName> = {
      work: 'layers',
      notes: 'sparkles',
      records: 'disc',
      stamps: 'stamp',
      contact: 'mail',
    };
    const jumps: CmdItem[] = sections.map(({ id, label, hint, keywords }) => ({
      id: `s-${id}`,
      label,
      hint,
      keywords,
      icon: sectionIcons[id] ?? 'hash',
      run: () => {
        setOpen(false);
        if (!document.getElementById(id)) {
          window.location.href = `${home}#${id}`;
          return;
        }
        window.setTimeout(() => window.dispatchEvent(new CustomEvent('site:scroll', { detail: id })), 80);
      },
    }));

    const actions: CmdItem[] = [
      {
        id: 'a-theme',
        label: '切换深浅主题',
        hint: 'Theme',
        keywords: 'theme dark light 主题 暗色 亮色',
        icon: 'sun',
        run: () => {
          setOpen(false);
          window.dispatchEvent(new CustomEvent('site:toggle-theme'));
        },
      },
      {
        id: 'a-copy-email',
        label: '复制邮箱地址',
        hint: email,
        keywords: 'copy email 邮箱 联系',
        icon: 'copy',
        run: () => {
          setOpen(false);
          void copyText(email).then((ok) => {
            window.dispatchEvent(
              new CustomEvent('site:toast', { detail: ok ? `邮箱已复制：${email}` : '复制失败，请手动复制' })
            );
          });
        },
      },
      {
        id: 'a-mail',
        label: '发送邮件',
        hint: email,
        keywords: 'mailto email 邮件',
        icon: 'mail',
        run: () => {
          setOpen(false);
          window.location.href = `mailto:${email}`;
        },
      },
    ];

    const entryItems = (items: Entry[], type: 'project' | 'note'): CmdItem[] =>
      items.map((entry) => ({
        id: `${type}-${entry.id}`,
        label: entry.title,
        hint: entry.category,
        icon: type === 'project' ? 'layers' : 'sparkles',
        run: () => {
          setOpen(false);
          window.dispatchEvent(new CustomEvent(`site:open-${type}`, { detail: entry.id }));
        },
      }));

    const filterItems = (items: CmdItem[]) =>
      items.filter((i) => match(`${i.label} ${i.hint ?? ''} ${i.keywords ?? ''}`));

    return [
      { name: '跳转', items: filterItems(jumps) },
      { name: '作品', items: filterItems(entryItems(projects, 'project')) },
      { name: '随手记', items: filterItems(entryItems(notes, 'note')) },
      { name: '操作', items: filterItems(actions) },
    ].filter((g) => g.items.length > 0);
  }, [query, sections, home, projects, notes, email]);

  const flat = useMemo(() => groups.flatMap((g) => g.items), [groups]);

  useEffect(() => {
    document.getElementById(`cmd-item-${activeIndex}`)?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  const onInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => (flat.length ? (i + 1) % flat.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => (flat.length ? (i - 1 + flat.length) % flat.length : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      flat[Math.min(activeIndex, flat.length - 1)]?.run();
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {open && (
          <motion.div
            key="command-palette"
            className="fixed inset-0 z-[120] flex items-start justify-center px-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button
              type="button"
              aria-label="关闭命令面板"
              className="absolute inset-0 cursor-default bg-[var(--site-scrim)] backdrop-blur-md"
              onClick={() => setOpen(false)}
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="命令面板"
              className="relative z-10 mt-[10vh] w-full max-w-[640px] overflow-hidden rounded-2xl border hairline surface shadow-2xl"
              initial={{ y: -16, scale: 0.97, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: -12, scale: 0.97, opacity: 0 }}
              transition={{ duration: 0.3, ease: EASE }}
            >
              <div className="flex items-center gap-3 border-b hairline px-5">
                <Search size={18} className="shrink-0 text-muted" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setActiveIndex(0);
                  }}
                  onKeyDown={onInputKeyDown}
                  placeholder="搜索作品、随手记或跳转页面…"
                  aria-label="命令面板搜索"
                  className="h-14 min-w-0 w-full bg-transparent text-base sm:text-[15px] outline-none placeholder:text-muted"
                />
                <kbd className="hidden rounded-md border hairline px-1.5 py-0.5 font-mono text-[10px] text-muted sm:block">
                  ESC
                </kbd>
                <button
                  type="button"
                  className="grid h-10 w-10 shrink-0 place-items-center sm:hidden"
                  aria-label="关闭导航"
                  onClick={() => setOpen(false)}
                >
                  <X size={18} />
                </button>
              </div>

              <div className="max-h-[52vh] overflow-y-auto py-2" data-lenis-prevent>
                {groups.length === 0 ? (
                  <div className="px-5 py-12 text-center">
                    <p className="font-heading text-lg font-semibold">没有找到相关内容</p>
                    <p className="mt-1.5 text-sm text-muted">试试「作品」「随手记」「主题」或「邮箱」</p>
                  </div>
                ) : (
                  groups.map((g) => (
                    <div key={g.name}>
                      <div className="px-5 pb-1.5 pt-3 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                        {g.name}
                      </div>
                      {g.items.map((item) => {
                        const idx = flat.indexOf(item);
                        const Icon = ICONS[item.icon];
                        const isActive = idx === activeIndex;
                        return (
                          <button
                            key={item.id}
                            id={`cmd-item-${idx}`}
                            type="button"
                            onMouseEnter={() => setActiveIndex(idx)}
                            onClick={() => item.run()}
                            className={`cmd-item${isActive ? ' is-active' : ''}`}
                          >
                            <span className="cmd-icon">
                              <Icon size={16} />
                            </span>
                            <span className="truncate text-sm font-medium">{item.label}</span>
                            {item.hint && (
                              <span className="ml-auto truncate pl-3 font-mono text-[11px] text-muted">
                                {item.hint}
                              </span>
                            )}
                            <span className="ml-2 shrink-0 font-mono text-[10px] text-muted opacity-0 transition-opacity group-hover:opacity-100 data-[active=true]:opacity-100">
                              ↵
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ))
                )}
              </div>

              <div className="hidden sm:flex items-center gap-4 border-t hairline px-5 py-3 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                <span>↑↓ 选择</span>
                <span>↵ 打开</span>
                <span>ESC 关闭</span>
                <span className="ml-auto">Ctrl / ⌘ K 切换</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
