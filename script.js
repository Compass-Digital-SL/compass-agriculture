/* Selion / Fieldwork. No dependencies. Every reading in this file is invented demo data. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const press = (list, on) => list.forEach(b => b.setAttribute('aria-pressed', String(b === on)));

  /* ---------- Navigation ---------- */
  const nav = $('#nav'), menuBtn = $('.menu-btn');
  const setMenu = open => {
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.textContent = open ? 'Close' : 'Menu';
    document.body.style.overflow = open ? 'hidden' : '';
  };
  menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
  });
  matchMedia('(min-width:1101px)').addEventListener('change', e => { if (e.matches) setMenu(false); });

  // Mark the link for whichever target sits under the top third of the window
  const spy = (links, onChange) => {
    const map = new Map(links.map(a => [$(a.getAttribute('href')), a]));
    const io = new IntersectionObserver(es => es.forEach(e => {
      const a = map.get(e.target);
      if (e.isIntersecting) { links.forEach(l => l.removeAttribute('aria-current')); a.setAttribute('aria-current', 'true'); onChange && onChange(a); }
      else a.removeAttribute('aria-current');
    }), { rootMargin: '-33% 0px -66% 0px' });
    map.forEach((_, sec) => io.observe(sec));
  };
  spy($$('.nav a'));
  const solNav = $('.sol-nav');
  spy($$('a', solNav), a => {
    solNav.scrollTo({ left: a.offsetLeft - solNav.clientWidth / 2 + a.offsetWidth / 2, behavior: calm ? 'auto' : 'smooth' });
  });

  /* ---------- Hero strip trial ---------- */
  const strips = $$('.strip'), keys = $$('.strip-keys button'), stripBox = $('.strips');
  let chosen = [1, 3];
  const show = list => {
    strips.forEach((s, i) => s.classList.toggle('on', list.includes(i)));
    keys.forEach((k, i) => k.setAttribute('aria-pressed', String(list.includes(i))));
  };
  keys.forEach((k, i) => k.addEventListener('click', () => {
    chosen = chosen.includes(i) ? chosen.filter(n => n !== i) : [...chosen, i];
    show(chosen);
  }));
  // Left edge of strip n at height y, matching the clip paths s0 to s4 in index.html
  const edge = (n, y) => {
    const a = .1 + n * .18, u = 1 - y;
    return u * u * u * a + 3 * u * u * y * (a + .2) + 3 * u * y * y * (a - .16) + y * y * y * (a + .04);
  };
  stripBox.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const r = stripBox.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    let hit = -1;
    for (let n = 0; n < 5; n++) if (x > edge(n, y)) hit = n;
    show(hit < 0 ? chosen : [hit]);
  });
  stripBox.addEventListener('pointerleave', () => show(chosen));

  /* Pins stay on their spot in the photograph, whatever object-fit crops away */
  const placePins = () => $$('[data-pins]').forEach(fig => {
    const img = $('img', fig), box = img.parentElement.getBoundingClientRect(), base = fig.getBoundingClientRect();
    const nw = +img.getAttribute('width'), nh = +img.getAttribute('height');
    const k = Math.max(box.width / nw, box.height / nh);
    const [px, py] = getComputedStyle(img).objectPosition.split(' ').map(v => parseFloat(v) / 100);
    $$('.pin', fig).forEach(p => {
      const x = box.left - base.left + (box.width - nw * k) * px + p.dataset.x * nw * k;
      const y = box.top - base.top + (box.height - nh * k) * py + p.dataset.y * nh * k;
      const ok = x > 8 && x + p.offsetWidth < base.width - 4 && y > 70 && y < box.height;
      p.classList.toggle('set', ok);
      p.style.transform = ok ? `translate(${Math.round(x)}px,${Math.round(y - p.offsetHeight - 31)}px)` : 'none';
    });
  });

  /* ---------- Reveals ---------- */
  const once = (els, fn, margin = '0px 0px -12% 0px') => {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); fn(e.target); } }), { rootMargin: margin });
    els.forEach(el => io.observe(el));
  };
  // Browsers don't lazy-load an image while clip-path hides it, so fetch those as they approach
  once($$('.stage,.reel,figure,.i-img'), el => $$('img[loading=lazy]', el).forEach(i => { i.loading = 'eager'; }), '1400px 0px');
  if (!calm) {
    const wipes = $$('.s-crop>figure img,.s-research>figure img,.s-sustainable>figure img,.sat img,.drone img,.hand img,.drip img,.margin img,.i-img,.archive img,.join-top img');
    wipes.forEach(el => el.classList.add('rv'));
    // A clipped element reports no intersection, so watch the parent
    once(wipes.map(el => el.parentElement), p => p.querySelector('.rv').classList.add('in'));
    const heads = $$('.furrow');
    heads.forEach(h => h.classList.add('shut'));
    document.fonts.ready.then(() => once(heads, h => h.classList.remove('shut')));
  }

  /* ---------- Landscape scenes ---------- */
  const scenes = $$('.stage figure'), steps = $$('.steps li');
  let scene = 0;
  const setScene = n => {
    if (n === scene) return;
    scenes.forEach((f, i) => { f.classList.toggle('was', i === scene); f.classList.toggle('on', i === n); });
    steps.forEach((s, i) => s.classList.toggle('on', i === n));
    scene = n;
  };
  const sceneIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setScene(steps.indexOf(e.target)); }),
    { rootMargin: innerWidth < 900 ? '-76% 0px -22% 0px' : '-46% 0px -52% 0px' });
  steps.forEach(s => sceneIO.observe(s));

  /* ---------- Randomised block trial ---------- */
  const trial = $('#trial');
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const layTrial = () => {
    const blocks = Array.from({ length: 4 }, () => shuffle([...'ABCDEF']));
    trial.innerHTML = blocks.map(b => `<div>${b.map(t => `<i${t === 'A' ? ' class="a"' : ''}>${t}</i>`).join('')}</div>`).join('');
    trial.setAttribute('aria-label', 'Trial layout. ' + blocks.map((b, i) => `Block ${i + 1}: ${b.join(', ')}`).join('. '));
  };
  layTrial();
  $('#reshuffle').addEventListener('click', layTrial);

  /* ---------- Demo farm ---------- */
  const RICE = ['Seedling', 'Tillering', 'Booting', 'Heading', 'Ripening'];
  const MAIZE = ['Emergence', 'Leaf growth', 'Tasselling', 'Grain fill', 'Maturity'];
  const FIELDS = [
    { id: 'F1', crop: 'Paddy rice', ha: 1.8, soil: 'clay', peak: .82, now: 11, st: RICE, at: [0, 3, 7, 10, 13], band: [38, 50], m: 45, dry: 0, seen: 'Even stand, with standing water across the strip.' },
    { id: 'F2', crop: 'Paddy rice', ha: 1.6, soil: 'clay', peak: .7, now: 10, st: RICE, at: [0, 3, 7, 10, 13], band: [38, 50], m: 42, dry: .25, seen: 'Two leaves with blast lesions on the east side. No spread since.' },
    { id: 'F3', crop: 'Maize', ha: 2.4, soil: 'loam', peak: .78, now: 9, st: MAIZE, at: [0, 3, 8, 11, 14], band: [22, 32], m: 25, dry: .55, seen: 'Lower leaves rolling by midday in the northern third.' },
    { id: 'F4', crop: 'Mung bean', ha: 1.1, soil: 'loam', peak: .64, now: 8, st: ['Emergence', 'Branching', 'Flowering', 'Pod fill', 'Maturity'], at: [0, 3, 6, 9, 12], band: [18, 28], m: 24, dry: .15, seen: 'Good nodules on every root we lifted.' },
    { id: 'F5', crop: 'Vegetables', ha: .9, soil: 'sand', peak: .68, now: 7, st: ['Transplanted', 'Leaf growth', 'Flowering', 'Fruiting', 'Picking'], at: [0, 2, 6, 8, 11], band: [14, 22], m: 15, dry: .6, seen: 'Drip line pressure low at the far end.' },
    { id: 'F6', crop: 'Tea', ha: 3.2, soil: 'loam', peak: .76, now: 12, st: ['Pruned', 'New shoots', 'First flush', 'Regular plucking'], at: [0, 3, 6, 9], band: [24, 34], m: 29, dry: .1, seen: 'Two leaves and a bud on most shoots. Ready to pluck.' },
    { id: 'F7', crop: 'Cover crop', ha: 1.3, soil: 'sand', peak: .52, now: 6, st: ['Sown', 'Establishing', 'Full cover', 'Rolled down'], at: [0, 3, 6, 12], band: [12, 22], m: 16, dry: .2, seen: 'Vetch ahead of the rye. The ground is fully covered.' }
  ];
  const SOIL = { clay: 'Clay', loam: 'Loam', sand: 'Sandy loam' };
  const WEEKS = 16;
  const RAIN = [32, 41, 18, 6, 0, 12, 27, 9, 0, 0, 22, 38, 14, 5, 0, 8];
  const TEMP = [26.1, 26.4, 26.9, 27.6, 28.3, 28.1, 27.4, 27.9, 28.8, 29.2, 28.4, 27.2, 27.0, 27.5, 28.0, 27.8];
  const rnd = s => { const v = Math.sin(s * 127.1) * 43758.5453; return v - Math.floor(v); };
  FIELDS.forEach((f, n) => {
    f.canopy = []; f.moist = []; f.irr = [];
    let m = f.m + 2;
    for (let w = 0; w < WEEKS; w++) {
      const rise = 1 / (1 + Math.exp(-(w - 4.6) * .85)), fall = /Tea|Cover/.test(f.crop) ? 1 : 1 - .52 / (1 + Math.exp(-(w - 13) * 1.1));
      const wilt = w >= 8 && w <= 10 ? f.dry * .12 : 0;
      f.canopy.push(+Math.max(.08, .12 + (f.peak - .12) * rise * fall - wilt + (rnd(n * 31 + w) - .5) * .025).toFixed(2));
      const irr = m < f.band[0] + 1.5 && RAIN[w] < 15 && f.id !== 'F7' ? (f.soil === 'clay' ? 32 : f.soil === 'loam' ? 24 : 16) : 0;
      m += RAIN[w] * .15 + irr * .27 - (2.5 + (TEMP[w] - 26) * .7 + f.dry * 1.5);
      m = Math.min(f.band[1] + 3, Math.max(f.band[0] - 5, m));
      f.moist.push(+m.toFixed(1)); f.irr.push(irr);
    }
  });
  const stageAt = (f, w) => f.at.reduce((s, from, i) => (w >= from ? i : s), 0);
  let current = FIELDS[2], week = current.now;

  /* ---------- Field map ---------- */
  const mapEl = $('#map');
  const W = 1000, H = 700, CELL = 20;
  const sx = (x0, y) => x0 + 40 * Math.sin((y - 40) / 560 * Math.PI * 2) + (y - 320) * .07;
  const side = (x0, y1, y2) => Array.from({ length: 19 }, (_, i) => { const y = y1 + (y2 - y1) * i / 18; return [sx(x0, y), y]; });
  const poly = (a, b, y1, y2) => 'M' + [...side(a, y1, y2), ...side(b, y1, y2).reverse()].map(p => p.map(v => v.toFixed(1)).join(' ')).join('L') + 'Z';
  const LAYOUT = { F1: [90, 262, 46, 308], F2: [270, 432, 46, 308], F3: [440, 662, 46, 308], F4: [670, 860, 46, 308], F5: [90, 300, 336, 588], F6: [308, 612, 336, 588], F7: [620, 860, 336, 588] };
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const RAMP = { canopy: [[236, 229, 190], [44, 66, 30]], moisture: [[238, 226, 204], [78, 46, 26]], stage: [[244, 226, 168], [126, 88, 14]] };
  const norm = {
    canopy: f => (f.canopy[f.now] - .2) / .65,
    moisture: f => (f.moist[f.now] - 10) / 40,
    stage: f => stageAt(f, f.now) / (f.st.length - 1)
  };
  // One small canvas per layer, scaled up, gives each strip the blocky texture of a raster product
  const raster = layer => {
    const c = document.createElement('canvas'); c.width = W / CELL; c.height = H / CELL;
    const g = c.getContext('2d');
    FIELDS.forEach((f, n) => {
      const [a, b, y1, y2] = LAYOUT[f.id];
      for (let y = Math.floor(y1 / CELL); y * CELL < y2; y++) for (let x = Math.floor((sx(a, y * CELL) - 24) / CELL); x * CELL < sx(b, y * CELL) + 24; x++) {
        const cx = (x + .5) * CELL, cy = (y + .5) * CELL;
        if (cx < sx(a, cy) - 5 || cx > sx(b, cy) + 5) { if (cx < sx(a, cy) - 24 || cx > sx(b, cy) + 24) continue; }
        const patch = layer === 'stage' ? 0 : (rnd(n * 97 + x * 13 + y * 7) - .5) * .2 - (f.dry * .35) * Math.max(0, 1 - (cy - y1) / 130);
        const t = Math.min(1, Math.max(0, norm[layer](f) + patch));
        const mid = (sx(a, cy) + sx(b, cy)) / 2;
        if (Math.abs(cx - mid) > (b - a) / 2 + 12) continue;
        g.fillStyle = `rgb(${mix(...RAMP[layer], t)})`; g.fillRect(x, y, 1, 1);
      }
    });
    return c.toDataURL();
  };
  const PATTERNS = `<pattern id="p-clay" width="16" height="10" patternUnits="userSpaceOnUse"><rect width="16" height="10" fill="#c9a487"/><path d="M0 5h16" stroke="#38261b" stroke-width="2.4"/></pattern><pattern id="p-loam" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#c9a487"/><path d="M0 14L14 0" stroke="#38261b" stroke-width="2"/></pattern><pattern id="p-sand" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#c9a487"/><circle cx="3" cy="3" r="1.7" fill="#38261b"/><circle cx="9" cy="9" r="1.7" fill="#38261b"/></pattern>`;
  const topo = Array.from({ length: 13 }, (_, i) => `<path d="M0 ${i * 62 - 30}C220 ${i * 62 + 60} 420 ${i * 62 - 80} 640 ${i * 62 + 10}S900 ${i * 62 + 70} 1000 ${i * 62 - 10}"/>`).join('');
  const gridX = 'ABCDE', layers = $$('.layers button');
  let layer = 'canopy';
  mapEl.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="group" aria-label="Illustrated map of the demonstration farm. Choose a field."><defs>${PATTERNS}${FIELDS.map(f => `<clipPath id="cp-${f.id}"><path d="${poly(...LAYOUT[f.id])}"/></clipPath>`).join('')}</defs>
    <g class="topo">${topo}</g>
    <g class="grid">${[...gridX].map((c, i) => `<text x="${i * 200 + 100}" y="24">${c}</text>`).join('')}${[1, 2, 3].map((n, i) => `<text x="14" y="${i * 200 + 150}">${n}</text>`).join('')}<path d="M200 0V${H}M400 0V${H}M600 0V${H}M800 0V${H}M0 250H${W}M0 450H${W}" fill="none"/></g>
    <path class="river" d="M-20 668C180 604 320 690 520 650S820 610 1020 660"/>
    <path class="road" d="M40 322H930"/>
    ${FIELDS.map(f => { const [a, b, y1, y2] = LAYOUT[f.id], cy = (y1 + y2) / 2, cx = (sx(a, cy) + sx(b, cy)) / 2; return `<g class="parcel" data-id="${f.id}" role="button" tabindex="0" aria-pressed="false" aria-label="Field ${f.id}, ${f.crop}"><g clip-path="url(#cp-${f.id})"><image width="${W}" height="${H}" preserveAspectRatio="none" style="image-rendering:pixelated"/><rect class="fill" width="${W}" height="${H}" fill="none"/></g><path class="edge" pathLength="1" d="${poly(a, b, y1, y2)}"/><path class="hit" d="${poly(a, b, y1, y2)}"/><g class="tag"><rect x="${cx - 27}" y="${cy - 19}" width="54" height="38"/><text x="${cx}" y="${cy + 8}">${f.id}</text></g></g>`; }).join('')}
  </svg>`;
  const parcels = $$('.parcel', mapEl), cache = {};
  const bar = (l, a, b, t) => `<span>${t}</span><span>${a}<i style="background:linear-gradient(90deg,rgb(${RAMP[l][0]}),rgb(${RAMP[l][1]}))"></i>${b}</span>`;
  const KEYS = {
    canopy: () => bar('canopy', 'Bare', 'Full canopy', 'Canopy index this week'),
    moisture: () => bar('moisture', 'Dry', 'Wet', 'Soil moisture this week. Wet soil is darker, on the map as in the hand.'),
    stage: () => bar('stage', 'Just sown', 'Final stage', 'Progress through the season'),
    soil: () => Object.entries(SOIL).map(([k, v]) => `<span><svg viewBox="0 0 28 18"><rect width="28" height="18" fill="url(#p-${k})"/></svg>${v}</span>`).join('')
  };
  const paint = () => {
    const src = layer === 'soil' ? '' : (cache[layer] ??= raster(layer));
    parcels.forEach((p, i) => {
      const im = $('image', p);
      src ? im.setAttribute('href', src) : im.removeAttribute('href');
      $('.fill', p).setAttribute('fill', layer === 'soil' ? `url(#p-${FIELDS[i].soil})` : 'none');
    });
    $('#map-key').innerHTML = KEYS[layer]();
  };
  layers.forEach(b => b.addEventListener('click', () => { layer = b.dataset.layer; press(layers, b); paint(); }));

  const inspect = () => {
    const f = current, w = f.now;
    $('#inspect').innerHTML = `<p class="id">${f.id}</p><h3>${f.crop}</h3>
      <dl><div><dt>Area</dt><dd>${f.ha} ha</dd></div><div><dt>Soil</dt><dd>${SOIL[f.soil]}</dd></div><div><dt>Growth stage</dt><dd>${f.st[stageAt(f, w)]}</dd></div><div><dt>Canopy index</dt><dd>${f.canopy[w].toFixed(2)}</dd></div><div><dt>Soil moisture</dt><dd>${f.moist[w]}%</dd></div><div><dt>Target moisture</dt><dd>${f.band[0]} to ${f.band[1]}%</dd></div></dl>
      <p><strong>Scout’s note.</strong> ${f.seen}</p><a href="#crop">Follow ${f.id} through the season</a><p class="cap">Sample readings, week ${w + 1} of ${WEEKS}.</p>`;
  };

  /* ---------- Charts ---------- */
  const COLOURS = { pad: { l: 34, r: 14, t: 16, b: 26 } };
  const charts = {
    canopy: { el: $('#ch-canopy'), h: 300, type: 'line', get: f => f.canopy, dom: () => [0, 1], ticks: () => [0, .25, .5, .75, 1], fmt: v => v.toFixed(2) },
    moist: { el: $('#ch-moist'), h: 210, type: 'line', get: f => f.moist, dom: f => [f.band[0] - 10, f.band[1] + 6], ticks: f => f.band, band: f => f.band, fmt: v => v + '%' },
    irr: { el: $('#ch-irr'), h: 210, type: 'bar', get: f => f.irr, dom: () => [0, 40], ticks: () => [0, 20, 40], fmt: v => v + ' mm' },
    rain: { el: $('#ch-rain'), h: 210, type: 'bar', get: () => RAIN, dom: () => [0, 50], ticks: () => [0, 25, 50], fmt: v => v + ' mm' },
    temp: { el: $('#ch-temp'), h: 210, type: 'line', get: () => TEMP, dom: () => [24, 30], ticks: () => [24, 27, 30], fmt: v => v.toFixed(1) + '°' }
  };
  const draw = (c, animate) => {
    const { l, r, t, b } = COLOURS.pad, w = c.el.clientWidth, h = c.h;
    if (!w) return;
    const data = c.get(current), [lo, hi] = c.dom(current);
    const X = i => l + (w - l - r) * (c.type === 'bar' ? (i + .5) / WEEKS : i / (WEEKS - 1));
    const Y = v => t + (h - t - b) * (1 - (v - lo) / (hi - lo));
    c.X = X;
    let s = '';
    if (c.band) { const [a, z] = c.band(current); s += `<rect class="band" x="${l}" width="${w - l - r}" y="${Y(z)}" height="${Y(a) - Y(z)}"/>`; }
    s += c.ticks(current).map(v => `<path class="gl${v === lo ? ' base' : ''}" d="M${l} ${Y(v)}H${w - r}"/><text x="${l - 7}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`).join('');
    s += [0, 5, 10, 15].map(i => `<text x="${X(i)}" y="${h - 6}" text-anchor="${i === 15 && c.type === 'line' ? 'end' : 'middle'}">${i === 0 && w > 500 ? 'Week 1' : i + 1}</text>`).join('');
    if (c.type === 'line') {
      s += `<path class="cur" d="M${X(week)} ${t}V${h - b}"/><path class="ln${animate && !calm ? ' in' : ''}" ${animate && !calm ? 'pathLength="1"' : ''} d="M${data.map((v, i) => `${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('L')}"/><circle class="dot" cx="${X(week)}" cy="${Y(data[week])}" r="6"/>`;
    } else {
      const bw = Math.min(18, (w - l - r) / WEEKS - 2);
      s += data.map((v, i) => { const y = Y(v), hh = h - b - y, rr = Math.min(3, hh / 2); return v ? `<path class="bar${i === week ? ' hot' : ''}" d="M${X(i) - bw / 2} ${h - b}v${-(hh - rr)}q0 ${-rr} ${rr} ${-rr}h${bw - 2 * rr}q${rr} 0 ${rr} ${rr}v${hh - rr}z"/>` : ''; }).join('');
    }
    const right = X(week) > w - 70, left = X(week) < l + 30;
    const above = c.type === 'bar' ? t - 2 : Y(data[week]) - 12 < t + 6 ? Y(data[week]) + 24 : Y(data[week]) - 12;
    s += `<text class="val" x="${X(week) + (right ? -9 : left ? 9 : 0)}" y="${above}" text-anchor="${right ? 'end' : left ? 'start' : 'middle'}">${c.fmt(data[week])}</text>`;
    c.el.innerHTML = `<svg height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${s}</svg>`;
    c.el.setAttribute('aria-valuenow', week + 1);
    c.el.setAttribute('aria-valuetext', `Week ${week + 1}: ${c.fmt(data[week])}`);
  };
  const advice = () => {
    const f = current, m = f.moist[week], [a, z] = f.band, st = f.st[stageAt(f, week)].toLowerCase();
    const prev = f.canopy[Math.max(0, week - 1)], d = f.canopy[week] - prev;
    const water = m < a ? `Soil moisture is ${m}%, below the ${a}% target. ${RAIN[week] >= 15 ? 'This week’s rain should help, so check again before opening the gate.' : 'Irrigate, then read the probe again after two days.'}`
      : m > z ? `Soil moisture is ${m}%, above the ${z}% target. Hold irrigation and look for standing water.`
        : `Soil moisture is ${m}%, inside the target range. No irrigation needed.`;
    const grow = week === 0 ? 'It is too early to judge the canopy.' : d < -.02 ? 'The canopy index has slipped since last week, so walk it before deciding why.' : d > .02 ? 'The canopy is filling as expected.' : 'The canopy is steady.';
    $('#note').innerHTML = `<h3>Note for ${f.id}, week ${week + 1}</h3><p>${f.crop}, ${st}. ${grow} ${water}</p>`;
  };
  const track = () => {
    const now = stageAt(current, week);
    $('#track').innerHTML = current.st.map((s, i) => `<span class="${i < now ? 'past' : i === now ? 'now' : ''}"${i === now ? ' aria-current="step"' : ''}>${s}</span>`).join('');
  };
  const table = () => {
    const f = current;
    $('#table-wrap').innerHTML = `<table><caption>${f.id}, ${f.crop}. Simulated weekly readings.</caption><thead><tr><th scope="col">Week</th><th scope="col">Canopy index</th><th scope="col">Soil moisture, %</th><th scope="col">Irrigation, mm</th><th scope="col">Rain, mm</th><th scope="col">Temperature, °C</th></tr></thead><tbody>${f.canopy.map((v, i) => `<tr><th scope="row">${i + 1}</th><td>${v.toFixed(2)}</td><td>${f.moist[i].toFixed(1)}</td><td>${f.irr[i]}</td><td>${RAIN[i]}</td><td>${TEMP[i].toFixed(1)}</td></tr>`).join('')}</tbody></table>`;
  };
  const drawAll = animate => Object.values(charts).forEach(c => draw(c, animate));
  const setWeek = w => { w = Math.max(0, Math.min(WEEKS - 1, w)); if (w === week) return; week = w; drawAll(false); track(); advice(); };
  const names = { canopy: 'Canopy index', moist: 'Soil moisture', irr: 'Irrigation', rain: 'Rain', temp: 'Air temperature' };
  Object.entries(charts).forEach(([k, c]) => {
    const el = c.el;
    Object.entries({ role: 'slider', tabindex: 0, 'aria-label': names[k] + ' by week. Use the arrow keys to change week.', 'aria-valuemin': 1, 'aria-valuemax': WEEKS }).forEach(([a, v]) => el.setAttribute(a, v));
    const at = e => { const r = el.getBoundingClientRect(), x = e.clientX - r.left; let best = 0; for (let i = 1; i < WEEKS; i++) if (Math.abs(c.X(i) - x) < Math.abs(c.X(best) - x)) best = i; setWeek(best); };
    el.addEventListener('pointermove', at);
    el.addEventListener('pointerdown', at);
    el.addEventListener('keydown', e => {
      const to = { ArrowLeft: week - 1, ArrowDown: week - 1, ArrowRight: week + 1, ArrowUp: week + 1, Home: 0, End: WEEKS - 1 }[e.key];
      if (to !== undefined) { e.preventDefault(); setWeek(to); }
    });
  });

  /* One selection drives the map, the panel and the charts */
  const chips = $('#chips');
  chips.innerHTML = FIELDS.map(f => `<button type="button" data-id="${f.id}">${f.id} ${f.crop}</button>`).join('');
  const select = id => {
    current = FIELDS.find(f => f.id === id); week = current.now;
    parcels.forEach(p => { const on = p.dataset.id === id; p.classList.toggle('on', on); p.setAttribute('aria-pressed', String(on)); });
    press($$('button', chips), $(`[data-id="${id}"]`, chips));
    inspect(); drawAll(true); track(); advice(); table();
  };
  chips.addEventListener('click', e => { const b = e.target.closest('button'); if (b) select(b.dataset.id); });
  parcels.forEach(p => {
    p.addEventListener('click', () => select(p.dataset.id));
    p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(p.dataset.id); } });
  });
  paint(); select('F3');
  once([mapEl], el => el.classList.add('draw'), '0px 0px -25% 0px');
  const tBtn = $('#table-btn'), tWrap = $('#table-wrap');
  tBtn.addEventListener('click', () => {
    const open = tWrap.hidden; tWrap.hidden = !open;
    tBtn.setAttribute('aria-expanded', String(open));
    tBtn.textContent = open ? 'Hide the table' : 'Show the figures as a table';
  });

  /* ---------- Technology diagram ---------- */
  const techBtns = $$('#tech-list button');
  const light = n => $$('#techsvg [data-n]').forEach(g => g.classList.toggle('on', g.dataset.n === n));
  let openTech = '1';
  techBtns.forEach(b => {
    b.addEventListener('click', () => { openTech = b.dataset.n; techBtns.forEach(x => x.setAttribute('aria-expanded', String(x === b))); light(openTech); });
    // Opening a panel slides the list under a still pointer, so only a real movement counts
    b.addEventListener('pointermove', e => { if (e.movementX || e.movementY) light(b.dataset.n); });
    b.addEventListener('pointerleave', () => light(openTech));
  });
  light(openTech);

  /* ---------- Soil pit ---------- */
  const DEPTHS = [
    [9, 'Surface', 'Dry grass and litter. A covered surface takes the blow of the rain and lets the water in slowly.'],
    [18, 'Topsoil', 'Grey, crumbly and full of roots. Most of the soil’s life and organic matter is in this shallow band, so most of our work protects it.'],
    [28, 'The boundary', 'The colour changes within a hand’s width. Ploughing at the same depth each year can seal this line and stop roots.'],
    [52, 'Argillic horizon', 'Clay carried down by water over a very long time. It holds moisture well, and drains slowly when it’s full.'],
    [80, 'Lower subsoil', 'Dense and red with iron. Few roots reach here, but the ones that do can carry a crop through a dry spell.']
  ];
  const range = $('#depth'), level = $('#level');
  const setDepth = say => {
    const [y, name, text] = DEPTHS[range.value], img = $('.pit img');
    const k = Math.max(img.clientWidth / 1800, img.clientHeight / 2400), over = img.clientHeight - 2400 * k;
    const py = parseFloat(getComputedStyle(img).objectPosition.split(' ')[1]) / 100;
    level.style.top = Math.max(40, over * py + y / 100 * 2400 * k) + 'px';
    level.dataset.t = name; range.setAttribute('aria-valuetext', name);
    if (say) $('#depth-out').innerHTML = `<h3>${name}</h3><p>${text}</p>`;
  };
  range.addEventListener('input', () => setDepth(true));
  setDepth(false);

  /* ---------- Farm to market reel ---------- */
  const reel = $('#reel'), prev = $('#prev'), next = $('#next'), cards = $$('li', reel), fill = $('#reel-bar');
  const maxX = () => reel.scrollWidth - reel.clientWidth;
  const reelState = () => {
    const p = maxX() ? reel.scrollLeft / maxX() : 0;
    fill.style.transform = `translateX(${p * 400}%)`;
    prev.disabled = reel.scrollLeft < 4; next.disabled = reel.scrollLeft > maxX() - 4;
  };
  const go = dir => {
    const pad = parseFloat(getComputedStyle(reel).scrollPaddingLeft) || 0, stops = cards.map(c => Math.min(c.offsetLeft - reel.offsetLeft - pad, maxX()));
    const x = reel.scrollLeft, to = dir > 0 ? stops.find(s => s > x + 8) : stops.filter(s => s < x - 8).pop();
    reel.scrollTo({ left: to ?? (dir > 0 ? maxX() : 0), behavior: calm ? 'auto' : 'smooth' });
  };
  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));
  reel.addEventListener('scroll', reelState, { passive: true });
  reel.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go(e.key === 'ArrowRight' ? 1 : -1); } });

  /* ---------- Articles and credits ---------- */
  $$('[data-open]').forEach(b => b.addEventListener('click', () => $('#' + b.dataset.open).showModal()));
  $$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));
  $$('a.fig').forEach(a => a.addEventListener('click', () => { $('#credits').open = true; }));
  if (location.hash.startsWith('#fig-')) $('#credits').open = true;

  /* ---------- Forms: checked here, sent nowhere ---------- */
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const RULES = {
    'c-name': v => v ? '' : 'Enter your name.',
    'c-email': v => !v ? 'Enter your email address.' : EMAIL.test(v) ? '' : 'Enter an email address like name@example.com.',
    'c-role': v => v ? '' : 'Choose the option closest to you.',
    'c-msg': v => !v ? 'Tell us what you would like to work on.' : v.length < 10 ? 'Add a little more, at least 10 characters.' : ''
  };
  const mark = (input, err, msg) => {
    err.textContent = msg;
    input.setAttribute('aria-invalid', String(!!msg));
    msg ? input.setAttribute('aria-describedby', err.id) : input.removeAttribute('aria-describedby');
    return !msg;
  };
  const form = $('#contact-form'), done = $('#contact-done');
  const check = id => { const el = $('#' + id); return mark(el, el.parentElement.querySelector('.err'), RULES[id](el.value.trim())); };
  Object.keys(RULES).forEach(id => {
    const el = $('#' + id);
    el.addEventListener('blur', () => { if (el.value.trim()) check(id); });
    el.addEventListener('input', () => { done.hidden = true; if (el.getAttribute('aria-invalid') === 'true') check(id); });
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const bad = Object.keys(RULES).filter(id => !check(id));
    done.hidden = true;
    if (bad.length) { $('#' + bad[0]).focus(); return; }
    done.innerHTML = '<h3>Your message is complete</h3><p>Nothing has been sent, because Selion is a portfolio concept. To talk to the studio that made it, write to <a href="mailto:info@compassdigital.space?subject=Selion%20concept">info@compassdigital.space</a>.</p>';
    done.hidden = false; done.focus();
  });
  const news = $('#n-email');
  $('#news-form').addEventListener('submit', e => {
    e.preventDefault();
    const ok = mark(news, $('#e-news'), RULES['c-email'](news.value.trim()));
    $('#news-done').textContent = ok ? 'That address works. This is a concept, so it hasn’t been stored or signed up.' : '';
    if (!ok) news.focus();
  });
  news.addEventListener('input', () => { $('#news-done').textContent = ''; if (news.getAttribute('aria-invalid') === 'true') mark(news, $('#e-news'), RULES['c-email'](news.value.trim())); });

  /* ---------- Layout that depends on size ---------- */
  let raf;
  const layout = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { placePins(); drawAll(false); setDepth(false); reelState(); }); };
  addEventListener('resize', layout);
  addEventListener('load', layout);
  document.fonts.ready.then(layout);
  layout();
})();
