/* Background starfield: small, dim stars that breathe very slowly (6–14 s cycles)
   and drift a few pixels per minute. Draws ~15 fps, pauses when the tab is hidden,
   and becomes a single static frame under prefers-reduced-motion. */
(function () {
  const canvas = document.getElementById('sky');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let stars = [], w = 0, h = 0, dpr = 1, raf = 0, last = 0;

  function seed() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(Math.min(180, (w * h) / 9000));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() < 0.92 ? 0.4 + Math.random() * 0.7 : 1.1 + Math.random() * 0.5,
      base: 0.25 + Math.random() * 0.45,
      amp: 0.08 + Math.random() * 0.16,
      period: 6000 + Math.random() * 8000,
      phase: Math.random() * Math.PI * 2,
      drift: (Math.random() - 0.5) * 0.0015   // px per ms → a few px per minute
    }));
  }

  function draw(t) {
    ctx.clearRect(0, 0, w, h);
    for (const s of stars) {
      const a = reduce.matches ? s.base : s.base + s.amp * Math.sin(t / s.period * Math.PI * 2 + s.phase);
      const x = reduce.matches ? s.x : (s.x + s.drift * t + w) % w;
      ctx.globalAlpha = Math.max(0.05, Math.min(0.85, a));
      ctx.fillStyle = s.r > 1.1 ? '#f3efe0' : '#dfe6ff';
      ctx.beginPath(); ctx.arc(x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function loop(t) {
    raf = requestAnimationFrame(loop);
    if (t - last < 66) return; // ~15 fps is plenty for slow breathing
    last = t; draw(t);
  }

  function start() {
    cancelAnimationFrame(raf);
    if (reduce.matches || document.hidden) { draw(0); return; }
    raf = requestAnimationFrame(loop);
  }

  seed(); start();
  let rt;
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { seed(); start(); }, 200); });
  document.addEventListener('visibilitychange', start);
  if (reduce.addEventListener) reduce.addEventListener('change', start);
})();
