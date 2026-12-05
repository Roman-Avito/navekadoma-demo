(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const fmt = (n, d = 0) => Number(n).toLocaleString('ru-RU', { maximumFractionDigits: d, minimumFractionDigits: d });
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const RM = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();
const store = {
  get(k, d) { try { const v = localStorage.getItem('nvd_' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('nvd_' + k, JSON.stringify(v)); } catch (e) { /* storage off */ } }
};
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };

/* ---------- header: burger, hide on scroll ---------- */
const burger = $('#burger'), nav = $('#nav');
if (burger) burger.addEventListener('click', () => { const o = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', o); });
let lastY = scrollY; const top = $('.top'), heroEl = $('.ah');
const prog = $('#sprog');
function onScroll() {
  const y = scrollY;
  if (top) top.classList.toggle('hide', y > 300 && y > lastY && !(nav && nav.classList.contains('open')));
  lastY = y;
  if (top && heroEl) top.classList.toggle('over', y < heroEl.offsetHeight - 110);
  if (prog) { const H = document.documentElement.scrollHeight - innerHeight; prog.style.setProperty('--p', H > 0 ? clamp(y / H, 0, 1) : 0); }
}
addEventListener('scroll', onScroll, { passive: true }); onScroll();

/* ---------- split title ---------- */
$$('.ah-split').forEach(el => {
  let i = 0;
  el.innerHTML = el.textContent.trim().split(/\s+/).map(w => `<span class="w"><span style="--i:${i++}">${w}</span></span>`).join(' ');
});

/* ---------- TOC ---------- */
const toc = $('#toc ol'), hs = $$('.abody h2[id]');
if (toc && hs.length) {
  toc.innerHTML = hs.map(x => `<li><a href="#${x.id}">${x.textContent}</a></li>`).join('');
  const links = $$('a', toc);
  if ('IntersectionObserver' in window) {
    const vis = new Map();
    const io = new IntersectionObserver(es => {
      es.forEach(e => vis.set(e.target.id, e.isIntersecting ? e.boundingClientRect.top : null));
      let cur = null;
      for (const x of hs) { const r = x.getBoundingClientRect(); if (r.top < innerHeight * .35) cur = x.id; }
      links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + cur));
    }, { rootMargin: '0px 0px -55% 0px', threshold: [0, 1] });
    hs.forEach(x => io.observe(x));
    addEventListener('scroll', () => { let cur = null; for (const x of hs) { if (x.getBoundingClientRect().top < innerHeight * .35) cur = x.id; } links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + cur)); }, { passive: true });
  }
}
const shareBtn = $('#share');
if (shareBtn) shareBtn.addEventListener('click', async () => {
  const d = { title: document.title, url: location.href };
  try { if (navigator.share) { await navigator.share(d); return; } await navigator.clipboard.writeText(location.href); shareBtn.textContent = 'Ссылка скопирована'; setTimeout(() => { shareBtn.textContent = 'Поделиться'; }, 2200); } catch (e) { /* cancelled */ }
});
const printBtn = $('#printBtn'); if (printBtn) printBtn.addEventListener('click', () => print());

/* ---------- reveal ---------- */
if ('IntersectionObserver' in window && !RM) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rv').forEach(x => io.observe(x));
} else $$('.rv').forEach(x => x.classList.add('in'));

/* ---------- hub filter ---------- */
$$('[data-filter]').forEach(b => b.addEventListener('click', () => {
  const f = b.dataset.filter;
  $$('[data-filter]').forEach(x => x.setAttribute('aria-pressed', x === b));
  $$('.jgrid .acard, .jfeat').forEach(c => { c.hidden = !(f === '*' || c.dataset.tag === f); });
}));

/* ================= widgets ================= */
const chipQ = (name, label, opts, cur) => `<div class="w-q"><span>${label}</span><div class="chips" role="group" aria-label="${label}">${opts.map(([v, t]) => `<button type="button" class="chip" data-q="${name}" data-v="${v}" aria-pressed="${v === cur}">${t}</button>`).join('')}</div></div>`;
const bindChips = (root, st, cb) => root.addEventListener('click', e => {
  const b = e.target.closest('[data-q]'); if (!b) return;
  st[b.dataset.q] = b.dataset.v;
  $$(`[data-q="${b.dataset.q}"]`, root).forEach(x => x.setAttribute('aria-pressed', x === b));
  cb();
});
const bars = (rows, max, fmtv) => `<div class="bars">${rows.map(r => `<div class="bar ${r.cls || ''}"><span>${r.n}</span><i>${r.req != null ? `<b class="req" style="--x:${clamp(r.req / max * 100, 0, 100)}%"></b>` : ''}<s style="--v:0" data-v="${clamp(r.v / max, 0, 1)}"></s></i><em>${fmtv(r.v)}</em></div>`).join('')}</div>`;
const animBars = root => requestAnimationFrame(() => requestAnimationFrame(() => $$('s[data-v]', root).forEach(s => s.style.setProperty('--v', s.dataset.v))));

const W = {};

/* 1. Подбор фундамента */
W.foundation = el => {
  const st = { soil: 'loess', slope: 'flat', base: 'no', water: 'deep' };
  el.innerHTML = `<div class="w-h">Подбор фундамента</div>
  ${chipQ('soil', 'Какой грунт на участке?', [['loess', 'Лёссовый суглинок'], ['dense', 'Плотная глина или песок'], ['weak', 'Насыпной или слабый'], ['unk', 'Не знаю']], st.soil)}
  ${chipQ('slope', 'Рельеф', [['flat', 'Ровный'], ['mid', 'Перепад до 1 м'], ['steep', 'Перепад больше 1 м']], st.slope)}
  ${chipQ('base', 'Нужен подвал или цоколь?', [['no', 'Нет'], ['yes', 'Да']], st.base)}
  ${chipQ('water', 'Грунтовые воды', [['deep', 'Глубоко'], ['high', 'Близко к поверхности'], ['unk', 'Не знаю']], st.water)}
  <div class="w-out" id="fOut" aria-live="polite"></div>`;
  const out = $('#fOut', el);
  const run = () => {
    const s = { slab: 70, strip: 60, piles: 55 };
    const why = [];
    if (st.soil === 'loess') { s.slab += 25; s.strip -= 10; s.piles += 10; why.push('лёсс боится замачивания — плита распределяет нагрузку и переносит неравномерную просадку'); }
    if (st.soil === 'dense') { s.strip += 25; s.slab += 10; s.piles -= 10; why.push('на плотном грунте лента работает надёжно и позволяет сделать цоколь'); }
    if (st.soil === 'weak') { s.piles += 35; s.slab -= 5; s.strip -= 25; why.push('слабый верхний слой лучше «пройти» сваями до плотного грунта'); }
    if (st.soil === 'unk') why.push('без геологии выбор — гадание: изыскания покажут грунт и воду');
    if (st.slope === 'mid') { s.strip += 8; s.slab -= 8; }
    if (st.slope === 'steep') { s.piles += 25; s.slab -= 25; s.strip += 5; why.push('на склоне сваи или цоколь по уклону экономят на подсыпке'); }
    if (st.base === 'yes') { s.strip += 30; s.slab -= 40; s.piles -= 40; why.push('подвал или цоколь даёт только заглублённая лента'); }
    if (st.water === 'high') { s.slab += 10; s.strip -= 15; why.push('при близкой воде нужны дренаж и гидроизоляция, подвал нежелателен'); }
    const N = { slab: 'Монолитная плита', strip: 'Ленточный фундамент', piles: 'Сваи с ростверком' };
    const k = Object.keys(s).map(x => [x, clamp(s[x], 5, 100)]).sort((a, b) => b[1] - a[1]);
    out.innerHTML = `<div class="w-res"><h4>Начните разговор с инженером с варианта: ${N[k[0][0]]}</h4><p>${why.length ? why.join('; ') + '.' : 'Подходят несколько вариантов — решит геология.'}</p></div>
    ${bars(k.map(([x, v], i) => ({ n: N[x], v, cls: i === 0 ? 'best' : (v < 40 ? 'lo' : '') })), 100, v => Math.round(v) + '%')}
    <div class="w-cta"><a class="btn btn-acc" href="../index.html#konstruktor">Выбрать фундамент в 3D-конструкторе</a><a class="btn btn-ghost" href="geologiya-geodeziya.html">Что такое геология участка</a></div>
    <p class="w-note">Подсказка для первого разговора, а не проект. Тип и размеры фундамента определяет инженер по отчёту об изысканиях.</p>`;
    animBars(out);
  };
  bindChips(el, st, run); run();
};

/* 2. Схема участка */
W.plot = el => {
  const st = { pw: 20, pd: 30, hw: 10, hd: 12, x: 5, y: 7, street: 'n' };
  el.innerHTML = `<div class="w-h">Схема участка</div>
  <div class="w-row">
   <label class="w-f">Ширина участка, м<input type="number" min="10" max="60" step="1" data-k="pw" value="${st.pw}"></label>
   <label class="w-f">Глубина участка, м<input type="number" min="10" max="80" step="1" data-k="pd" value="${st.pd}"></label>
   <label class="w-f">Ширина дома, м<input type="number" min="5" max="30" step=".5" data-k="hw" value="${st.hw}"></label>
   <label class="w-f">Глубина дома, м<input type="number" min="5" max="30" step=".5" data-k="hd" value="${st.hd}"></label>
   <label class="w-f">Улица со стороны<select data-k="street"><option value="n">Севера</option><option value="s">Юга</option><option value="e">Востока</option><option value="w">Запада</option></select></label>
  </div>
  <svg class="plotsvg" id="plSvg" role="img" aria-label="Схема участка с домом"></svg>
  <div class="legend"><span><i style="background:#5fd08f"></i>отступ в норме</span><span><i style="background:#ff6b5a"></i>меньше нормы</span><span><i style="background:var(--accent)"></i>красная линия улицы</span></div>
  <div class="w-out" id="plOut" aria-live="polite"></div>`;
  const svg = $('#plSvg', el), out = $('#plOut', el);
  const NS = 'http://www.w3.org/2000/svg';
  let sc = 10, ox = 40, oy = 60;
  const draw = () => {
    st.hw = clamp(st.hw, 4, st.pw - 1); st.hd = clamp(st.hd, 4, st.pd - 1);
    st.x = clamp(st.x, 0, st.pw - st.hw); st.y = clamp(st.y, 0, st.pd - st.hd);
    const VW = 640, VH = 520; sc = Math.min((VW - 90) / st.pw, (VH - 110) / st.pd); ox = (VW - st.pw * sc) / 2; oy = 64;
    svg.setAttribute('viewBox', `0 0 ${VW} ${VH}`);
    const front = st.y, back = st.pd - st.y - st.hd, left = st.x, right = st.pw - st.x - st.hw;
    const ok = { front: front >= 5, back: back >= 3, left: left >= 3, right: right >= 3 };
    const col = b => b ? '#5fd08f' : '#ff6b5a';
    const X = v => ox + v * sc, Y = v => oy + v * sc;
    // compass: street side is the top of the drawing. South direction angle
    const southAng = { n: 0, s: 180, e: -90, w: 90 }[st.street];
    const dim = (x1, y1, x2, y2, v, good, vert) => {
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col(good)}" stroke-width="2" stroke-dasharray="4 4"/>
      <circle cx="${x1}" cy="${y1}" r="3" fill="${col(good)}"/><circle cx="${x2}" cy="${y2}" r="3" fill="${col(good)}"/>
      <g transform="translate(${mx + (vert ? 8 : 0)},${my + (vert ? 0 : -8)})"><rect x="-24" y="-11" width="48" height="20" rx="10" fill="${col(good)}"/><text class="dimlbl" text-anchor="middle" y="4" fill="#111">${fmt(v, 1)} м</text></g>`;
    };
    const hx = X(st.x), hy = Y(st.y), hw = st.hw * sc, hd = st.hd * sc;
    svg.innerHTML = `
     <defs><pattern id="grs" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M0 14L14 0" stroke="#ffffff0d" stroke-width="2"/></pattern>
     <linearGradient id="hg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--accent)"/><stop offset="1" stop-color="color-mix(in srgb,var(--accent) 60%,#000)"/></linearGradient></defs>
     <rect x="${ox - 30}" y="8" width="${st.pw * sc + 60}" height="40" rx="6" fill="#ffffff10"/>
     <text x="${ox + st.pw * sc / 2}" y="33" text-anchor="middle" class="dimlbl" fill="var(--band-muted)">УЛИЦА</text>
     <rect x="${ox}" y="${oy}" width="${st.pw * sc}" height="${st.pd * sc}" fill="url(#grs)" stroke="#ffffff55" stroke-width="1.5"/>
     <line x1="${ox}" y1="${oy}" x2="${ox + st.pw * sc}" y2="${oy}" stroke="var(--accent)" stroke-width="4"/>
     <rect x="${X(3)}" y="${Y(5)}" width="${Math.max(0, (st.pw - 6) * sc)}" height="${Math.max(0, (st.pd - 8) * sc)}" fill="none" stroke="#ffffff30" stroke-dasharray="2 5"/>
     ${dim(hx + hw / 2, oy, hx + hw / 2, hy, front, ok.front, true)}
     ${dim(hx + hw / 2, hy + hd, hx + hw / 2, Y(st.pd), back, ok.back, true)}
     ${dim(ox, hy + hd / 2, hx, hy + hd / 2, left, ok.left, false)}
     ${dim(hx + hw, hy + hd / 2, X(st.pw), hy + hd / 2, right, ok.right, false)}
     <g class="house" id="plH" tabindex="0" role="button" aria-label="Дом: перетащите или двигайте стрелками">
      <rect x="${hx}" y="${hy}" width="${hw}" height="${hd}" rx="3" fill="url(#hg)" stroke="#fff" stroke-width="2"/>
      <text x="${hx + hw / 2}" y="${hy + hd / 2 + 5}" text-anchor="middle" class="dimlbl" fill="var(--on-accent)" style="font-size:13px">ДОМ ${fmt(st.hw * st.hd)} м²</text>
     </g>
     <g transform="translate(${ox + st.pw * sc + 26},${oy + st.pd * sc - 30})">
      <circle r="22" fill="#ffffff10" stroke="#ffffff30"/>
      <g transform="rotate(${southAng})"><path d="M0 -17 L6 0 L0 -4 L-6 0Z" fill="#ffffff70"/><path d="M0 17 L6 0 L0 4 L-6 0Z" fill="var(--accent)"/><text y="34" text-anchor="middle" class="dimlbl" fill="#fff" transform="rotate(${-southAng} 0 30)">Ю</text></g>
     </g>`;
    $('#plH', svg).querySelector('text').setAttribute('pointer-events', 'none');
    const bad = Object.values(ok).filter(v => !v).length;
    const pct = st.hw * st.hd / (st.pw * st.pd) * 100;
    out.innerHTML = `<div class="w-res"><h4>${bad ? `<span class="st-bad">Нарушено отступов: ${bad}</span>` : '<span class="st-ok">Отступы в норме</span>'}</h4>
     <p>До красной линии улицы — ${fmt(front, 1)} м (норма от 5 м), до соседей — ${fmt(left, 1)} и ${fmt(right, 1)} м, до задней границы — ${fmt(back, 1)} м (норма от 3 м). Дом занимает ${fmt(pct, 0)}% участка: проверьте предельный процент застройки в ПЗЗ.</p></div>
     <p class="w-note">${st.street === 'n' ? 'Улица с севера — идеальный случай: двор и гостиная смотрят на юг, в тихую часть участка.' : st.street === 's' ? 'Улица с юга: гостиную лучше развернуть на юг к улице, закрыв её от взглядов озеленением, или на юго-запад.' : 'Стрелка показывает юг: разверните гостиную и террасу к нему.'} Схема упрощённая: действуют отступы из ГПЗУ и ПЗЗ вашего участка.</p>`;
    bindDrag();
  };
  let drag = null;
  const pt = e => { const r = svg.getBoundingClientRect(); const vb = svg.viewBox.baseVal; return { x: (e.clientX - r.left) / r.width * vb.width, y: (e.clientY - r.top) / r.height * vb.height }; };
  const bindDrag = () => {
    const g = $('#plH', svg);
    g.addEventListener('pointerdown', e => { const p = pt(e); drag = { dx: p.x - (ox + st.x * sc), dy: p.y - (oy + st.y * sc) }; svg.setPointerCapture(e.pointerId); e.preventDefault(); });
    g.addEventListener('keydown', e => { const d = e.shiftKey ? 1 : .5; const m = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] }[e.key]; if (!m) return; e.preventDefault(); st.x += m[0]; st.y += m[1]; draw(); $('#plH', svg).focus(); });
  };
  svg.addEventListener('pointermove', e => { if (!drag) return; const p = pt(e); st.x = Math.round(((p.x - drag.dx - ox) / sc) * 2) / 2; st.y = Math.round(((p.y - drag.dy - oy) / sc) * 2) / 2; draw(); });
  const end = () => { drag = null; };
  svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);
  $$('[data-k]', el).forEach(i => i.addEventListener('input', () => { const k = i.dataset.k; st[k] = k === 'street' ? i.value : (parseFloat(i.value) || st[k]); draw(); }));
  draw();
};

/* 3. Материалы стен */
W.walls = el => {
  const M = [
    { n: 'Газобетон D500, 400 мм', R: 3.0, m: 220, s: 9, c: 100 },
    { n: 'Керамоблок, 440 мм', R: 3.3, m: 330, s: 7, c: 125 },
    { n: 'Керамзитобетон 390 + утеплитель 100', R: 3.6, m: 360, s: 6, c: 105 },
    { n: 'Полнотелый кирпич, 510 мм', R: 0.9, m: 920, s: 3, c: 170 },
    { n: 'Каркас, утеплитель 200 мм', R: 4.2, m: 60, s: 10, c: 90 }
  ];
  const P = { R: ['Тепло', 'Сопротивление теплопередаче, м²·°С/Вт. Белая черта — требуемое значение для Невинномысска, около 2,5', 5, v => fmt(v, 1), 2.5], m: ['Масса стены', 'Килограммов на 1 м² стены. Чем легче дом, тем меньше сейсмические нагрузки и нагрузка на фундамент', 1000, v => fmt(v) + ' кг'], s: ['Скорость', 'Относительная скорость возведения коробки, баллы из 10', 10, v => v + '/10'], c: ['Стоимость стены', 'Относительная стоимость 1 м² готовой стены с кладкой, газобетон = 100. Ориентир по рынку, зависит от поставщика', 200, v => v] };
  let k = 'R';
  el.innerHTML = `<div class="w-h">Сравнение материалов стен</div><div class="chips" role="group" aria-label="Параметр">${Object.keys(P).map(x => `<button type="button" class="chip" data-p="${x}" aria-pressed="${x === k}">${P[x][0]}</button>`).join('')}</div><p class="w-note" id="wlD" style="margin:12px 0 16px"></p><div id="wlB"></div>`;
  const run = () => {
    const p = P[k]; $('#wlD', el).textContent = p[1];
    const best = k === 'R' || k === 's' ? Math.max(...M.map(x => x[k])) : Math.min(...M.map(x => x[k]));
    $('#wlB', el).innerHTML = bars(M.map(x => ({ n: x.n, v: x[k], req: k === 'R' ? p[4] : null, cls: x[k] === best ? 'best' : (k === 'R' && x.R < 2.5 ? 'lo' : '') })), p[2], p[3]);
    animBars(el);
  };
  el.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return; k = b.dataset.p; $$('[data-p]', el).forEach(x => x.setAttribute('aria-pressed', x === b)); run(); });
  run();
};

/* 4. Мощность */
W.power = el => {
  const L = [
    ['base', 'Свет, розетки, техника', 3, 1, .6], ['ind', 'Индукционная плита', 7, 1, .5], ['oven', 'Духовой шкаф', 3, 1, .5], ['dish', 'Посудомоечная машина', 2, 1, .5], ['wash', 'Стиральная машина', 2.2, 1, .5],
    ['boil', 'Электрический бойлер', 2, 0, .8], ['ac', 'Кондиционеры, 3 шт.', 3, 1, .8], ['pump', 'Насос скважины', 1, 0, .6], ['tp', 'Электрический тёплый пол, 30 м²', 4.5, 0, .9],
    ['eboil', 'Электрокотёл (вместо газа)', 12, 0, 1], ['sauna', 'Электрокаменка в сауне', 6, 0, .7], ['ev', 'Зарядка электромобиля', 7.4, 0, .9], ['work', 'Мастерская, инструмент', 3, 0, .4]
  ];
  el.innerHTML = `<div class="w-h">Калькулятор мощности</div><div class="pw">${L.map(([k, n, p, on]) => `<label><input type="checkbox" data-k="${k}" ${on ? 'checked' : ''}><span>${n}</span><em>${fmt(p, 1)} кВт</em></label>`).join('')}</div>
  <div class="gauge"><svg viewBox="0 0 132 132" aria-hidden="true"><circle class="bg" cx="66" cy="66" r="56"/><circle class="fg" id="pwFg" cx="66" cy="66" r="56" stroke-dasharray="351.86" stroke-dashoffset="351.86"/></svg><div id="pwOut" aria-live="polite"></div></div>`;
  const run = () => {
    let inst = 0, calc = 0;
    $$('input[data-k]', el).forEach(i => { if (!i.checked) return; const r = L.find(x => x[0] === i.dataset.k); inst += r[2]; calc += r[2] * r[4]; });
    calc = Math.max(calc, 1);
    const need = Math.ceil(calc), over = need > 15;
    const fg = $('#pwFg', el); fg.style.strokeDashoffset = 351.86 * (1 - clamp(calc / 15, 0, 1)); fg.classList.toggle('over', over);
    $('#pwOut', el).innerHTML = `<div class="w-big">≈ ${fmt(calc, 1)} кВт<small>расчётная нагрузка при установленной мощности ${fmt(inst, 1)} кВт</small></div>
    <p style="margin-top:12px">${over ? `<b class="st-bad">Больше 15 кВт.</b> Запрашивайте ${need} кВт: подключение пойдёт по общим правилам и обойдётся дороже — закладывайте это в бюджет заранее.` : `<b class="st-ok">Укладываетесь в 15 кВт</b> — подключение по льготной процедуре для частного дома, запас ${fmt(15 - calc, 1)} кВт.`}</p>
    <p class="w-note">Упрощённый расчёт с коэффициентами одновременности. Точную мощность и сечение кабеля считает проектировщик электрики.</p>`;
  };
  el.addEventListener('change', run); run();
};

/* 5. Уклон кровли */
W.roof = el => {
  const st = { span: 10, hgt: 2.8, type: 'gable', ov: .5 };
  const MAT = [['Металлочерепица', 14], ['Гибкая черепица', 12], ['Композитная черепица', 12], ['Фальцевая кровля', 5], ['Керамическая черепица', 22], ['Профнастил', 12]];
  el.innerHTML = `<div class="w-h">Калькулятор уклона</div>
  <div class="chips" role="group" aria-label="Форма крыши" style="margin-bottom:14px"><button type="button" class="chip" data-t="gable" aria-pressed="true">Двускатная</button><button type="button" class="chip" data-t="shed" aria-pressed="false">Односкатная</button></div>
  <div class="w-row"><label class="w-f">Пролёт (ширина дома), м<input type="number" min="4" max="20" step=".5" data-k="span" value="${st.span}"></label><label class="w-f">Высота конька над стенами, м<input type="range" min=".3" max="6" step=".1" data-k="hgt" value="${st.hgt}"><span id="rfH"></span></label><label class="w-f">Вынос свеса, м<input type="number" min="0" max="1.2" step=".1" data-k="ov" value="${st.ov}"></label></div>
  <svg class="roofsvg" id="rfSvg" viewBox="0 0 520 260" aria-hidden="true"></svg>
  <div class="w-out" id="rfOut" aria-live="polite"></div>`;
  const run = () => {
    const run2 = st.type === 'gable' ? st.span / 2 : st.span, ang = Math.atan2(st.hgt, run2) * 180 / Math.PI;
    const slope = Math.hypot(run2, st.hgt) + st.ov / Math.cos(ang * Math.PI / 180);
    $('#rfH', el).textContent = fmt(st.hgt, 1) + ' м';
    const s = 380 / st.span, bx = 70, by = 220, w = st.span * s, hh = Math.min(st.hgt * s, 190);
    const apx = st.type === 'gable' ? bx + w / 2 : bx + w;
    $('#rfSvg', el).innerHTML = `<rect x="${bx}" y="${by}" width="${w}" height="34" fill="#ffffff14"/>
     <path d="M${bx - 14} ${by + 6} L${apx} ${by - hh} ${st.type === 'gable' ? `L${bx + w + 14} ${by + 6}` : `L${bx + w} ${by - hh} L${bx + w} ${by}`}" fill="color-mix(in srgb,var(--accent) 30%,transparent)" stroke="var(--accent)" stroke-width="4" stroke-linejoin="round"/>
     <line x1="${apx}" y1="${by}" x2="${apx}" y2="${by - hh}" stroke="#ffffff60" stroke-dasharray="4 4"/>
     <path d="M${bx + 46} ${by} A46 46 0 0 0 ${bx + 46 * Math.cos(ang * Math.PI / 180)} ${by - 46 * Math.sin(ang * Math.PI / 180)}" fill="none" stroke="#fff" stroke-width="2"/>
     <text x="${bx + 54}" y="${by - 10}" fill="#fff" class="dimlbl" style="font-size:15px">${fmt(ang, 0)}°</text>`;
    $('#rfOut', el).innerHTML = `<div class="w-big">${fmt(ang, 0)}°<small>уклон ската · длина ската со свесом ≈ ${fmt(slope, 2)} м</small></div>
     <div class="mats">${MAT.map(([n, mn]) => `<div class="${ang >= mn ? '' : 'no'}"><i>${ang >= mn ? '✓' : '–'}</i>${n}<small style="margin-left:auto;opacity:.7">от ${mn}°</small></div>`).join('')}</div>
     <p class="w-note">Минимальные уклоны — типовые рекомендации производителей; точное значение смотрите в инструкции выбранной системы. Для мансарды удобен уклон 30–45°.</p>`;
  };
  el.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b) return; st.type = b.dataset.t; $$('[data-t]', el).forEach(x => x.setAttribute('aria-pressed', x === b)); run(); });
  $$('[data-k]', el).forEach(i => i.addEventListener('input', () => { st[i.dataset.k] = parseFloat(i.value) || st[i.dataset.k]; run(); }));
  run();
};

/* 6. Освещённость 1:8 */
W.light = el => {
  const st = { area: 18, wins: [[1.5, 1.5, 1]] };
  el.innerHTML = `<div class="w-h">Проверка освещённости</div>
  <div class="w-row"><label class="w-f">Площадь комнаты, м²<input type="number" min="4" max="120" step=".5" id="lgA" value="${st.area}"></label></div>
  <div class="wins" id="lgW"></div><button type="button" class="btn btn-sm btn-ghost" id="lgAdd" style="color:var(--band-ink)">+ Добавить окно</button>
  <div class="gauge" style="margin-top:18px"><svg viewBox="0 0 132 132" aria-hidden="true"><circle class="bg" cx="66" cy="66" r="56"/><circle class="fg" id="lgFg" cx="66" cy="66" r="56" stroke-dasharray="351.86" stroke-dashoffset="351.86"/></svg><div id="lgOut" aria-live="polite"></div></div>`;
  const rows = () => {
    $('#lgW', el).innerHTML = st.wins.map((w, i) => `<div class="wr"><label class="w-f">Ширина, м<input type="number" min=".4" max="8" step=".1" data-i="${i}" data-j="0" value="${w[0]}"></label><label class="w-f">Высота, м<input type="number" min=".4" max="3.5" step=".1" data-i="${i}" data-j="1" value="${w[1]}"></label><label class="w-f">Штук<input type="number" min="1" max="10" step="1" data-i="${i}" data-j="2" value="${w[2]}"></label><button type="button" class="btn btn-sm" data-del="${i}" aria-label="Удалить окно" ${st.wins.length < 2 ? 'disabled' : ''}>×</button></div>`).join('');
  };
  const run = () => {
    const A = st.wins.reduce((s, w) => s + w[0] * w[1] * w[2], 0), need = st.area / 8, r = A / need;
    const fg = $('#lgFg', el); fg.style.strokeDashoffset = 351.86 * (1 - clamp(r, 0, 1)); fg.classList.toggle('over', r < 1);
    $('#lgOut', el).innerHTML = `<div class="w-big">1 : ${fmt(st.area / Math.max(A, .01), 1)}<small>площадь окон ${fmt(A, 2)} м² при норме не меньше ${fmt(need, 2)} м²</small></div>
    <p style="margin-top:12px">${r >= 1 ? `<b class="st-ok">Света достаточно.</b> ${r > 1.8 ? 'Много остекления — на юг и запад нужна солнцезащита.' : 'Для гостиной можно добавить панорамное окно.'}` : `<b class="st-bad">Не хватает ${fmt(need - A, 2)} м² окон</b> — например, ещё одно окно ${fmt(Math.ceil((need - A) / 1.4 * 10) / 10, 1)} × 1,4 м.`}</p>`;
  };
  el.addEventListener('input', e => { const t = e.target; if (t.id === 'lgA') st.area = parseFloat(t.value) || st.area; else if (t.dataset.i != null) st.wins[+t.dataset.i][+t.dataset.j] = parseFloat(t.value) || 0; run(); });
  el.addEventListener('click', e => { if (e.target.id === 'lgAdd') { st.wins.push([1.2, 1.4, 1]); rows(); run(); } const d = e.target.closest('[data-del]'); if (d) { st.wins.splice(+d.dataset.del, 1); rows(); run(); } });
  rows(); run();
};

/* 7. Ипотека */
W.mortgage = el => {
  const st = { price: 6500000, down: 20, years: 25, rate: 6 };
  el.innerHTML = `<div class="w-h">Калькулятор платежа</div>
  <div class="chips" role="group" aria-label="Программа" style="margin-bottom:14px"><button type="button" class="chip" data-r="6" aria-pressed="true">Семейная · 6%</button><button type="button" class="chip" data-r="3" aria-pressed="false">Сельская · 3%</button><button type="button" class="chip" data-r="x" aria-pressed="false">Своя ставка</button></div>
  <div class="w-row"><label class="w-f">Стоимость дома, ₽<input type="number" min="1000000" step="100000" data-k="price" value="${st.price}"></label><label class="w-f">Первый взнос, %<input type="number" min="20" max="90" step="1" data-k="down" value="${st.down}"></label><label class="w-f">Срок, лет<input type="number" min="5" max="30" step="1" data-k="years" value="${st.years}"></label><label class="w-f">Ставка, %<input type="number" min="0.1" max="40" step="0.1" data-k="rate" id="mRate" value="${st.rate}"></label></div>
  <div class="w-out" id="mOut" aria-live="polite"></div>`;
  const run = () => {
    const L = st.price * (1 - st.down / 100), n = st.years * 12, i = st.rate / 1200;
    const pay = i ? L * i / (1 - Math.pow(1 + i, -n)) : L / n, tot = pay * n, over = tot - L;
    $('#mOut', el).innerHTML = `<div class="w-big">${fmt(pay)} ₽/мес<small>кредит ${fmt(L)} ₽ · первый взнос ${fmt(st.price - L)} ₽</small></div>
    <div class="mchart"><s class="p" style="width:${L / tot * 100}%"></s><s class="i" style="width:${over / tot * 100}%"></s></div>
    <div class="legend"><span><i style="background:var(--accent-2)"></i>тело кредита ${fmt(L)} ₽</span><span><i style="background:var(--accent)"></i>проценты ${fmt(over)} ₽</span></div>
    <div class="w-cta"><a class="btn btn-acc" href="../index.html#mortgage">Подробный расчёт на сайте</a><a class="btn btn-ghost" href="../index.html#projects">Подобрать проект под бюджет</a></div>
    <p class="w-note">Расчёт по аннуитетной схеме при неизменной ставке. По семейной ипотеке льготная ставка субсидируется 15 лет; условия, лимиты и итоговую ставку подтверждает банк.</p>`;
  };
  el.addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (!b) return; $$('[data-r]', el).forEach(x => x.setAttribute('aria-pressed', x === b)); if (b.dataset.r !== 'x') { st.rate = +b.dataset.r; $('#mRate', el).value = st.rate; } else $('#mRate', el).focus(); run(); });
  $$('[data-k]', el).forEach(i => i.addEventListener('input', () => { st[i.dataset.k] = parseFloat(i.value) || st[i.dataset.k]; if (i.dataset.k === 'rate') $$('[data-r]', el).forEach(x => x.setAttribute('aria-pressed', x.dataset.r === 'x')); run(); }));
  run();
};

/* 8. Чек-лист */
W.checklist = el => {
  const S = [['ЕГРН: вид разрешённого использования и границы участка', 'до покупки'], ['ГПЗУ с отступами и параметрами', '2–3 недели'], ['Вынос границ участка в натуру', '1 день'], ['Топографическая съёмка 1:500', '3–7 дней'], ['Инженерно-геологические изыскания', '2–3 недели'], ['Проект дома и привязка к участку', '3–6 недель'], ['Заявки на техусловия: свет, газ, вода', 'параллельно'], ['Уведомление о планируемом строительстве', '7 рабочих дней'], ['Разбивка осей дома геодезистом', '1 день'], ['Исполнительная съёмка фундамента', '1 день'], ['Технический план готового дома', '1–2 недели'], ['Уведомление об окончании строительства и регистрация', 'по закону ~ месяц']];
  const done = store.get('chk', []);
  el.innerHTML = `<div class="w-h">Чек-лист подготовки</div><div class="ckbar"><s id="ckS"></s></div><ul class="ck">${S.map((s, i) => `<li><label><input type="checkbox" data-i="${i}" ${done.includes(i) ? 'checked' : ''}><span>${s[0]}</span><small>${s[1]}</small></label></li>`).join('')}</ul><p class="w-note" id="ckN"></p>`;
  const run = () => {
    const d = $$('input', el).filter(x => x.checked).map(x => +x.dataset.i); store.set('chk', d);
    $('#ckS', el).style.setProperty('--v', d.length / S.length * 100 + '%');
    $('#ckN', el).textContent = d.length === S.length ? 'Всё готово — можно строить!' : `Выполнено ${d.length} из ${S.length}. Отметки сохраняются в этом браузере.`;
  };
  el.addEventListener('change', run); run();
};

$$('[data-widget]').forEach(el => { const f = W[el.dataset.widget]; if (!f) return; try { f(el); } catch (e) { el.innerHTML = '<p>Не удалось загрузить калькулятор.</p>'; console.error(e); } });
window.__artOk = true;
})();
