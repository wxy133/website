import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronUp, Printer, RefreshCw, Sun } from 'lucide-react';
import { scratchFoil } from './scratchFoil';

function Receipt({ email, topic, serial, print }: { email: string; topic: string; serial: number; print: () => void }) {
  const button = useRef<HTMLButtonElement>(null);
  const foil = useRef<HTMLCanvasElement>(null);
  const debris = useRef<HTMLCanvasElement>(null);
  const scratch = useRef<ReturnType<typeof scratchFoil>>(undefined);
  const [revealed, setRevealed] = useState(false);
  useEffect(() => {
    scratch.current = scratchFoil(button.current!, foil.current!, debris.current!, () => setRevealed(true));
    return () => scratch.current?.destroy();
  }, []);
  return (
    <>
      <div className="printer-mouth">
        <div className="slip-shadow">
          <div className="paper-slip" data-revealed={revealed}>
            <div className="receipt-line">
              <b>
                <Sun size="1.15em" strokeWidth={2.4} /> Sunny Post
              </b>
              <i>№ {serial}</i>
            </div>
            <span className="receipt-edition">PEN PAL SERVICE</span>
            <strong>给我一封信的开头。</strong>
            <div className="scratch-area">
              <span aria-live="polite">{revealed ? topic : <span aria-hidden="true">{topic}</span>}</span>
              <button
                ref={button}
                type="button"
                className="coin-surface"
                aria-label="刮开涂层，揭晓写信话题"
                disabled={revealed}
              >
                <canvas ref={foil} width={600} height={258} aria-hidden="true" />
                <i className="scratch-coin" aria-hidden="true">
                  <Sun size="56%" />
                </i>
              </button>
            </div>
            <div className="receipt-line">
              <div className="ticket-barcode" />
              <i>BY AIR MAIL</i>
            </div>
          </div>
        </div>
      </div>
      <canvas ref={debris} className="shavings" width="840" height="966" aria-hidden="true" />
      <p className="ticket-help">{revealed ? '带上这句话，写封信吧。' : '刮刮乐 · 在银色区域来回刮动'}</p>
      <div className="ticket-controls">
        {revealed ? (
          <a href={`mailto:${email}?subject=${encodeURIComponent(topic)}`}>
            聊这个话题 <ArrowUpRight size={16} />
          </a>
        ) : (
          <button type="button" onClick={() => scratch.current?.reveal()}>
            直接揭晓
          </button>
        )}
        <button type="button" onClick={print}>
          <RefreshCw size={14} />
          再打一张
        </button>
      </div>
    </>
  );
}

export default function LetterTicket({ email, topics }: { email: string; topics: string[] }) {
  const [ticket, setTicket] = useState({ serial: 23107, topic: 0 });
  const printer = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!printer.current) return;
    const observer = new IntersectionObserver(
      ([e]) => {
        if (e.intersectionRatio >= 0.32) {
          e.target.classList.add('is-printing');
          observer.disconnect();
        }
      },
      { threshold: 0.32 }
    );
    observer.observe(printer.current);
    return () => observer.disconnect();
  }, []);
  const print = () => {
    const next = (ticket.topic + 1 + Math.floor(Math.random() * (topics.length - 1))) % topics.length;
    setTicket({ serial: ticket.serial + 1, topic: next });
  };
  if (!topics.length) return null;
  return (
    <div id="scratch" className="ticket-studio" ref={printer} role="region" aria-label="刮刮乐小票机">
      <div className="ticket-printer">
        <span>
          <Printer size="1.3em" /> FIELD PRESS <i>/ 01</i>
        </span>
        <button type="button" onClick={print} title="打印新话题" aria-label="打印新话题">
          <ChevronUp size="58%" />
        </button>
        <i className="ready-led" />
      </div>
      <Receipt key={ticket.serial} email={email} serial={ticket.serial} topic={topics[ticket.topic]} print={print} />
    </div>
  );
}
