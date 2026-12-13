/* Background: stars drifting slowly downward like quiet snow, softly twinkling.
   - Fall speed 4–16 px/s with a gentle sideways sway; nearer (bigger) stars fall a little faster.
   - A few larger stars carry a faint four-point glint that brightens and fades over several seconds.
   - ~30 fps, pauses when the tab is hidden, static under prefers-reduced-motion. */
(function () {
  const canvas = document.getElementById('sky');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let stars = [], w = 0, h = 0, dpr = 1, raf = 0, last = 0, prev = 0;

  function makeStar(y) {
    const depth = Math.random();                 // 0 = far, 1 = near
    const big = Math.random() < 0.08;
    return {
      x: Math.random() * w,
      y: y === undefined ? Math.random() * h : y,
      r: big ? 1.2 + Math.random() * 0.7 : 0.35 + depth * 0.8,
      vy: 4 + depth * 9 + (big ? 3 : 0),         // px per second
      swayAmp: 4 + Math.random() * 10,
      swayPeriod: 9000 + Math.random() * 9000,
      base: 0.25 + depth * 0.35,
      amp: 0.15 + Math.random() * 0.2,
      period: 3000 + Math.random() * 4000,       // twinkle cycle 3–7 s
      phase: Math.random() * Math.PI * 2,
      glint: big && Math.random() < 0.7,
      warm: Math.random() < 0.12
    };
  }

  function seed() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(Math.min(170, (w * h) / 9500));
    stars = Array.from({ length: count }, () => makeStar());
  }

  function drawStar(s, x, a) {
    const color = s.warm ? '243,236,214' : '223,230,255';
    ctx.fillStyle = `rgba(${color},${a})`;
    ctx.beginPath(); ctx.arc(x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
    if (s.glint) {
      // soft halo + thin cross, only visible near the top of the twinkle
      const g = Math.max(0, a - 0.45) * 1.6;
      if (g > 0.02) {
        const halo = ctx.createRadialGradient(x, s.y, 0, x, s.y, s.r * 7);
        halo.addColorStop(0, `rgba(${color},${0.22 * g})`); halo.addColorStop(1, `rgba(${color},0)`);
        ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(x, s.y, s.r * 7, 0, Math.PI * 2); ctx.fill();
        const len = s.r * (5 + 4 * g);
        ctx.strokeStyle = `rgba(${color},${0.35 * g})`; ctx.lineWidth = 0.6;
        ctx.beginPath(); ctx.moveTo(x - len, s.y); ctx.lineTo(x + len, s.y); ctx.moveTo(x, s.y - len); ctx.lineTo(x, s.y + len); ctx.stroke();
      }
    }
  }

  function frame(t, dt) {
    ctx.clearRect(0, 0, w, h);
    for (const s of stars) {
      if (dt) {
        s.y += s.vy * dt / 1000;
        if (s.y - s.r * 8 > h) Object.assign(s, makeStar(-10), { x: Math.random() * w });
      }
      const x = s.x + (reduce.matches ? 0 : s.swayAmp * Math.sin(t / s.swayPeriod * Math.PI * 2 + s.phase));
      const a = reduce.matches ? s.base + 0.1 : s.base + s.amp * Math.sin(t / s.period * Math.PI * 2 + s.phase);
      drawStar(s, x, Math.max(0.06, Math.min(0.9, a)));
    }
  }

  function loop(t) {
    raf = requestAnimationFrame(loop);
    if (t - last < 33) return;
    const dt = prev ? Math.min(t - prev, 100) : 0;  // clamp so a stalled tab doesn't jump
    prev = t; last = t;
    frame(t, dt);
  }

  function start() {
    cancelAnimationFrame(raf); prev = 0;
    if (reduce.matches || document.hidden) { frame(0, 0); return; }
    raf = requestAnimationFrame(loop);
  }

  seed(); start();
  let rt;
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { seed(); start(); }, 200); });
  document.addEventListener('visibilitychange', start);
  if (reduce.addEventListener) reduce.addEventListener('change', start);
})();
