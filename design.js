/* The five presentation layouts share one catalogue, calculator and editor. */
(() => {
  'use strict';
  const root = document.documentElement;
  const themes = { original: 'Оригинал', monolit: 'Монолит', mist: 'Туман', grove: 'Роща', line: 'Линия' };
  const ids = Object.keys(themes);
  const find = s => document.querySelector(s);
  const fromURL = () => new URL(location.href).searchParams.get('design');
  const read = () => { try { return localStorage.getItem('nvd_design'); } catch { return null; } };
  let current = ids.includes(fromURL()) ? fromURL() : ids.includes(read()) ? read() : 'original';
  const setRoot = id => {
    current = id;
    if (id === 'original') delete root.dataset.design;
    else root.dataset.design = id;
    try { localStorage.setItem('nvd_design', id); } catch { /* Private browsing */ }
  };
  setRoot(current);

  const arrow = '<svg class="d-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" aria-hidden="true"><path d="M3 12H21M14 5l7 7-7 7"/></svg>';
  const picture = (k, cls = '', lazy = false) => '<img class="' + cls + '" src="img/' + k + '.webp" alt="" ' + (lazy ? 'loading="lazy"' : 'fetchpriority="high"') + '>';
  const action = (to, label, cls = '') => '<a class="d-btn ' + cls + '" href="#' + to + '">' + label + arrow + '</a>';
  const facts = '<ul class="d-facts"><li><b>10+</b>лет на рынке</li><li><b>90+</b>домов построено</li><li><b>40+</b>готовых проектов</li></ul>';
  const services = [
    ['projects', 'Готовые проекты', 'monolit', 'Планировки, площади и цены под ключ'],
    ['konstruktor', 'Конструктор дома', 'interior', 'Окна, стены и отделка в 3D'],
    ['expert', 'Материалы и сети', 'mist', 'Фундамент, стены и инженерия'],
    ['stroim', 'Этапы стройки', 'line', 'От разметки участка до сдачи дома']
  ];
  function links(kind) {
    return services.map(([to, name, img, desc], i) =>
      `<a href="#${to}" class="d-service"><span class="d-index">0${i+1}</span><strong>${name}</strong>${arrow}<small>${desc}</small>${kind === 'monolit' ? picture(img, '', true) : ''}</a>`).join('');
  }

  const covers = {
    monolit: () => `
      <div class="d-scene mono-scene">
        ${picture('monolit', 'd-back')}
        <svg class="mono-text" viewBox="0 0 1000 175" aria-hidden="true" preserveAspectRatio="none"><text x="-7" y="165" font-size="219" font-weight="900" textLength="1011" lengthAdjust="spacingAndGlyphs">НА ВЕКА ДОМА</text></svg>
        ${picture('monolit', 'd-front')}
      </div>
      <div class="mono-copy d-enter">
        <h1>Строим дома<br><em>с характером.</em></h1>
        <p>Загородные дома под ключ в Ставропольском крае. Фиксируем смету и сроки в договоре.</p>
        <div class="d-actions">${action('price', 'Получить расчёт')}${action('projects', 'Смотреть проекты', 'd-outline')}</div>
      </div>
      <div class="mono-footer">${facts}
        <div class="d-controls"><span data-slide-number aria-live="polite">01</span><i></i>03
          <button type="button" data-slide="-1" aria-label="Предыдущее фото">${arrow}</button>
          <button type="button" data-slide="1" aria-label="Следующее фото">${arrow}</button>
        </div>
      </div>`,
    mist: () => `
      <div class="d-scene">${picture('mist','d-wander')}</div>
      <div class="mist-copy d-enter">
        <h1>Проектирование<br>и строительство<br>частных домов</h1>
        <p>От первого эскиза до ключей от дома. Работаем в Невинномысске и по всему Ставропольскому краю.</p>
        ${action('contact','Обсудить проект')}
      </div>
      <a class="mist-side" href="#konstruktor"><span>Соберите</span>свой дом<br>в 3D ${arrow}</a>
      <div class="mist-points">${[['expert','Материалы'],['projects','Проекты домов'],['price','Расчёт цены'],['stroim','Этапы стройки']].map(([id,title],i)=>
      `<a href="#${id}" aria-label="${title}" style="--n:${i}"><span>${title}</span></a>`).join('')}</div>
      <a href="#feature" class="mist-scroll" aria-label="К принципам работы">${arrow}</a>`,
    grove: () => `
      <div class="d-scene">${picture('grove','d-wander')}</div>
      <div class="grove-copy d-enter">
        <h1>Дом за городом.<br>Ближе к природе.</h1>
        <p>Строим частные дома в Ставропольском крае. Выберите проект или создайте свою планировку в 3D.</p>
        ${action('konstruktor','Собрать свой дом')}
      </div>
      <a href="#stroim" class="grove-play" aria-label="Посмотреть анимацию строительства">
        <span>Как мы строим</span><i><svg viewBox="0 0 24 24" width="25" aria-hidden="true"><path d="M6 3L21 12L6 21Z" fill="currentColor"/></svg></i>
        <small>75 секунд</small>
      </a>`,
    line: () => `
      <h1 class="line-title" aria-label="На века дома"><span>НА ВЕКА</span><span>ДОМА</span></h1>
      <div class="line-about d-enter">
        <span>Ставропольский край</span>
        <p>Проектирование и строительство частных домов под ключ</p>
        ${action('projects','Выбрать проект')}
      </div>
      ${facts}
      <a href="#konstruktor" class="line-image">${picture('line')}<span>Открыть конструктор <b>3D</b> ${arrow}</span></a>`
  };
  const features = {
    monolit: () => `<div class="wrap">
      <div class="mono-intro"><div><small class="d-label">Наши услуги</small><h2>Полный цикл<br>строительства<br>вашего дома</h2></div>
      <p>Выберите готовый проект, измените планировку в конструкторе и узнайте стоимость строительства с учётом материалов.</p>
      <a href="#konstruktor" class="mono-link">${arrow} Собрать дом</a></div>
      <div class="service-row">${links('monolit')}</div></div>`,
    mist: () => `<div class="wrap mist-intro">
      <h2>Принципы, на которых<br>строится наша работа</h2>
      <div class="mist-columns">
       <article><h3>Учитываем участок</h3><p>Изучаем рельеф и грунт, подбираем фундамент. Разворачиваем дом так, чтобы в комнатах было достаточно света.</p></article>
       <article><h3>Проектируем под семью</h3><p>В конструкторе можно передвинуть стены, выбрать размеры окон, добавить террасу и посмотреть дом со всех сторон.</p></article>
       <article><h3>Показываем каждый этап</h3><p>Фиксируем стоимость в договоре. В личном кабинете можно следить за ходом стройки и смотреть фотоотчёты.</p></article>
      </div></div><div class="service-row">${links('mist')}</div>`,
    grove: () => `<div class="wrap grove-intro">
      ${[['garden','Участок','stati/raspolozhenie.html'],['interior','Планировка','#konstruktor'],['grove','Архитектура','#projects']].map(([img,label,to],i)=>
        `<a href="${to}">${picture(img,'',true)}<span>0${i+1}<b>${label}</b></span>${arrow}</a>`).join('')}
      <div class="grove-summary"><h2>О компании</h2><p>Больше десяти лет строим дома для семей Ставрополья. Начинаем с участка и обсуждения того, как вы хотите жить.</p>
        <a href="#map">90+ построенных домов ${arrow}</a></div></div>`,
    line: () => `<div class="wrap line-intro">
      <h2>От первой линии на плане <span>до ключей от дома.</span> <em>Выберите, с чего начать.</em></h2>
      <div class="line-grid"><div class="service-row">${links('line')}</div><div class="line-preview">${picture('line','',true)}</div></div>
      </div>`
  };

  let featureObserver;
  function buildHome(id) {
    const cover = find('#cover'), feature = find('#feature');
    cover.innerHTML = covers[id]?.() || '';
    feature.innerHTML = features[id]?.() || '';
    const why = find('#why'), strip = find('.marquee'), catalog = find('#projects');
    // Keep a single set of links, filters and controls as the section order changes.
    if (id === 'grove') catalog.after(strip, why);
    else if (id === 'original') feature.after(strip, why);
    else { feature.after(why); catalog.after(strip); }
    find('.studio-steps')?.remove();
    find('.studio-about')?.remove();
    if (id === 'monolit') {
      why.insertAdjacentHTML('afterend', `<section class="studio-steps">
        <div class="wrap">
          <h2>От идеи до ключей<br>в четыре шага</h2>
          <a href="#contact"><span>01</span>Знакомство<br>и участок</a>
          <a href="#price"><span>02</span>Проект<br>и смета</a>
          <a href="#stroim"><span>03</span>Строительство</a>
          <a href="#real"><span>04</span>Готовый дом</a>
        </div>
      </section>`);
      const images = ['monolit', 'mist', 'interior'];
      let n = 0;
      cover.querySelectorAll('[data-slide]').forEach(button => button.onclick = () => {
        n = (n + Number(button.dataset.slide) + images.length) % images.length;
        const scene = cover.querySelector('.d-scene');
        scene.querySelector('.d-back').src = 'img/' + images[n] + '.webp';
        scene.classList.toggle('alternate', n !== 0);
        cover.querySelector('[data-slide-number]').textContent = '0' + (n+1);
        if (!reduce.matches) scene.animate([{ opacity:.45 }, {opacity:1}], {duration:550});
      });
    }
    if (id === 'mist') {
      why.querySelector('.wrap').insertAdjacentHTML('afterbegin', `<div class="studio-about">
        <div><span>О компании</span><h2>На века дома</h2></div>
        <p>Больше десяти лет строим частные дома в Невинномысске и Ставропольском крае.</p>
        <a href="#map">Наши объекты ${arrow}</a>
      </div>`);
    }
    if (id === 'line') {
      const img = feature.querySelector('.line-preview img');
      feature.querySelectorAll('.d-service').forEach((a,i) => {
        const update = () => {
          img.src = 'img/' + services[i][2] + '.webp';
          if (!reduce.matches) img.animate([{opacity:.6,scale:1.06},{opacity:1,scale:1}],{duration:480});
        };
        a.onpointerenter = a.onfocus = update;
      });
    }
    featureObserver?.disconnect();
    featureObserver = new IntersectionObserver((entries, observer) => {
      if (entries.some(e => e.isIntersecting)) { feature.classList.add('shown'); observer.disconnect(); }
    });
    feature.classList.remove('shown');
    if (id !== 'original') featureObserver.observe(feature);
  }

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  function mount(updateBrand) {
    const home = !!find('#cover');
    const panel = find('.demobar');
    if (!panel || panel.dataset.ready) return;
    panel.dataset.ready = '1';
    panel.title = panel.textContent;
    panel.innerHTML = `<span class="ds-name">Дизайн сайта</span><div class="ds-options" role="group" aria-label="Дизайн сайта">${ids.map((id,i)=>
      `<button type="button" data-layout="${id}"><i></i>${themes[id]}</button>`).join('')}</div><span class="ds-demo">Демо · заявки не отправляются</span>`;
    if (home) {
      find('#brand .wrap').insertAdjacentHTML('afterbegin', `<div class="d-choices"><h2>Дизайн сайта</h2><div>${ids.map(id=>`<button type="button" data-layout="${id}"><img alt="" loading="lazy" src="img/${id === 'original' ? 'milan-1.jpg' : id+'.webp'}">${themes[id]}</button>`).join('')}</div></div>`);
      find('#projects .note').insertAdjacentHTML('beforeend','<span class="d-note"> Иллюстрации на обложке и в блоке услуг созданы для презентации дизайна и не входят в каталог.</span>');
    }
    function apply(id, changed) {
      setRoot(id);
      document.querySelectorAll('[data-layout]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.layout === id)));
      if (home) {
        const skin = find('#editorSkin');
        if (id === 'original') delete skin.dataset.brand;
        else skin.dataset.brand = 'vozduh';
        buildHome(id);
        if (changed) updateBrand();
      } else {
        let brand = 'vozduh';
        try { brand = JSON.parse(localStorage.getItem('nvd_brand')) || brand; } catch {}
        root.dataset.brand = id === 'original' ? brand : 'studio';
      }
    }
    apply(current, false);
    const change = (id, top) => {
      // Keep the visible section in place when the layouts above it change height.
      const sections = home ? 'main>section, #feature, footer' : 'article h2, .ah, footer';
      let pin = !top && [...document.querySelectorAll(sections)].reverse().find(el =>
        el.offsetHeight && el.getBoundingClientRect().top < innerHeight * .42);
      // Follow the house under the reader's eye, even when the rows become a carousel.
      const list = find('#projGrid');
      const project = pin?.id === 'projects' && (pin.getBoundingClientRect().top < 0 || list.scrollLeft > 1) &&
        [...pin.querySelectorAll('[data-project]')].find(el => {
          const r = el.getBoundingClientRect();
          return r.left >= list.getBoundingClientRect().left - 1 && r.right <= innerWidth && r.top <= innerHeight * .46 && r.bottom > innerHeight * .38;
        });
      if (project) pin = project;
      const y = pin && pin.getBoundingClientRect().top;
      const url = new URL(location.href);
      url.searchParams.set('design', id);
      if (top) url.hash = '';
      history.replaceState(history.state, '', url);
      find('#nav')?.classList.remove('open');
      find('#burger')?.setAttribute('aria-expanded', 'false');
      apply(id, true);
      if (project) {
        const grid = find('#projGrid');
        pin = find('[data-project="' + project.dataset.project + '"]') || grid;
        if (grid.scrollWidth > grid.clientWidth) grid.scrollLeft = pin.getBoundingClientRect().left - grid.getBoundingClientRect().left;
      }
      if (top) window.scrollTo({top:0,behavior:'instant'});
      else if (pin && pin.offsetHeight) {
        const align = () => {
          const r = pin.getBoundingClientRect();
          const target = project ? Math.max(y, Math.min(120, innerHeight * .38 - r.height)) : y;
          window.scrollBy({top:r.top - target,behavior:'instant'});
        };
        align();
        if (document.fonts.status === 'loading') {
          const at = scrollY;
          document.fonts.ready.then(() => {
            if (current === id && Math.abs(at - scrollY) < 4) align();
          });
        }
      }
      window.dispatchEvent(new Event('scroll'));
      window.dispatchEvent(new Event('resize'));
    };
    document.addEventListener('click', ev => {
      const b = ev.target.closest('[data-layout]');
      if (!b) return;
      const id = b.dataset.layout;
      const top = home && (b.closest('.d-choices') || scrollY < innerHeight * .55 ||
        (id === 'original' && find('#feature').getBoundingClientRect().bottom > innerHeight * .42));
      if (id === current && !top) return;
      const commit = () => change(id, top);
      if (document.startViewTransition && !reduce.matches) document.startViewTransition(commit);
      else commit();
    });
    window.addEventListener('pageshow', ev => {
      if (ev.persisted && ids.includes(read()) && current !== read()) change(read(), false);
    });
  }
  window.NvdDesign = { mount };
  document.addEventListener('DOMContentLoaded', () => { if (!find('#cover')) mount(); });
})();
