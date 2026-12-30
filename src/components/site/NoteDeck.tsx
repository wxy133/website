import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Bookmark,
  Camera,
  CloudRain,
  Moon,
  PenLine,
} from 'lucide-react';
import type { Note } from '~/data/site';
import DetailDialog from './DetailDialog';
import NotePack from './NotePack';

const STAMPS = { camera: Camera, book: BookOpen, rain: CloudRain, pen: PenLine, moon: Moon };
const SAVED_NOTES = 'aster:saved-notes:v1';

function Stamp({ note }: { note: Note }) {
  const Icon = STAMPS[note.stamp];
  return (
    <span className="note-stamp" data-stamp={note.stamp} aria-hidden="true">
      <Icon strokeWidth={1.45} />
    </span>
  );
}

export default function NoteDeck({ notes, owner }: { notes: Note[]; owner: string }) {
  const [active, setDialog] = useState<Note | null>(null);
  const [batch, setBatch] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const [saved, setSaved] = useState<string[]>([]);
  const redraw = useRef<string | undefined>(undefined);
  const index = active ? notes.indexOf(active) : -1;

  useEffect(() => {
    try {
      const ids: unknown = JSON.parse(localStorage.getItem(SAVED_NOTES) ?? '[]');
      if (Array.isArray(ids)) setSaved(notes.filter((n) => ids.includes(n.id)).map((n) => n.id));
    } catch {
      /* Storage may be disabled. Bookmarks still work for this visit. */
    }
    const open = (e: Event) => {
      const note = notes.find(({ id }) => id === (e as CustomEvent<string>).detail);
      if (note) setDialog(note);
    };
    window.addEventListener('site:open-note', open);
    return () => window.removeEventListener('site:open-note', open);
  }, [notes]);

  const toggleSaved = (id: string) => {
    const next = saved.includes(id) ? saved.filter((key) => key !== id) : [...saved, id];
    setSaved(next);
    try {
      localStorage.setItem(SAVED_NOTES, JSON.stringify(next));
    } catch {
      /* Session only. */
    }
  };

  const bookmark = (note: Note) => (
    <button
      type="button"
      className="bookmark"
      aria-label={`收藏随记：${note.title}`}
      aria-pressed={saved.includes(note.id)}
      onClick={() => toggleSaved(note.id)}
    >
      <Bookmark size={18} strokeWidth={1.6} fill={saved.includes(note.id) ? 'currentColor' : 'none'} />
    </button>
  );

  if (!notes.length) return null;
  return (
    <MotionConfig reducedMotion="user">
      <div className="notes-layout">
        <div id="pack" className="pack-display" ref={stage}>
          <NotePack
            key={batch}
            owner={owner}
            notes={notes}
            saved={saved}
            onSave={toggleSaved}
            onRead={setDialog}
            exclude={redraw.current}
          />
        </div>
        <ul className="note-index" aria-label="随手记目录">
          {notes.map((note) => (
            <li key={note.id}>
              <button type="button" className="note-link" aria-haspopup="dialog" onClick={() => setDialog(note)}>
                <Stamp note={note} />
                <span>
                  <small>{note.category}</small>
                  <strong>{note.title}</strong>
                </span>
                <ArrowUpRight size={20} strokeWidth={1.6} aria-hidden="true" />
              </button>
              {bookmark(note)}
            </li>
          ))}
        </ul>
      </div>
      <AnimatePresence
        onExitComplete={() => {
          if (!redraw.current) return;
          setBatch((i) => i + 1);
          requestAnimationFrame(() => {
            redraw.current = undefined;
            stage.current?.scrollIntoView({
              block: 'center',
              behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
            });
            stage.current?.querySelector<HTMLButtonElement>('.pack')?.focus({ preventScroll: true });
          });
        }}
      >
        {active && (
          <DetailDialog key="notes" title={active.title} onClose={() => setDialog(null)}>
            <div className="collectible" key={active.id}>
              NO. {String(index + 1).padStart(2, '0')} &nbsp; / &nbsp; {active.category}
            </div>
            <article className="postcard" aria-live="polite">
              <div className="postcard-header">
                <h3>{active.title}</h3>
                <Stamp note={active} />
              </div>
              {active.paragraphs.map((text) => (
                <p key={text}>{text}</p>
              ))}
              <div className="serif-italic">{owner}</div>
            </article>
            <div className="note-actions">
              <button
                type="button"
                className="icon-btn"
                aria-label="上一篇随记"
                onClick={() => setDialog(notes[(index + notes.length - 1) % notes.length])}
              >
                <ArrowLeft size={18} />
              </button>
              <button
                type="button"
                className="icon-btn"
                aria-label="下一篇随记"
                onClick={() => setDialog(notes[(index + 1) % notes.length])}
              >
                <ArrowRight size={18} />
              </button>
              {bookmark(active)}
              <button
                type="button"
                className="btn-solid"
                onClick={() => {
                  redraw.current = active.id;
                  setDialog(null);
                }}
              >
                再抽一张
              </button>
            </div>
          </DetailDialog>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
