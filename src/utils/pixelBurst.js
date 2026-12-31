/* =========================================================================
   MONOCHROME 8-BIT PIXEL CONFETTI BURST (Rookery #111726 Squares & Crosses)
   Zero dependencies, auto-removes its overlay canvas after ~720ms.
   ========================================================================= */

export function triggerPixelBurst(clientX, clientY) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return;
  }

  const canvas = document.createElement('canvas');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = window.innerWidth;
  const H = window.innerHeight;
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  canvas.style.cssText =
    'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:220;';
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const particles = [];
  const count = 24;
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
    const speed = 2.4 + Math.random() * 5.2;
    particles.push({
      x: clientX,
      y: clientY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 2.4,
      size: Math.random() > 0.4 ? 5 : 3,
      kind: i % 3 === 0 ? 'cross' : 'sq',
      alpha: 1
    });
  }

  const start = performance.now();
  const duration = 720;

  function tick(now) {
    const elapsed = now - start;
    const t = Math.min(1, elapsed / duration);
    ctx.clearRect(0, 0, W, H);

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.22;
      p.vx *= 0.985;
      p.alpha = Math.max(0, 1 - t * t);

      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = '#111726';
      const rx = Math.round(p.x);
      const ry = Math.round(p.y);
      if (p.kind === 'cross') {
        ctx.fillRect(rx - 3, ry - 1, 7, 2);
        ctx.fillRect(rx - 1, ry - 3, 2, 7);
      } else {
        ctx.fillRect(rx, ry, p.size, p.size);
      }
    }

    if (t < 1) {
      requestAnimationFrame(tick);
    } else {
      canvas.remove();
    }
  }

  requestAnimationFrame(tick);
}
