/** A single transient canvas, in 360 × 560 card units. Pixels sample the actual
 * foil and reverse textures; no readbacks or per-frame React state updates. */
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};
const palette = ['#ffe689', '#fff', '#c7ddff', '#a3aeff', '#fffad2'];
const rand = Math.random;

function glow(c: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  const light = c.createRadialGradient(x, y, 0, x, y, r);
  light.addColorStop(0, '#fff');
  light.addColorStop(0.16, color);
  light.addColorStop(1, 'transparent');
  c.fillStyle = light;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}

export function createBurst(canvas: HTMLCanvasElement, wrapper: HTMLImageElement, reverse: HTMLImageElement) {
  const c = canvas.getContext('2d');
  if (!c) return null;
  const sparks = Array.from({ length: 220 }, () => ({ x: rand(), y: rand(), life: rand(), size: rand() * 9 + 2 }));
  const pieces = Array.from({ length: 20 * 31 }, (_, i) => {
    const col = i % 20,
      row = Math.floor(i / 20),
      x = (col - 9.5) * 18,
      y = ((row - 15) * 560) / 31;
    const angle = Math.atan2(y, x) + rand() * 1.55 - 0.77;
    return { col, row, x, y, angle, d: 145 + rand() * 230, z: rand() - 0.5, spin: rand() * 6 - 3, lag: rand() * 0.12 };
  });
  // Delay resetting the canvas until the next draw so the last assembled frame
  // stays visible until React presents the card back.
  return function render(rip: number, phase: number, elapsed: number, direction: number) {
    c.setTransform(1, 0, 0, 1, 540, 560);
    c.clearRect(-540, -560, 1080, 1120);
    const tear = -213,
      tip = (rip * 360 - 180) * direction;
    if (phase === 0) {
      c.save();
      c.beginPath();
      c.moveTo(-180 * direction, 280);
      for (let j = 0; j <= 90; j++) {
        const x = (j * 4 - 180) * direction;
        c.lineTo(x, j / 90 < rip ? tear + Math.sin(j * 123) * 4 : -280);
      }
      c.lineTo(180 * direction, 280);
      c.clip();
      if (wrapper.naturalWidth) c.drawImage(wrapper, -180, -280, 360, 560);
      c.restore();
    } else {
      const flash = Math.sin(phase * Math.PI);
      c.save();
      c.globalCompositeOperation = 'lighter';
      c.globalAlpha = flash * 0.92;
      glow(c, 0, 0, 480, '#8460ff');
      for (let i = 0; i < 27; i++) {
        c.rotate(0.233);
        c.fillStyle = '#d3adff18';
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(24, 550);
        c.lineTo(-25, 535);
        c.fill();
      }
      c.restore();
      const source = phase < 0.52 ? wrapper : reverse;
      if (source.naturalWidth) {
        const w = source.naturalWidth / 20,
          h = source.naturalHeight / 31;
        for (const p of pieces) {
          const t = smooth((phase - p.lag) / 0.88),
            flying = Math.sin(t * Math.PI);
          const ang = p.angle + 0.65 * Math.sin(t * Math.PI * 2);
          const dx = p.x * (1 - 0.46 * flying) + Math.cos(ang) * p.d * flying;
          const dy = p.y * (1 - 0.46 * flying) + Math.sin(ang) * p.d * flying * 1.18;
          const scale = (1 + flying * p.z * 1.65) * (1 - 0.37 * flying);
          c.save();
          c.translate(dx, dy);
          c.rotate(p.spin * flying);
          c.scale(scale, scale);
          const face = Math.cos(p.spin * 2.7 * flying);
          if (flying > 0.06) {
            c.fillStyle = face > 0 ? '#afbafa' : '#6337c3';
            c.fillRect(-9, -9 * Math.abs(face), 18, Math.abs(face) * 18 + 4 * flying);
          }
          c.scale(1, face);
          c.drawImage(source, p.col * w, p.row * h, w, h, -9.25, -9.25, 18.5, 18.6);
          if (flying > 0) {
            c.fillStyle = `rgba(229,212,255,${(1 - Math.abs(face)) * 0.7 * flying})`;
            c.fillRect(-9, -9, 18, 18);
          }
          c.restore();
        }
      }
      const white = smooth((phase - 0.66) / 0.14) * (1 - smooth((phase - 0.81) / 0.16));
      if (white > 0) {
        c.save();
        c.globalAlpha = white * 0.95;
        c.globalCompositeOperation = 'lighter';
        glow(c, 0, 0, 415, '#bbe1ff');
        c.restore();
      }
    }
    c.save();
    c.globalCompositeOperation = 'lighter';
    if (phase < 0.25) {
      c.globalAlpha = 1 - phase * 4;
      c.save();
      c.translate(tip, tear);
      c.scale(direction, 1);
      const edge = c.createLinearGradient(-360 * rip, 0, 0, 0);
      edge.addColorStop(0, '#ffc47044');
      edge.addColorStop(1, 'white');
      c.fillStyle = edge;
      c.shadowColor = '#ffb84d';
      c.shadowBlur = 13;
      c.fillRect(-rip * 353, -3, rip * 353, 6);
      c.shadowBlur = 0;
      for (let i = 0; i < 25; i++) {
        const x = (-rip * 353 * i) / 25;
        c.fillStyle = '#ffd27027';
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x - 8 + x * 0.16, -45 - 135 * Math.abs(Math.sin(i + elapsed * 0.008)));
        c.lineTo(x + 8 + x * 0.17, -60 - 106 * Math.abs(Math.sin(i + elapsed * 0.008)));
        c.fill();
      }
      glow(c, 0, 0, 95, '#ffdc7f');
      c.restore();
    }
    for (const [i, p] of sparks.entries()) {
      const life = (elapsed * 0.00155 + p.life) % 1;
      const spread = smooth(phase * 3.8),
        height = (p.y - 0.5) * 815;
      const x =
        (tip * (1 - p.x) - direction * 180 * p.x + life * (p.y - 0.5) * 190) * (1 - spread) +
        (p.x - 0.5) * 720 * spread;
      const y = (tear - 200 * life * (0.3 + p.y)) * (1 - spread) + (height - life * 95) * spread;
      c.save();
      c.translate(x, y);
      c.rotate(p.y * 5 + life * 4);
      c.globalAlpha = (1 - life) * (1 - smooth((phase - 0.84) / 0.16));
      c.fillStyle = palette[i % palette.length];
      c.fillRect(0, 0, p.size, p.size);
      c.restore();
    }
    c.restore();
  };
}
