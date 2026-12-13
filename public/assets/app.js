/* Untranslated Feelings — finder, card generation, download & share.
   Runs entirely in the browser; nothing typed here is sent anywhere. */
(function () {
  'use strict';
  const CFG = window.UF_CONFIG;
  const FEELINGS = window.UF_FEELINGS, CATS = window.UF_CATEGORIES, MOODS = window.UF_MOODS;
  const $ = (s) => document.querySelector(s);
  const lang = () => window.UF_LANG.get();

  const T = {
    en: {
      all: 'All', any: 'Any', category: 'Theme', mood: 'Mood', companion: 'Tonight’s companion',
      none: 'No feelings here yet. Try another theme or mood — or describe it in your own words above.',
      matchHint: (n) => n + ' feeling' + (n === 1 ? '' : 's') + ' that might be close.',
      customHint: 'No close match — so here is a card in your own words. Similar feelings are listed below.',
      customHintNone: 'No close match — so here is a card in your own words. You can also browse all feelings below.',
      emptyAsk: 'Write a few words first — anything is fine.',
      copied: 'Copied. Paste it wherever you like.',
      copyFail: 'Could not copy automatically — please select the text below.',
      saved: 'Saved as an image.',
      shareTitle: 'Untranslated Feelings',
      shareText: (d) => `Tonight’s feeling: “${d.name}”\n(${d.label})\n\n${d.prescription}`,
      cardAlt: (d) => `Prescription card: ${d.name}. ${d.nuance} ${d.prescription} ${d.action}`,
      themes: { midnight: 'Midnight', constellation: 'Constellation', moonrise: 'Moonrise' }
    },
    ja: {
      all: 'すべて', any: '指定なし', category: 'テーマ', mood: '気分', companion: '今夜のおともだち',
      none: 'この組み合わせにはまだ感情がありません。テーマや気分を変えるか、上の欄に自分の言葉で書いてみてください。',
      matchHint: (n) => '近いかもしれない気持ちが ' + n + ' 件あります。',
      customHint: 'ぴったりの言葉が見つからなかったので、あなたの言葉でカードをつくりました。近い気持ちは下に並んでいます。',
      customHintNone: 'ぴったりの言葉が見つからなかったので、あなたの言葉でカードをつくりました。下からすべての気持ちも眺められます。',
      emptyAsk: 'まずは一言だけ書いてみてください。うまく言えなくて大丈夫です。',
      copied: 'コピーしました。好きな場所に貼り付けてください。',
      copyFail: '自動でコピーできませんでした。下のテキストを選択してコピーしてください。',
      saved: '画像として保存しました。',
      shareTitle: '名もなき感情の処方箋',
      shareText: (d) => `今夜の気持ち：「${d.name}」\n（${d.label}）\n\n${d.prescription}`,
      cardAlt: (d) => `処方箋カード：${d.name}。${d.nuance}${d.prescription}${d.action}`,
      themes: { midnight: '真夜中', constellation: '星座', moonrise: '月の出' }
    }
  };

  const state = { cat: null, mood: null, query: '', selected: null, custom: null, theme: 'midnight' };

  /* ---------- helpers ---------- */
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s).toLowerCase().normalize('NFKC').replace(/[’']/g, "'").trim();
  const siteReady = () => CFG.SITE_URL && !/__SITE_URL__/.test(CFG.SITE_URL);

  function score(f, q) {
    if (!q) return 0;
    let sc = 0;
    const tokens = q.split(/[\s、。,.!?！？・/]+/).filter((t) => t.length >= 2);
    ['en', 'ja'].forEach((l) => {
      const d = f[l];
      const label = norm(d.label), name = norm(d.name);
      if (label.includes(q) || (q.length >= 4 && q.includes(label))) sc += 6;
      if (name.includes(q)) sc += 4;
      d.kw.forEach((k) => { const kk = norm(k); if (q.includes(kk) || (q.length >= 2 && kk.includes(q))) sc += 3; });
      tokens.forEach((t) => { if (label.includes(t)) sc += 1; });
    });
    return sc;
  }

  function current() {
    const L = lang();
    if (state.custom) {
      const c = window.UF_CUSTOM[L];
      return { id: 'custom', no: 'No. ∞', d: { ...c, name: c.name.replace('{words}', state.custom) } };
    }
    const i = FEELINGS.findIndex((f) => f.id === state.selected);
    if (i < 0) return null;
    return { id: FEELINGS[i].id, no: 'No. ' + String(i + 1).padStart(2, '0'), d: FEELINGS[i][L] };
  }

  function shareUrl() {
    if (!siteReady()) return '';
    const base = CFG.SITE_URL.replace(/\/$/, '') + '/';
    return state.custom ? base : base + '?f=' + encodeURIComponent(state.selected) + (lang() === 'ja' ? '&lang=ja' : '');
  }

  function shareText() {
    const c = current(); if (!c) return '';
    const L = lang();
    const tags = (CFG.HASHTAGS[L] || []).map((h) => '#' + h).join(' ');
    const comp = companion(c.id);
    const withComp = comp ? (L === 'ja' ? `今夜のおともだち：${comp.ja.name}` : `Tonight’s companion: ${comp.en.name}`) : '';
    return [T[L].shareText(c.d), withComp, [tags, shareUrl()].filter(Boolean).join(' ')].filter(Boolean).join('\n\n');
  }

  /* ---------- finder ---------- */
  function renderChips() {
    const L = lang();
    $('#cat-chips').innerHTML = `<span class="label">${esc(T[L].category)}</span>` +
      [{ id: null, [L]: T[L].all }, ...CATS].map((c) =>
        `<button type="button" class="chip" data-cat="${c.id || ''}" aria-pressed="${state.cat === c.id}">${esc(c[L])}</button>`).join('');
    $('#mood-chips').innerHTML = `<span class="label">${esc(T[L].mood)}</span>` +
      [{ id: null, [L]: T[L].any }, ...MOODS].map((m) =>
        `<button type="button" class="chip" data-mood="${m.id || ''}" aria-pressed="${state.mood === m.id}">${esc(m[L])}</button>`).join('');
  }

  function filtered() {
    const q = norm(state.query);
    let list = FEELINGS.filter((f) => (!state.cat || f.cat === state.cat) && (!state.mood || f.moods.includes(state.mood)));
    if (q) {
      list = list.map((f) => ({ f, s: score(f, q) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).map((x) => x.f);
    }
    return list;
  }

  function renderList() {
    const L = lang();
    const list = filtered();
    $('#feelings').innerHTML = list.length
      ? list.map((f) => {
          const comp = companion(f.id);
          const art = comp ? `<span class="f-art" aria-hidden="true">${window.UF_CHARS.svg(comp)}</span>` : '';
          return `<li><button type="button" class="feeling${comp ? ' has-art' : ''}" data-id="${f.id}" aria-current="${state.selected === f.id && !state.custom}">
          ${art}<span class="f-text"><span class="f-label">${esc(f[L].label)}</span><span class="f-name">${esc(f[L].name)}</span></span></button></li>`;
        }).join('')
      : `<li class="empty">${esc(T[L].none)}</li>`;
    if (state.query && !state.custom) $('#hint').textContent = list.length ? T[L].matchHint(list.length) : '';
  }

  /* ---------- card ---------- */
  const companion = (id) => (window.UF_COMPANIONS || {})[id] || null;

  function renderCard(animate) {
    const c = current(); if (!c) return;
    const L = lang();
    const site = siteReady() ? new URL(CFG.SITE_URL).host : CFG.SITE_NAME[L];
    const date = new Intl.DateTimeFormat(L === 'ja' ? 'ja-JP' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date());
    const canvas = $('#card');
    const comp = companion(c.id);
    const opts = { lang: L, theme: state.theme, no: c.no, seed: c.id === 'custom' ? state.custom : c.id, date, site, charName: comp ? comp[L].name : '' };
    const key = JSON.stringify(opts);
    renderCard.key = key;
    // Draw right away (cached companion if ready), then redraw once the font glyphs and character image are in.
    const imgP = comp ? window.UF_CHARS.image(c.id, comp) : Promise.resolve(null);
    window.UF_CARD.render(canvas, c.d, { ...opts, charImg: renderCard.imgs[c.id] || null });
    renderCard.ready = Promise.all([window.UF_CARD.fontsFor(c.d, L, opts.charName), imgP]).then(([, img]) => {
      renderCard.imgs[c.id] = img;
      if (renderCard.key === key) window.UF_CARD.render(canvas, c.d, { ...opts, charImg: img });
    });
    // Companion intro beside the card
    $('#companion').innerHTML = comp
      ? `<span class="companion-art" aria-hidden="true">${window.UF_CHARS.svg(comp)}</span>
         <span><span class="companion-label">${esc(T[L].companion)}</span><strong>${esc(comp[L].name)}</strong><span class="companion-intro">${esc(comp[L].intro)}</span></span>`
      : '';
    canvas.setAttribute('aria-label', T[L].cardAlt(c.d));
    $('#card-text').textContent = T[L].cardAlt(c.d);
    $('#share-preview').textContent = shareText();
    document.querySelectorAll('.swatch').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.theme === state.theme));
      b.querySelector('span').textContent = T[L].themes[b.dataset.theme];
      b.setAttribute('aria-label', T[L].themes[b.dataset.theme]);
    });
    const section = $('#card-section');
    const wasHidden = section.hidden;
    section.hidden = false;
    const frame = $('.card-frame');
    if (animate || wasHidden) { frame.classList.remove('shown'); requestAnimationFrame(() => requestAnimationFrame(() => frame.classList.add('shown'))); }
    if (animate) section.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }

  renderCard.imgs = {};

  function select(id) {
    state.selected = id; state.custom = null;
    $('#hint').textContent = '';
    renderList(); renderCard(true);
    try { history.replaceState(null, '', '?f=' + encodeURIComponent(id) + location.hash); } catch (e) {}
  }

  function ask() {
    const L = lang();
    const raw = $('#ask-input').value.trim();
    if (!raw) { $('#hint').textContent = T[L].emptyAsk; $('#ask-input').focus(); return; }
    state.query = raw;
    const q = norm(raw);
    const ranked = FEELINGS.map((f) => ({ f, s: score(f, q) })).sort((a, b) => b.s - a.s);
    if (ranked[0].s >= 3) { select(ranked[0].f.id); state.query = raw; renderList(); return; }
    state.custom = raw.slice(0, 40); state.selected = null;
    const similar = filtered().length;
    if (!similar) state.query = '';   // show the full list instead of an empty one
    renderList();
    $('#ask-input').value = raw;
    $('#hint').textContent = similar ? T[L].customHint : T[L].customHintNone;
    try { history.replaceState(null, '', location.pathname); } catch (e) {}
    renderCard(true);
  }

  /* ---------- actions ---------- */
  function toast(msg) { const t = $('#toast'); t.textContent = msg; clearTimeout(toast.t); toast.t = setTimeout(() => { t.textContent = ''; }, 3500); }

  async function download() {
    const c = current(); if (!c) return;
    await renderCard.ready;
    $('#card').toBlob((blob) => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `untranslated-feeling-${c.id}-${state.theme}.png`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      toast(T[lang()].saved);
    }, 'image/png');
  }

  async function copy() {
    const text = shareText();
    try { await navigator.clipboard.writeText(text); toast(T[lang()].copied); }
    catch (e) {
      const r = document.createRange(); r.selectNodeContents($('#share-preview'));
      const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
      toast(T[lang()].copyFail);
    }
  }

  function shareX() {
    window.open('https://x.com/intent/post?text=' + encodeURIComponent(shareText()), '_blank', 'noopener');
  }

  async function shareNative() {
    const c = current(); if (!c) return;
    const text = shareText();
    try {
      await renderCard.ready;
      const blob = await new Promise((r) => $('#card').toBlob(r, 'image/png'));
      const file = new File([blob], `untranslated-feeling-${c.id}.png`, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], text, title: T[lang()].shareTitle });
      else await navigator.share({ text, title: T[lang()].shareTitle });
    } catch (e) { /* user cancelled */ }
  }

  /* ---------- products (from config) ---------- */
  function renderProducts() {
    const L = lang();
    $('#products').innerHTML = CFG.PRODUCTS.map((p) => `
      <article class="panel product">
        <span class="p-icon" aria-hidden="true">${esc(p.icon || '✦')}</span>
        <h3>${esc(p.name[L])}</h3>
        <p>${esc(p.desc[L])}</p>
        ${p.price ? `<span class="price">${esc(p.price)}</span>` : ''}
        <a class="btn btn-primary" href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.cta[L])}</a>
      </article>`).join('');
    const linked = CFG.PRODUCTS.find((p) => p.id === CFG.CARD_LINK_PRODUCT);
    const a = $('#card-link');
    if (linked) { a.href = linked.url; a.textContent = CFG.CARD_LINK_TEXT[L]; a.hidden = false; } else a.hidden = true;
  }

  function renderAll() { renderChips(); renderList(); renderProducts(); if (!$('#card-section').hidden) renderCard(false); }

  /* ---------- wire up ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    $('#cat-chips').addEventListener('click', (e) => { const b = e.target.closest('[data-cat]'); if (!b) return; state.cat = b.dataset.cat || null; renderChips(); renderList(); });
    $('#mood-chips').addEventListener('click', (e) => { const b = e.target.closest('[data-mood]'); if (!b) return; state.mood = b.dataset.mood || null; renderChips(); renderList(); });
    $('#feelings').addEventListener('click', (e) => { const b = e.target.closest('[data-id]'); if (b) select(b.dataset.id); });
    $('#ask-input').addEventListener('input', (e) => { state.query = e.target.value; if (!state.query) $('#hint').textContent = ''; renderList(); });
    $('#ask-form').addEventListener('submit', (e) => { e.preventDefault(); ask(); });
    $('#themes').addEventListener('click', (e) => { const b = e.target.closest('[data-theme]'); if (!b) return; state.theme = b.dataset.theme; renderCard(false); });
    $('#btn-download').addEventListener('click', download);
    $('#btn-copy').addEventListener('click', copy);
    $('#btn-x').addEventListener('click', shareX);
    if (navigator.share) { $('#btn-share').hidden = false; $('#btn-share').addEventListener('click', shareNative); }
    $('#btn-again').addEventListener('click', () => { $('#finder').scrollIntoView({ behavior: 'smooth' }); $('#ask-input').focus({ preventScroll: true }); });
    document.addEventListener('langchange', renderAll);

    renderAll();
    const f = new URLSearchParams(location.search).get('f');
    if (f && FEELINGS.some((x) => x.id === f)) { state.selected = f; renderList(); renderCard(false); }
  });
})();
