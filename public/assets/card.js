/* Prescription card renderer. Draws the whole card on a 1080×1350 (4:5) canvas,
   so what you see on screen is exactly what the PNG download contains. */
(function () {
  const W = 1080, H = 1350;

  const THEMES = {
    midnight: {
      bg: ['#0b1021', '#141c38'], frame: 'rgba(196,208,255,0.22)', line: 'rgba(201,211,245,0.30)',
      star: '#dfe6ff', glow: 'rgba(201,211,245,0.20)', head: '#c9d3f5', gold: '#e6d8b0', moon: false, chart: false
    },
    constellation: {
      bg: ['#0d1330', '#1b2350'], frame: 'rgba(196,208,255,0.26)', line: 'rgba(214,222,250,0.48)',
      star: '#eef2ff', glow: 'rgba(214,222,250,0.28)', head: '#d3dbf7', gold: '#e9dcb6', moon: false, chart: true
    },
    moonrise: {
      bg: ['#111735', '#2a2852'], frame: 'rgba(214,206,240,0.24)', line: 'rgba(222,214,245,0.30)',
      star: '#f1eefc', glow: 'rgba(230,216,176,0.18)', head: '#d9d2f2', gold: '#e6d8b0', moon: true, chart: false
    }
  };

  const LABELS = {
    en: { brand: 'UNTRANSLATED FEELINGS', nuance: 'WHAT IT FEELS LIKE', rx: 'A GENTLE PRESCRIPTION', step: 'ONE SMALL STEP FOR TONIGHT' },
    ja: { brand: '名もなき感情の処方箋', nuance: 'この気持ちのニュアンス', rx: 'そっと寄り添う処方箋', step: '今夜できる小さな一歩' }
  };

  const MOON = '#eef2ff', SUB = '#9aa5c4';
  // Rounded type, same as the page (Zen Maru Gothic, then system rounded fallbacks).
  const SANS = '"Zen Maru Gothic",ui-rounded,"Hiragino Maru Gothic ProN","SF Pro Rounded","Arial Rounded MT Bold","Yu Gothic UI",Meiryo,sans-serif';
  const SERIF = SANS;

  function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // Word wrap that handles both English (by word) and Japanese (by character, with light kinsoku).
  const NO_START = '、。，．,.」』）)!！?？ー…・ぁぃぅぇぉっゃゅょァィゥェォッャュョ”’';
  function wrap(ctx, text, maxW) {
    const tokens = text.match(/[　-ヿ㐀-鿿＀-￯]|[^\s　-ヿ㐀-鿿＀-￯]+|\s+/g) || [];
    const lines = []; let line = '';
    for (const tk of tokens) {
      if (/^\s+$/.test(tk)) { if (line) line += ' '; continue; }
      const test = line + tk;
      if (ctx.measureText(test).width <= maxW || !line.trim() || NO_START.includes(tk)) { line = test; }
      else { lines.push(line.trimEnd()); line = tk; }
    }
    if (line.trim()) lines.push(line.trimEnd());
    // Avoid a lonely 1–2 character last line in Japanese (e.g. "部。"): pull two characters down.
    const n = lines.length;
    if (n > 1 && /[　-鿿]/.test(lines[n - 1]) && [...lines[n - 1]].length <= 2) {
      const prev = [...lines[n - 2]];
      lines[n - 1] = prev.splice(-2).join('') + lines[n - 1];
      lines[n - 2] = prev.join('');
    }
    return lines;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  function setSpacing(ctx, px) { if ('letterSpacing' in ctx) ctx.letterSpacing = px + 'px'; }

  function background(ctx, th, rand) {
    const g = ctx.createLinearGradient(0, 0, W * 0.3, H);
    g.addColorStop(0, th.bg[0]); g.addColorStop(1, th.bg[1]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // soft haze
    const haze = ctx.createRadialGradient(W * 0.75, H * 0.05, 10, W * 0.75, H * 0.05, W * 0.9);
    haze.addColorStop(0, 'rgba(60,76,140,0.28)'); haze.addColorStop(1, 'rgba(60,76,140,0)');
    ctx.fillStyle = haze; ctx.fillRect(0, 0, W, H);
    // tiny stars
    for (let i = 0; i < 170; i++) {
      const r = rand() < 0.93 ? 0.6 + rand() * 1.0 : 1.6 + rand() * 0.8;
      ctx.globalAlpha = 0.12 + rand() * 0.4;
      ctx.fillStyle = r > 1.6 ? '#f3efe0' : th.star;
      ctx.beginPath(); ctx.arc(rand() * W, rand() * H, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (th.moon) {
      ctx.save();
      const mx = W - 190, my = 205, mr = 62;
      const glow = ctx.createRadialGradient(mx, my, mr * 0.6, mx, my, mr * 3);
      glow.addColorStop(0, 'rgba(230,216,176,0.16)'); glow.addColorStop(1, 'rgba(230,216,176,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(mx, my, mr * 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#efe6c8'; ctx.globalAlpha = 0.85;
      ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();
      ctx.globalCompositeOperation = 'destination-out'; ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.arc(mx + 26, my - 16, mr * 0.92, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      // repaint background under the cut-out
      ctx.save(); ctx.globalCompositeOperation = 'destination-over';
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
    }
    if (th.chart) {
      ctx.save(); ctx.strokeStyle = 'rgba(196,208,255,0.07)'; ctx.lineWidth = 1.2;
      for (let i = 1; i <= 4; i++) { ctx.beginPath(); ctx.arc(W / 2, 300, 110 * i, 0, Math.PI * 2); ctx.stroke(); }
      ctx.restore();
    }
  }

  function constellation(ctx, th, rand, cx, cy, spanX, spanY) {
    const n = 6 + Math.floor(rand() * 3);
    const pts = Array.from({ length: n }, () => ({ x: cx + (rand() - 0.5) * spanX, y: cy + (rand() - 0.5) * spanY, r: 2.6 + rand() * 3.2 }));
    pts.sort((a, b) => a.x - b.x);
    ctx.save();
    ctx.strokeStyle = th.line; ctx.lineWidth = th.chart ? 2 : 1.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < n; i++) ctx.lineTo(pts[i].x, pts[i].y);
    const a = Math.floor(n / 2), b = Math.min(n - 1, a + 2);
    ctx.moveTo(pts[a].x, pts[a].y); ctx.lineTo(pts[b].x, pts[b].y - 30 * (rand() - 0.5));
    ctx.stroke();
    for (const p of pts) {
      const gl = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 6);
      gl.addColorStop(0, th.glow); gl.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = th.star; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // Lay out text blocks at a given scale; returns ops + total height.
  function layout(ctx, d, lang, s) {
    const L = LABELS[lang];
    const innerW = W - 2 * 120;
    const ops = []; let y = 0;
    const isJa = lang === 'ja';

    // everyday label
    ctx.font = `400 ${Math.round(30 * s)}px ${SANS}`;
    const labelText = isJa ? `「${d.label}」` : `“${d.label}”`;
    for (const ln of wrap(ctx, labelText, innerW)) { ops.push({ t: ln, font: ctx.font, color: SUB, align: 'center', y: y + 30 * s }); y += 46 * s; }
    y += 18 * s;
    // name
    const nameSize = (d.name.length > (isJa ? 12 : 22) ? 64 : 80) * s;
    ctx.font = `700 ${Math.round(nameSize)}px ${SERIF}`;
    for (const ln of wrap(ctx, d.name, innerW)) { ops.push({ t: ln, font: ctx.font, color: MOON, align: 'center', y: y + nameSize }); y += nameSize * 1.28; }
    y += 20 * s;
    ops.push({ divider: true, y: y + 10 * s }); y += 54 * s;

    const blocks = [[L.nuance, d.nuance], [L.rx, d.prescription], [L.step, d.action]];
    blocks.forEach(([head, body], i) => {
      ctx.font = `600 ${Math.round(21 * s)}px ${SANS}`;
      ops.push({ t: head, font: ctx.font, color: 'HEAD', align: 'left', y: y + 21 * s, spacing: isJa ? 2 : 3 });
      y += 40 * s;
      const bodySize = (i === 1 ? 36 : 31) * s;
      ctx.font = `${i === 1 ? 500 : 400} ${Math.round(bodySize)}px ${i === 1 ? SERIF : SANS}`;
      for (const ln of wrap(ctx, body, innerW)) { ops.push({ t: ln, font: ctx.font, color: i === 1 ? MOON : '#d5dcf2', align: 'left', y: y + bodySize }); y += bodySize * 1.55; }
      y += 32 * s;
    });
    return { ops, height: y - 32 * s };
  }

  function render(canvas, d, opts) {
    const lang = opts.lang, th = THEMES[opts.theme] || THEMES.midnight;
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    const rand = rng(hash(opts.seed + ':' + opts.theme));
    setSpacing(ctx, 0);
    background(ctx, th, rand);

    // frame
    ctx.strokeStyle = th.frame; ctx.lineWidth = 1.5; roundRect(ctx, 44, 44, W - 88, H - 88, 28); ctx.stroke();
    ctx.fillStyle = th.gold; ctx.globalAlpha = 0.7; ctx.font = `20px ${SANS}`; ctx.textAlign = 'center';
    [[44, 44], [W - 44, 44], [44, H - 44], [W - 44, H - 44]].forEach(([x, y]) => ctx.fillText('✦', x, y + 7));
    ctx.globalAlpha = 1;

    // header
    ctx.font = `600 20px ${SANS}`; ctx.fillStyle = th.head; ctx.globalAlpha = 0.85;
    setSpacing(ctx, lang === 'ja' ? 3 : 5);
    ctx.textAlign = 'left'; ctx.fillText(LABELS[lang].brand, 120, 128);
    ctx.textAlign = 'right'; ctx.fillText(opts.no, W - 120, 128);
    setSpacing(ctx, 0); ctx.globalAlpha = 1;

    // constellation (seeded by the feeling, so each feeling has "its own" constellation), softly behind the companion
    ctx.save(); ctx.globalAlpha = opts.charImg ? 0.55 : 1;
    constellation(ctx, th, rng(hash(opts.seed)), th.moon ? W / 2 - 90 : W / 2, 290, th.moon ? 520 : 700, 200);
    ctx.restore();

    // companion character + its name
    let top = 440;
    if (opts.charImg) {
      const size = 300;
      ctx.drawImage(opts.charImg, W / 2 - size / 2, 128, size, size);
      if (opts.charName) {
        ctx.font = `500 26px ${SANS}`; ctx.fillStyle = th.gold; ctx.textAlign = 'center'; ctx.globalAlpha = 0.9;
        setSpacing(ctx, 2); ctx.fillText(`✦ ${opts.charName} ✦`, W / 2, 448); setSpacing(ctx, 0); ctx.globalAlpha = 1;
      }
      top = 482;
    }

    // text, shrink-to-fit between the companion and footer
    const bottom = H - 150;
    let s = 1, lay = layout(ctx, d, lang, s);
    while (lay.height > bottom - top && s > 0.62) { s -= 0.04; lay = layout(ctx, d, lang, s); }
    const offset = top + Math.max(0, (bottom - top - lay.height) / 2.4);
    for (const op of lay.ops) {
      if (op.divider) {
        const y = offset + op.y;
        ctx.strokeStyle = th.frame; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(W / 2 - 150, y); ctx.lineTo(W / 2 - 26, y); ctx.moveTo(W / 2 + 26, y); ctx.lineTo(W / 2 + 150, y); ctx.stroke();
        ctx.fillStyle = th.gold; ctx.font = `22px ${SANS}`; ctx.textAlign = 'center'; ctx.fillText('✦', W / 2, y + 8);
        continue;
      }
      ctx.font = op.font; ctx.fillStyle = op.color === 'HEAD' ? th.gold : op.color; ctx.textAlign = op.align;
      setSpacing(ctx, op.spacing || 0);
      if (op.color === 'HEAD') ctx.globalAlpha = 0.85;
      ctx.fillText(op.t, op.align === 'center' ? W / 2 : 120, offset + op.y);
      ctx.globalAlpha = 1; setSpacing(ctx, 0);
    }

    // footer
    ctx.font = `400 20px ${SANS}`; ctx.fillStyle = SUB; ctx.globalAlpha = 0.85;
    ctx.textAlign = 'left'; ctx.fillText(opts.date, 120, H - 96);
    ctx.textAlign = 'right'; ctx.fillText(opts.site, W - 120, H - 96);
    ctx.globalAlpha = 1;
  }

  // Web fonts load lazily (and Japanese is split into many subsets), so ask for exactly the
  // glyphs the card needs before drawing; resolves quickly once cached, or after 2.5 s at most.
  function fontsFor(d, lang, extra) {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    const L = LABELS[lang];
    const text = [d.label, d.name, d.nuance, d.prescription, d.action, L.brand, L.nuance, L.rx, L.step, extra || '', '「」“”0123456789No.∞✦'].join('');
    const loads = [400, 500, 600, 700].map((wt) => document.fonts.load(`${wt} 32px "Zen Maru Gothic"`, text).catch(() => {}));
    return Promise.race([Promise.all(loads), new Promise((r) => setTimeout(r, 2500))]);
  }

  window.UF_CARD = { render, fontsFor, THEMES: Object.keys(THEMES) };
})();
