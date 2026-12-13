/* Little night companions — original chibi characters built from SVG parts.
   UF_CHARS.svg(spec) returns a 200×200 SVG string, used inline in the list and drawn onto the card canvas.
   A spec: { body, color, top, eyes, mouth, blush, prop, extra }  (see PARTS below for the options). */
(function () {
  const OUT = '#2b3361';      // soft navy outline
  const INK = '#222a4f';      // eyes / mouth
  const GOLD = '#e9cf8f';
  const BLUSH = '#f2a7b5';
  const SW = 4.5;             // outline width

  const n = (v) => Math.round(v * 10) / 10;

  function starPath(cx, cy, R, r, pts = 5, rot = -90) {
    let d = '';
    for (let i = 0; i < pts * 2; i++) {
      const rad = (rot + i * 180 / pts) * Math.PI / 180, rr = i % 2 ? r : R;
      d += (i ? 'L' : 'M') + n(cx + rr * Math.cos(rad)) + ',' + n(cy + rr * Math.sin(rad));
    }
    return d + 'Z';
  }

  // Lighten / darken a hex colour.
  function shade(hex, amt) {
    const v = parseInt(hex.slice(1), 16);
    const f = (c) => Math.max(0, Math.min(255, Math.round(c + (amt > 0 ? (255 - c) : c) * amt)));
    return '#' + [f(v >> 16), f((v >> 8) & 255), f(v & 255)].map((c) => c.toString(16).padStart(2, '0')).join('');
  }

  /* ---------- bodies (each returns markup + where the head top is) ---------- */
  const BODIES = {
    round: (c) => ({ top: 58, svg: `<ellipse cx="100" cy="114" rx="62" ry="56" fill="${c}" stroke="${OUT}" stroke-width="${SW}"/>` }),
    moon: (c) => ({ top: 58, svg: `<ellipse cx="100" cy="114" rx="62" ry="56" fill="${c}" stroke="${OUT}" stroke-width="${SW}"/>
      <path d="M100,60 A60,54 0 0 0 100,168 A40,54 0 0 1 100,60Z" fill="${shade(c, -0.12)}" opacity="0.55"/>` }),
    drop: (c) => ({ top: 44, svg: `<path d="M100,42 C128,74 166,96 162,134 C158,170 42,170 38,134 C34,96 72,74 100,42Z" fill="${c}" stroke="${OUT}" stroke-width="${SW}" stroke-linejoin="round"/>` }),
    star: (c) => {
      const d = starPath(100, 118, 74, 46);
      return { top: 50, svg: `<path d="${d}" fill="${OUT}" stroke="${OUT}" stroke-width="20" stroke-linejoin="round"/>
        <path d="${d}" fill="${c}" stroke="${c}" stroke-width="11" stroke-linejoin="round"/>` };
    },
    cloud: (c) => {
      const cs = [[66, 124, 36], [100, 94, 42], [136, 122, 36], [100, 132, 46], [80, 108, 30], [122, 106, 30]];
      return { top: 56, svg: cs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + SW}" fill="${OUT}"/>`).join('') +
        cs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('') };
    }
  };

  /* ---------- tops (ears, hats…) drawn behind or over the head ---------- */
  const TOPS = {
    none: () => ({ back: '', front: '' }),
    cat: (c, t) => ({ back: `<path d="M64,${t + 18} L70,${t - 16} L94,${t + 4}Z M136,${t + 18} L130,${t - 16} L106,${t + 4}Z" fill="${c}" stroke="${OUT}" stroke-width="${SW}" stroke-linejoin="round"/>
      <path d="M72,${t + 8} L74,${t - 6} L86,${t + 4}Z M128,${t + 8} L126,${t - 6} L114,${t + 4}Z" fill="${BLUSH}" opacity="0.7"/>`, front: '' }),
    bunny: (c, t) => ({ back: `<ellipse cx="80" cy="${t - 22}" rx="12" ry="32" transform="rotate(-12 80 ${t - 22})" fill="${c}" stroke="${OUT}" stroke-width="${SW}"/>
      <ellipse cx="122" cy="${t - 18}" rx="12" ry="30" transform="rotate(22 122 ${t - 18})" fill="${c}" stroke="${OUT}" stroke-width="${SW}"/>
      <ellipse cx="80" cy="${t - 22}" rx="5" ry="20" transform="rotate(-12 80 ${t - 22})" fill="${BLUSH}" opacity="0.6"/>`, front: '' }),
    sprout: (c, t) => ({ back: '', front: `<path d="M100,${t + 4} C100,${t - 8} 100,${t - 14} 100,${t - 18}" stroke="#5f8f6c" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M100,${t - 16} C88,${t - 30} 74,${t - 22} 78,${t - 12} C86,${t - 8} 96,${t - 10} 100,${t - 16}Z" fill="#a9d4b0" stroke="${OUT}" stroke-width="3"/>
      <path d="M100,${t - 18} C110,${t - 34} 126,${t - 28} 122,${t - 18} C116,${t - 12} 106,${t - 12} 100,${t - 18}Z" fill="#a9d4b0" stroke="${OUT}" stroke-width="3"/>` }),
    leaf: (c, t) => ({ back: '', front: `<path d="${starPath(108, t - 6, 16, 8, 5, -80)}" fill="#e3b48c" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M108,${t - 6} L104,${t + 6}" stroke="${OUT}" stroke-width="3" stroke-linecap="round"/>` }),
    antenna: (c, t) => ({ back: `<path d="M100,${t + 6} Q96,${t - 14} 106,${t - 24}" stroke="${OUT}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
      front: `<path d="${starPath(107, t - 28, 11, 5)}" fill="${GOLD}" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>` }),
    nightcap: (c, t) => ({ back: '', front: `<path d="M62,${t + 16} C70,${t - 14} 112,${t - 30} 150,${t - 6} C134,${t - 4} 124,${t + 4} 138,${t + 14} Z" fill="#8f9fd6" stroke="${OUT}" stroke-width="${SW}" stroke-linejoin="round"/>
      <path d="M60,${t + 16} Q100,${t + 2} 140,${t + 14}" stroke="#eef2ff" stroke-width="9" fill="none" stroke-linecap="round"/>
      <circle cx="154" cy="${t - 6}" r="9" fill="#eef2ff" stroke="${OUT}" stroke-width="3"/>` }),
    partyhat: (c, t) => ({ back: '', front: `<path d="M84,${t + 8} L104,${t - 40} L122,${t + 6}Z" fill="#f2b8c6" stroke="${OUT}" stroke-width="${SW}" stroke-linejoin="round"/>
      <path d="M90,${t - 6} L116,${t - 10} M96,${t - 22} L111,${t - 24}" stroke="#eef2ff" stroke-width="4" stroke-linecap="round"/>
      <circle cx="104" cy="${t - 42}" r="7" fill="${GOLD}" stroke="${OUT}" stroke-width="3"/>` }),
    halo: (c, t) => ({ back: '', front: `<ellipse cx="100" cy="${t - 16}" rx="30" ry="9" fill="none" stroke="${GOLD}" stroke-width="5"/>
      <ellipse cx="100" cy="${t - 16}" rx="30" ry="9" fill="none" stroke="${OUT}" stroke-width="1.5" opacity="0.5"/>` })
  };

  /* ---------- faces ---------- */
  const EYES = {
    dot: () => eyePair((x) => `<circle cx="${x}" cy="112" r="5.5" fill="${INK}"/><circle cx="${x - 1.6}" cy="110" r="1.7" fill="#fff"/>`),
    wide: () => eyePair((x) => `<circle cx="${x}" cy="111" r="7.5" fill="${INK}"/><circle cx="${x - 2.4}" cy="108.6" r="2.6" fill="#fff"/>`),
    sparkle: () => eyePair((x) => `<circle cx="${x}" cy="111" r="8" fill="${INK}"/><circle cx="${x - 2.6}" cy="108" r="2.8" fill="#fff"/><circle cx="${x + 2.6}" cy="114" r="1.4" fill="#fff"/>`),
    closed: () => eyePair((x) => `<path d="M${x - 7},114 Q${x},105 ${x + 7},114" stroke="${INK}" stroke-width="3.6" fill="none" stroke-linecap="round"/>`),
    sleepy: () => eyePair((x) => `<path d="M${x - 7},111 Q${x},116 ${x + 7},111" stroke="${INK}" stroke-width="3.6" fill="none" stroke-linecap="round"/>`),
    teary: () => eyePair((x, i) => `<circle cx="${x}" cy="112" r="6" fill="${INK}"/><circle cx="${x - 1.8}" cy="109.8" r="2" fill="#fff"/>` +
      (i ? `<path d="M${x + 6},116 C${x + 3},122 ${x + 3},126 ${x + 6},127 C${x + 9},126 ${x + 9},122 ${x + 6},116Z" fill="#a9c7ff" stroke="${OUT}" stroke-width="1.5"/>` : '')),
    side: () => eyePair((x) => `<circle cx="${x + 3}" cy="112" r="5.5" fill="${INK}"/><circle cx="${x + 1.6}" cy="110" r="1.7" fill="#fff"/>`),
    worried: () => eyePair((x, i) => `<circle cx="${x}" cy="113" r="5.2" fill="${INK}"/><circle cx="${x - 1.5}" cy="111" r="1.6" fill="#fff"/>` +
      `<path d="${i ? `M${x - 5},100 L${x + 8},104` : `M${x - 8},104 L${x + 5},100`}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`),
    squeeze: () => eyePair((x, i) => `<path d="${i ? `M${x + 6},106 L${x - 5},112 L${x + 6},118` : `M${x - 6},106 L${x + 5},112 L${x - 6},118`}" stroke="${INK}" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
    dizzy: () => eyePair((x) => `<path d="M${x},112 m-6,0 a6,6 0 1,1 12,0 a4,4 0 1,1 -8,0 a2,2 0 1,1 4,0" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`)
  };
  function eyePair(fn) { return fn(82, 0) + fn(118, 1); }

  const MOUTHS = {
    smile: `<path d="M91,127 Q100,137 109,127" stroke="${INK}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`,
    tiny: `<path d="M95,128 Q100,132 105,128" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    o: `<ellipse cx="100" cy="130" rx="4" ry="4.8" fill="${INK}"/>`,
    flat: `<path d="M94,129 L106,129" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
    wobbly: `<path d="M90,130 q5,-4 10,0 t10,0" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`
  };

  /* ---------- props (held at the right hand, ~x150 y135) ---------- */
  const S = `stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"`;
  const PROPS = {
    none: '',
    mug: `<path d="M146,124 h26 v22 a8,8 0 0 1 -8,8 h-10 a8,8 0 0 1 -8,-8Z" fill="#f3e6c4" ${S}/><path d="M172,130 a7,7 0 0 1 0,14" fill="none" ${S}/>
      <path d="M154,118 q-4,-6 0,-12 M163,118 q-4,-6 0,-12" stroke="#eef2ff" stroke-width="2.6" fill="none" stroke-linecap="round" opacity="0.8"/>`,
    note: `<rect x="146" y="118" width="28" height="34" rx="3" fill="#eef2ff" ${S} transform="rotate(8 160 135)"/>
      <path d="M152,128 h16 M151,135 h16 M150,142 h10" stroke="#8f9fd6" stroke-width="2.4" stroke-linecap="round" transform="rotate(8 160 135)"/>`,
    photo: `<rect x="144" y="116" width="32" height="36" rx="2" fill="#eef2ff" ${S} transform="rotate(-8 160 134)"/>
      <rect x="149" y="121" width="22" height="20" fill="#8f9fd6" transform="rotate(-8 160 134)"/><circle cx="163" cy="127" r="3.5" fill="${GOLD}" transform="rotate(-8 160 134)"/>`,
    phone: `<rect x="148" y="112" width="24" height="40" rx="5" fill="#3a4374" ${S}/><rect x="152" y="117" width="16" height="28" rx="2" fill="#a9c7ff"/>
      <path d="M150,104 l4,4 M160,100 v6 M170,104 l-4,4" stroke="#a9c7ff" stroke-width="2.4" stroke-linecap="round" opacity="0.8"/>`,
    flower: `<path d="M158,152 C158,140 160,132 164,124" stroke="#5f8f6c" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      ${[0, 72, 144, 216, 288].map((a) => `<circle cx="${n(164 + 8 * Math.cos(a * Math.PI / 180))}" cy="${n(118 + 8 * Math.sin(a * Math.PI / 180))}" r="6.5" fill="#f2b8c6" ${S}/>`).join('')}
      <circle cx="164" cy="118" r="5" fill="${GOLD}" ${S}/>`,
    scarf: `<path d="M58,140 Q100,156 142,140 L144,152 Q100,168 56,152Z" fill="#c98f8f" ${S}/><path d="M124,152 l6,22 l12,-4 l-6,-20Z" fill="#c98f8f" ${S}/>`,
    star: `<path d="${starPath(164, 128, 15, 7)}" fill="${GOLD}" ${S}/>`,
    cup: `<path d="M148,120 h26 l-4,32 h-18Z" fill="#dfe8ff" fill-opacity="0.55" ${S}/><path d="M150,140 h22 l-2,12 h-18Z" fill="#a9c7ff"/>
      <path d="M160,104 v10" stroke="#a9c7ff" stroke-width="3" stroke-linecap="round"/>`,
    blanket: `<path d="M40,138 Q70,128 100,140 T160,136 L162,168 Q100,182 38,168Z" fill="#8f9fd6" ${S}/>
      <path d="M58,150 q8,4 16,0 M96,156 q8,4 16,0 M132,150 q8,4 16,0" stroke="#eef2ff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.7"/>`,
    lantern: `<path d="M162,104 v8" stroke="${OUT}" stroke-width="3"/>
      <rect x="151" y="112" width="22" height="28" rx="6" fill="#f3e6c4" ${S}/><path d="M162,120 q-5,7 0,12 q5,-5 0,-12Z" fill="#f0b96b"/>`,
    bundle: `<ellipse cx="146" cy="96" rx="40" ry="36" fill="#9fb1c8" ${S}/>
      <circle cx="132" cy="84" r="3" fill="#eef2ff" opacity="0.7"/><circle cx="156" cy="78" r="3" fill="#eef2ff" opacity="0.7"/><circle cx="166" cy="102" r="3" fill="#eef2ff" opacity="0.7"/><circle cx="144" cy="108" r="3" fill="#eef2ff" opacity="0.7"/>
      <path d="M140,60 q8,-12 16,0 q-8,8 -16,0Z" fill="#9fb1c8" ${S}/>`,
    key: `<circle cx="158" cy="122" r="9" fill="none" stroke="${GOLD}" stroke-width="5"/><circle cx="158" cy="122" r="9" fill="none" stroke="${OUT}" stroke-width="1.4"/>
      <path d="M164,129 L176,150 M170,140 l5,-3 M173,146 l5,-3" stroke="${GOLD}" stroke-width="5" stroke-linecap="round"/>`,
    letter: `<rect x="144" y="120" width="34" height="24" rx="3" fill="#eef2ff" ${S} transform="rotate(-10 161 132)"/>
      <path d="M145,122 l16,12 l16,-12" fill="none" ${S} transform="rotate(-10 161 132)"/><circle cx="161" cy="134" r="3.4" fill="#e08b9b" transform="rotate(-10 161 132)"/>`,
    record: `<circle cx="162" cy="132" r="18" fill="#2b3361" ${S}/><circle cx="162" cy="132" r="11" fill="none" stroke="#4a5590" stroke-width="2"/><circle cx="162" cy="132" r="5.5" fill="#e3b48c"/>`,
    leaf: `<path d="M152,140 C150,124 162,114 176,114 C178,128 168,142 152,140Z" fill="#e3b48c" ${S}/><path d="M152,140 L170,120" stroke="${OUT}" stroke-width="2.4"/>`,
    ticket: `<path d="M144,122 h34 v8 a4,4 0 0 0 0,8 v8 h-34 v-8 a4,4 0 0 0 0,-8Z" fill="#f3e6c4" ${S} transform="rotate(-12 161 134)"/>
      <path d="M152,130 h14 M152,138 h9" stroke="#8f9fd6" stroke-width="2.4" stroke-linecap="round" transform="rotate(-12 161 134)"/>`,
    swirl: `<path d="M24,96 q10,-10 22,-2 q8,6 -2,10 M152,70 q10,-10 22,-2 q8,6 -2,10 M160,158 q10,-8 20,0" stroke="#c4cde6" stroke-width="3.4" fill="none" stroke-linecap="round" opacity="0.8"/>`,
    candle: `<rect x="154" y="122" width="16" height="28" rx="3" fill="#f3e6c4" ${S}/>
      <path d="M162,104 q-6,8 0,14 q6,-6 0,-14Z" fill="#f0b96b" stroke="${OUT}" stroke-width="2"/>`,
    map: `<path d="M144,120 l11,-4 l11,4 l11,-4 v30 l-11,4 l-11,-4 l-11,4Z" fill="#eadcc4" ${S}/>
      <path d="M150,138 q6,-10 12,-2 t12,-8" stroke="#c98f8f" stroke-width="2.4" fill="none" stroke-dasharray="3 3"/><path d="M171,124 l4,4 M175,124 l-4,4" stroke="#c98f8f" stroke-width="2.4"/>`,
    door: `<rect x="148" y="104" width="30" height="50" rx="4" fill="#b9a6d9" ${S}/><circle cx="171" cy="131" r="2.8" fill="${GOLD}"/>
      <rect x="153" y="110" width="20" height="16" rx="3" fill="none" stroke="${OUT}" stroke-width="2" opacity="0.5"/>`
  };

  const EXTRAS = {
    sweat: `<path d="M150,80 C146,88 146,93 150,95 C154,93 154,88 150,80Z" fill="#a9c7ff" stroke="${OUT}" stroke-width="2"/>`,
    zzz: `<path d="M144,62 h10 l-10,10 h10 M160,48 h7 l-7,7 h7" stroke="#c4cde6" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    sparkles: `<path d="${starPath(40, 70, 7, 2.6, 4, 0)}" fill="${GOLD}"/><path d="${starPath(162, 62, 6, 2.2, 4, 0)}" fill="${GOLD}"/>`
  };

  const BEHIND_PROPS = { bundle: true, swirl: true };
  const OVER_BODY_PROPS = { scarf: true, blanket: true };

  function svg(spec) {
    const c = spec.color || '#cfd8ff';
    const body = (BODIES[spec.body] || BODIES.round)(c);
    const top = (TOPS[spec.top] || TOPS.none)(c, body.top);
    const prop = PROPS[spec.prop] || '';
    const limbs = `<ellipse cx="78" cy="168" rx="13" ry="8" fill="${c}" stroke="${OUT}" stroke-width="${SW}"/>
      <ellipse cx="122" cy="168" rx="13" ry="8" fill="${c}" stroke="${OUT}" stroke-width="${SW}"/>`;
    const arms = `<ellipse cx="42" cy="132" rx="10" ry="8" fill="${c}" stroke="${OUT}" stroke-width="${SW}" transform="rotate(-25 42 132)"/>
      <ellipse cx="152" cy="142" rx="10" ry="8" fill="${c}" stroke="${OUT}" stroke-width="${SW}" transform="rotate(25 152 142)"/>`;
    const shine = `<ellipse cx="74" cy="${body.top + 22}" rx="14" ry="8" fill="#ffffff" opacity="0.32" transform="rotate(-25 74 ${body.top + 22})"/>`;
    const blush = spec.blush ? `<ellipse cx="68" cy="126" rx="8" ry="5" fill="${BLUSH}" opacity="0.6"/><ellipse cx="132" cy="126" rx="8" ry="5" fill="${BLUSH}" opacity="0.6"/>` : '';
    const face = (EYES[spec.eyes] || EYES.dot)() + (MOUTHS[spec.mouth] || MOUTHS.tiny);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">` +
      `<ellipse cx="100" cy="180" rx="48" ry="7" fill="#05081a" opacity="0.35"/>` +
      (BEHIND_PROPS[spec.prop] ? prop : '') + top.back + limbs + body.svg + shine + top.front + blush + face +
      (OVER_BODY_PROPS[spec.prop] ? prop : '') + arms + (!BEHIND_PROPS[spec.prop] && !OVER_BODY_PROPS[spec.prop] ? prop : '') +
      (spec.extra ? (EXTRAS[spec.extra] || '') : '') + `</svg>`;
  }

  const cache = {};
  // Load as an <img> (data URL) so it can be drawn onto the card canvas.
  function image(key, spec) {
    if (cache[key]) return cache[key];
    cache[key] = new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg(spec));
    });
    return cache[key];
  }

  window.UF_CHARS = { svg, image };
})();
