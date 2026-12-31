/** The foil is a real alpha mask. The debris lives on a larger canvas so it can fall past the paper. */
export function scratchFoil(
  button: HTMLButtonElement,
  foil: HTMLCanvasElement,
  debris: HTMLCanvasElement,
  onReveal: () => void
) {
  const ctx = foil.getContext('2d', { willReadFrequently: true });
  const fx = debris.getContext('2d');
  if (!ctx) {
    onReveal();
    return;
  }
  const { width, height } = foil;
  const silver = ctx.createLinearGradient(0, 0, width, height * 0.85);
  ['#98999b', '#dfe1df', '#b7b8b9', '#fafaf6', '#bdc2c6', '#e2e3e2', '#95989b'].forEach((color, i) =>
    silver.addColorStop(i / 6, color)
  );
  ctx.fillStyle = silver;
  ctx.fillRect(0, 0, width, height);
  for (let i = 0; i < 5400; i++) {
    ctx.fillStyle = Math.random() < 0.5 ? '#342c2712' : '#ffffff30';
    ctx.fillRect(Math.random() * (width + 80) - 80, Math.random() * height, Math.random() * 92, Math.random() * 1.8);
  }
  ctx.textAlign = 'center';
  ctx.font = 'italic bold 47px sans-serif';
  ctx.shadowOffsetY = 2;
  ctx.shadowColor = '#ffffffcc';
  ctx.fillStyle = '#464549';
  ctx.fillText('刮一刮', width / 2, height * 0.51);
  ctx.font = '500 18px monospace';
  ctx.fillText('S C R A T C H   H E R E', width / 2, height * 0.7);
  ctx.shadowColor = 'transparent';
  foil.dataset.ready = '';
  ctx.globalCompositeOperation = 'destination-out';
  ctx.lineCap = 'round';
  ctx.lineWidth = 100;
  ctx.strokeStyle = '#000';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const pieces: { x: number; y: number; vx: number; vy: number; spin: number; size: number }[] = [];
  let frame = 0,
    lastFrame = 0,
    lastTest = 0,
    done = false;
  const draw = (t: number) => {
    if (!fx) return;
    const dt = Math.min(2.5, (t - lastFrame) / 16.67);
    lastFrame = t;
    fx.clearRect(0, 0, debris.width, debris.height);
    for (let i = pieces.length - 1; i >= 0; i--) {
      const p = pieces[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 0.46 * dt;
      p.spin += 0.15 * dt;
      if (p.y > debris.height + 24) {
        pieces.splice(i, 1);
        continue;
      }
      fx.save();
      fx.translate(p.x, p.y);
      fx.rotate(p.spin * 0.78);
      fx.scale(Math.cos(p.spin), 1);
      const v = Math.floor(192 + 62 * Math.sin(p.spin));
      fx.fillStyle = `rgb(${v},${v},${v + 2})`;
      fx.beginPath();
      fx.moveTo(-p.size, -p.size * 0.25);
      fx.lineTo(0, -p.size * 0.75);
      fx.lineTo(p.size * 0.66, -p.size * 0.34);
      fx.lineTo(p.size * 0.53, p.size * 0.52);
      fx.lineTo(-p.size * 0.68, p.size * 0.7);
      fx.fill();
      fx.strokeStyle = '#fff9';
      fx.stroke();
      fx.restore();
    }
    frame = pieces.length ? requestAnimationFrame(draw) : 0;
  };
  function shed(x: number, y: number, amount: number) {
    if (!fx || reduced.matches || pieces.length > 230) return;
    const area = foil.getBoundingClientRect(),
      box = debris.getBoundingClientRect();
    const px = ((area.left - box.left + (x * area.width) / width) * debris.width) / box.width;
    const py = ((area.top - box.top + (y * area.height) / height) * debris.height) / box.height;
    for (let i = 0; i < amount; i++)
      pieces.push({
        x: px + (Math.random() - 0.5) * (amount > 10 ? (area.width / box.width) * debris.width : 55),
        y: py + (Math.random() - 0.5) * 66,
        vx: Math.random() * 10 - 5,
        vy: Math.random() * 9 - 6,
        spin: Math.random() * 6,
        size: Math.random() * 9 + 3,
      });
    if (!frame) {
      lastFrame = performance.now();
      frame = requestAnimationFrame(draw);
    }
  }
  function reveal() {
    if (done) return;
    done = true;
    shed(width / 2, height / 2, 90);
    onReveal();
  }
  function check(force = false) {
    const time = performance.now();
    if (done || !ctx || (!force && time - lastTest < 85)) return;
    lastTest = time;
    const pixels = ctx.getImageData(0, 0, width, height).data;
    let clear = 0;
    // Sample a regular grid rather than count distance: rubbing one spot cannot finish the ticket.
    for (let i = 3; i < pixels.length; i += 4 * 31) if (pixels[i] < 96) clear++;
    if (clear * 31 > width * height * 0.47) reveal();
  }
  const controller = new AbortController();
  const { signal } = controller;
  let previous: { x: number; y: number } | null = null;
  function move(e: PointerEvent) {
    if (done || !ctx || !e.isPrimary) return;
    const r = foil.getBoundingClientRect();
    const x = ((e.clientX - r.left) * width) / r.width,
      y = ((e.clientY - r.top) * height) / r.height;
    button.style.setProperty('--cx', `${(x / width) * 100}%`);
    button.style.setProperty('--cy', `${(y / height) * 100}%`);
    if (!button.hasPointerCapture(e.pointerId)) return;
    ctx.beginPath();
    ctx.moveTo(previous?.x ?? x - 0.1, previous?.y ?? y);
    ctx.lineTo(x, y);
    ctx.stroke();
    if (x > -30 && x < width + 30 && y > -30 && y < height + 30) shed(x, y, 4);
    previous = { x, y };
    check();
  }
  button.addEventListener(
    'pointerdown',
    (e) => {
      if (done || !e.isPrimary || e.button !== 0) return;
      previous = null;
      button.setPointerCapture(e.pointerId);
      move(e);
    },
    { signal }
  );
  button.addEventListener('pointermove', move, { signal });
  button.addEventListener(
    'lostpointercapture',
    () => {
      previous = null;
      check(true);
    },
    { signal }
  );
  button.addEventListener(
    'click',
    (e) => {
      if (e.detail === 0) reveal();
    },
    { signal }
  );
  return {
    reveal,
    destroy() {
      controller.abort();
      cancelAnimationFrame(frame);
    },
  };
}
