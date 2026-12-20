(() => {
  'use strict';
  const root = document.getElementById('mall-map');
  if (!root) return;

  const FALLBACK = {
    center: { name: 'ТЦ «Синий пролёт»' },
    categories: [
      ['c0', 'Книги', '#ffb454'], ['c1', 'Кофейня', '#ff8a5b'], ['c2', 'Товары для дома', '#7ee0b8'],
      ['c3', 'Цветы', '#ff7fb0'], ['c4', 'Фотоуслуги', '#8fb4ff'], ['c5', 'Ателье', '#b69cff'],
      ['c6', 'Одежда', '#5ad1ff'], ['c7', 'Обувь', '#f2c14e'], ['c8', 'Освещение', '#ffe066'],
      ['c9', 'Электроника', '#5cf2d6'], ['c10', 'Часы и аксессуары', '#d8a6ff'], ['c11', 'Пиццерия', '#ff7a59'],
      ['c12', 'Кафе', '#ffcf66'], ['c13', 'Игрушки', '#ff9de2'], ['c14', 'Кинотеатр', '#7a8cff'],
      ['c15', 'Настольные игры', '#9ee37d'], ['c16', 'Десерты', '#ffa8c7']
    ].map(([id, name, color]) => ({ id, name, color })),
    floorNames: ['Книги', 'Кофейня', 'Товары для дома', 'Цветы', 'Фотоуслуги', 'Ателье',
      'Одежда', 'Обувь', 'Освещение', 'Электроника', 'Электроника', 'Часы и аксессуары',
      'Пиццерия', 'Кафе', 'Игрушки', 'Кинотеатр', 'Настольные игры', 'Десерты'],
    shopNames: [
      ['Бумажный карман', 'Пенка и крошка', 'Мята и лён', 'Цветочная полка', 'Тихий объектив', 'Ровный шов'],
      ['Городской шов', 'Лёгкий шаг', 'Угол света', 'Северная нить', 'Полка звука', 'Берег часов'],
      ['Тесто и дым', 'Суп и ложка', 'Маленький космос', 'Белый экран', 'Круг игры', 'Яблочная пауза']
    ]
  };
  const shopNames = (typeof MALL !== 'undefined' && MALL && MALL.shops)
    ? [0, 1, 2].map((f) => MALL.shops.filter((s) => s.floor === String(f + 1)).map((s) => s.name))
    : FALLBACK.shopNames;
  if (!shopNames[0] || !shopNames[0].length) shopNames.forEach((f, i) => { f.push(...FALLBACK.shopNames[i]); });
  const categories = (typeof MALL !== 'undefined' && MALL && MALL.categories && MALL.categories.length)
    ? MALL.categories
    : FALLBACK.categories;
  const catByName = Object.fromEntries(categories.map((c) => [c.name, c]));
  const shopInfo = (floor, index) => {
    if (typeof MALL !== 'undefined' && MALL && MALL.shops) {
      const s = MALL.shops.find((x) => x.floor === String(floor) && String(x.room) === String(floor * 100 + index + 1));
      if (s) {
        const cat = categories.find((c) => c.id === s.category) || { name: '', color: '#7aa7ff' };
        return { name: s.name, category: cat.name, color: cat.color || '#7aa7ff', hours: s.hours || '10:00–21:00' };
      }
    }
    const cat = catByName[FALLBACK.floorNames[(floor - 1) * 6 + index]] || { name: '', color: '#7aa7ff' };
    return { name: shopNames[floor - 1][index], category: cat.name, color: cat.color, hours: '10:00–21:00' };
  };

  const plans = [
    [[24, 24, 143, 100], [175, 24, 108, 100], [291, 50, 217, 74], [24, 174, 196, 93], [228, 174, 118, 93], [354, 174, 268, 93]],
    [[24, 24, 174, 100], [206, 24, 77, 100], [291, 50, 217, 74], [24, 174, 149, 93], [181, 174, 232, 93], [421, 174, 201, 93]],
    [[24, 24, 112, 100], [144, 24, 139, 100], [291, 50, 217, 74], [24, 174, 303, 93], [335, 174, 147, 93], [490, 174, 132, 93]]
  ];
  const outline = 'M8 12H281V4H382V29H524V87H640V285H394V294H269V285H8Z';
  const perimeter = [[8, 12], [281, 12], [281, 4], [382, 4], [382, 29], [524, 29], [524, 87], [640, 87], [640, 285], [394, 285], [394, 294], [269, 294], [269, 285], [8, 285], [8, 12]];

  root.innerHTML = `
    <div class="mm-top">
      <form class="mm-search" id="find" role="search">
        <div class="mm-field">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/></svg>
          <label class="sr-only" for="query" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Название магазина или категория</label>
          <input id="query" name="q" type="search" placeholder="Найдите магазин или категорию — например, «кофе» или «книги»" autocomplete="off">
        </div>
        <button type="submit">Найти</button>
      </form>
      <ul class="mm-matches" id="matches" aria-label="Результаты поиска" hidden></ul>
      <p class="mm-status" id="status" role="status"></p>
    </div>
    <div class="mm-layout">
      <aside class="mm-side">
        <nav class="mm-controls" aria-label="Этажи">
          <p class="mm-label">Этажи</p>
          <button type="button" data-floor="3"><span class="floor-tag">3</span><span class="floor-meta">этаж</span></button>
          <button type="button" data-floor="2"><span class="floor-tag">2</span><span class="floor-meta">этаж</span></button>
          <button type="button" data-floor="1"><span class="floor-tag">1</span><span class="floor-meta">этаж</span></button>
          <button type="button" data-floor="0">Всё здание</button>
          <button type="button" id="pause" class="mm-pause" aria-pressed="false">Пауза вращения</button>
        </nav>
        <div class="mm-now">
          <p class="mm-now-title" id="mm-now-title">Общий вид здания</p>
          <output aria-live="polite" id="mm-output"></output>
          <select aria-label="Павильон" id="mm-select" hidden></select>
          <div class="mm-room-card" id="mm-room-card"></div>
          <button type="button" id="whole" hidden>Показать весь этаж</button>
        </div>
      </aside>
      <div class="mm-view">
        <div class="mm-stage" id="mm-stage">
          <span class="mm-badge"><span class="dot"></span><span id="mm-badge-text">3 этажа · 18 павильонов</span></span>
          <div class="mm-yaw" id="mm-yaw">
            <div class="mm-camera"><div class="mm-scene" id="mm-scene"></div></div>
          </div>
          <span class="mm-hint">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 12a8 8 0 0 1 13.7-5.7L20 8"/><path d="M20 4v4h-4"/><path d="M20 12a8 8 0 0 1-13.7 5.7L4 16"/><path d="M4 20v-4h4"/></svg>
            Потяните, чтобы повернуть здание
          </span>
        </div>
        <div class="mm-bottom">
          <div class="mm-legend" id="mm-legend" aria-label="Категории этажа"></div>
        </div>
      </div>
    </div>`;

  const scene = root.querySelector('#mm-scene');
  const stage = root.querySelector('#mm-stage');
  const yaw = root.querySelector('#mm-yaw');
  const camera = root.querySelector('.mm-camera');
  const info = root.querySelector('#mm-output');
  const nowTitle = root.querySelector('#mm-now-title');
  const roomCard = root.querySelector('#mm-room-card');
  const legend = root.querySelector('#mm-legend');
  const badge = root.querySelector('#mm-badge-text');
  const select = root.querySelector('#mm-select');
  const whole = root.querySelector('#whole');
  const floorButtons = [...root.querySelectorAll('button[data-floor]')];
  const pauseButton = root.querySelector('#pause');
  const form = root.querySelector('#find');
  const results = root.querySelector('#matches');
  const status = root.querySelector('#status');
  const FLOOR_H = 44;
  let floor = 0;
  let selected = -1;

  // Слои этажей
  for (let f = 1; f <= 3; f++) {
    const layer = document.createElement('div');
    layer.className = 'mm-layer';
    layer.dataset.floor = String(f);
    layer.style.setProperty('--z', `${(f - 1) * FLOOR_H}px`);
    const rooms = plans[f - 1];
    const units = rooms.map(([x, y, w, h], i) => {
      const s = shopInfo(f, i);
      const short = s.name.length > 15 ? s.name.slice(0, 14).trim() + '…' : s.name;
      return `<g class="unit" data-i="${i}" style="--u:${s.color}" role="button" tabindex="-1" aria-label="${s.name}, помещение ${f * 100 + i + 1}">
        <rect class="glow" x="${x - 4}" y="${y - 4}" width="${w + 8}" height="${h + 8}" rx="10" fill="none" stroke="${s.color}" stroke-width="4"/>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>
        <text class="num" x="${x + w / 2}" y="${y + h / 2 - 4}" text-anchor="middle">${f * 100 + i + 1}</text>
        <text class="shop-name" x="${x + w / 2}" y="${y + h / 2 + 13}" text-anchor="middle">${short}</text>
      </g>`;
    }).join('');
    layer.innerHTML = `<svg viewBox="0 0 648 300" aria-hidden="true">
      <defs>
        <radialGradient id="mm-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#9d7bff" stop-opacity=".65"/>
          <stop offset="100%" stop-color="#7aa7ff" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <path class="shell" d="${outline}"/>
      <path class="slab-inner" d="${outline}" transform="translate(324 150) scale(.965) translate(-324 -150)"/>
      <path class="hall-glow" d="M22 149H620"/>
      <path class="hall" d="M22 149H620"/>
      <text class="hall-label" x="36" y="137">Галерея</text>
      <text class="hall-label" x="536" y="122">Атриум</text>
      <ellipse class="atrium-glow" cx="320" cy="149" rx="96" ry="52"/>
      <path class="atrium" d="M533 134H611V164H533Z"/>
      <ellipse class="atrium-core" cx="320" cy="149" rx="33" ry="17"/>
      <path class="atrium-bridge" d="M290 149H350"/>
      ${units}
    </svg>`;
    scene.append(layer);
  }

  // Экстерьер: стеклянные стены в три уровня и крыша со световым фонарём
  const exterior = document.createElement('div');
  exterior.className = 'mm-exterior';
  exterior.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < perimeter.length - 1; i++) {
    const [x, y] = perimeter[i];
    const [u, v] = perimeter[i + 1];
    for (let t = 0; t < 3; t++) {
      const wall = document.createElement('div');
      wall.className = `mm-wall t${t}`;
      wall.style.left = `${(x / 648) * 100}%`;
      wall.style.top = `${(y / 300) * 100}%`;
      wall.style.width = `${(Math.hypot(u - x, v - y) / 648) * 100}%`;
      wall.style.setProperty('--a', `${Math.atan2(v - y, u - x)}rad`);
      if (i === 0 && t === 1) {
        const sign = document.createElement('span');
        sign.className = 'sign';
        sign.textContent = 'Синий пролёт';
        wall.append(sign);
      }
      if (i === 12 && t === 0) {
        const entrance = document.createElement('span');
        entrance.className = 'entrance';
        wall.append(entrance);
      }
      exterior.append(wall);
    }
  }
  exterior.insertAdjacentHTML('beforeend', `<div class="mm-roof">
    <svg viewBox="0 0 648 300">
      <path class="roof-slab" d="${outline}"/>
      <path class="roof-ribs" d="M40 70H256M400 70H510M432 214H600"/>
      <path class="roof-panel" d="M41 54H251V98H41Z M389 54H496V98H389Z M432 194H591V237H432Z"/>
      <ellipse class="skylight" cx="320" cy="149" rx="78" ry="54"/>
      <ellipse class="skylight-core" cx="320" cy="149" rx="52" ry="34"/>
      <path class="roof-ribs" d="M320 95V203M242 149H398M266 112L374 186M266 186L374 112"/>
      <circle class="beacon" cx="320" cy="149" r="5"/>
      <text class="roof-sign" x="320" y="70" text-anchor="middle">Синий пролёт</text>
      <text class="roof-sub" x="320" y="82" text-anchor="middle">торговый центр</text>
    </svg>
  </div>`);
  scene.append(exterior);

  const layers = [...scene.querySelectorAll('.mm-layer')];
  const catalog = shopNames.flatMap((items, level) => items.map((name, i) => {
    const f = level + 1;
    const s = shopInfo(f, i);
    return { name, i, f, room: f * 100 + i + 1, category: s.category, color: s.color, hours: s.hours };
  }));

  // Озвучка/детали
  function updateLegend(f) {
    legend.replaceChildren();
    const list = categories.filter((c) => (typeof MALL !== 'undefined' && MALL && MALL.shops)
      ? MALL.shops.some((s) => s.floor === String(f) && s.category === c.id)
      : false);
    const items = list.length ? list.map((c) => ({ name: c.name, color: c.color }))
      : catalog.filter((s) => s.f === f).map((s) => ({ name: s.category, color: s.color }));
    for (const item of items) {
      const span = document.createElement('span');
      const dot = document.createElement('i');
      dot.style.setProperty('--c', item.color);
      span.append(dot, item.name);
      legend.append(span);
    }
  }

  function frameRoom(rect) {
    const zoom = rect ? (matchMedia('(max-width:650px)').matches ? 1.5 : 1.75) : 1;
    const [x, y, w, h] = rect || [324, 150, 0, 0];
    scene.style.setProperty('--pan-x', `${(0.5 - (x + w / 2) / 648) * 100 * zoom}%`);
    scene.style.setProperty('--pan-y', `${(0.5 - (y + h / 2) / 300) * 100 * zoom}%`);
    scene.style.setProperty('--zoom', zoom);
    whole.hidden = !rect;
  }

  function selectRoom(i, push) {
    const layer = layers[floor - 1];
    selected = i;
    if (layer) {
      layer.querySelectorAll('.unit').forEach((u, j) => {
        u.classList.toggle('is-selected', j === i);
        u.setAttribute('aria-pressed', String(j === i));
      });
    }
    select.value = String(i);
    if (floor && i >= 0) {
      const s = shopInfo(floor, i);
      const room = floor * 100 + i + 1;
      info.innerHTML = `Помещение <strong>${room}</strong> · ${s.category}`;
      roomCard.innerHTML = `
        <p class="mm-room-name">${s.name}</p>
        <div class="mm-room-meta"><span>${floor} этаж</span><span>№ ${room}</span><span>${s.hours}</span></div>
        <a href="shops.html?id=${room}">Открыть в каталоге</a>`;
      roomCard.classList.add('is-open');
      frameRoom(plans[floor - 1][i]);
    } else {
      info.textContent = floor ? `${floor} этаж. Выберите павильон на плане или в списке.` : 'Общий вид здания';
      roomCard.classList.remove('is-open');
      roomCard.replaceChildren();
      frameRoom();
    }
  }

  function choose(f, opts = {}) {
    floor = f;
    root.dataset.floor = String(f);
    camera.style.setProperty('--focus', `${-(f ? f - 1 : 0) * FLOOR_H}px`);
    floorButtons.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.floor) === f)));
    layers.forEach((el, i) => {
      const n = i + 1;
      el.classList.toggle('is-active', n === f);
      el.classList.toggle('is-above', !!f && n > f);
      el.classList.toggle('is-top', n === 3);
      el.classList.toggle('is-hidden', f === 0);
      el.querySelectorAll('.unit').forEach((u) => u.classList.remove('is-selected'));
    });
    nowTitle.textContent = f ? `${f} этаж` : 'Общий вид здания';
    badge.textContent = f ? `${f} этаж · 6 павильонов` : '3 этажа · 18 павильонов';
    select.hidden = !f;
    select.replaceChildren(new Option('Выберите павильон', '-1'), ...(f ? shopNames[f - 1].map((n, i) => new Option(n, String(i))) : []));
    updateLegend(f || 3);
    selectRoom(-1);
    if (opts.focus) whole.focus({ preventScroll: true });
  }

  select.onchange = () => {
    const i = Number(select.value);
    if (floor && i >= 0) navigate(floor, floor * 100 + i + 1, form.elements.q.value.trim());
    else navigate(floor, null, form.elements.q.value.trim());
  };
  whole.onclick = () => {
    navigate(floor, null, form.elements.q.value.trim());
    select.focus({ preventScroll: true });
  };

  scene.addEventListener('click', (e) => {
    const room = e.target.closest('.unit');
    if (!room || !floor) return;
    const i = Number(room.dataset.i);
    if (selected === i) return;
    navigate(floor, floor * 100 + i + 1, form.elements.q.value.trim());
  });

  floorButtons.forEach((b) => {
    b.onclick = () => navigate(Number(b.dataset.floor), null, form.elements.q.value.trim());
  });
  pauseButton.onclick = (e) => {
    const off = root.classList.toggle('paused');
    if (!off) {
      root.classList.remove('is-dragged');
      yaw.style.transform = '';
      rx = 34; rz = -27;
    }
    e.currentTarget.setAttribute('aria-pressed', String(off));
    e.currentTarget.textContent = off ? 'Продолжить вращение' : 'Пауза вращения';
  };

  // Поиск по каталогу
  const normalize = (s) => String(s).toLocaleLowerCase('ru').replace(/ё/g, 'е').replace(/[^а-яa-z0-9]+/g, ' ').trim();
  const aliases = {
    'Кофейня': 'кофе напитки', 'Кинотеатр': 'кино фильмы', 'Пиццерия': 'пицца еда', 'Кафе': 'еда обед',
    'Книги': 'книжный чтение', 'Ателье': 'ремонт одежды', 'Электроника': 'техника гаджеты',
    'Десерты': 'сладости кафе', 'Фотоуслуги': 'фото фотография'
  };
  const index = catalog.map((s) => ({
    ...s,
    key: normalize(s.name),
    tokens: normalize([s.name, s.category, s.room, aliases[s.category] || ''].join(' ')).split(' ')
  }));
  function edits(a, b) {
    let row = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const next = [i];
      for (let j = 1; j <= b.length; j++) next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] !== b[j - 1]));
      row = next;
    }
    return row[b.length];
  }
  function suggest(query) {
    const q = normalize(query);
    results.replaceChildren();
    results.hidden = !q;
    status.textContent = '';
    if (!q) return;
    const ranked = index.map((s) => {
      const points = q.split(' ').map((w) => Math.max(0, ...s.tokens.map((t) => t === w ? 6 : t.startsWith(w) ? 4 : t.includes(w) ? 2 : w.length >= 4 && edits(w, t) === 1 ? 1 : 0)));
      return { s, score: points.every(Boolean) ? points.reduce((a, b) => a + b, 0) + (s.key === q ? 15 : 0) : 0 };
    }).filter((x) => x.score).sort((a, b) => b.score - a.score || a.s.room - b.s.room);
    status.textContent = ranked.length ? `Подходящих магазинов: ${ranked.length}` : 'Нет совпадений. Попробуйте название или категорию.';
    for (const { s } of ranked.slice(0, 8)) {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = `${s.name} — ${s.f} этаж`;
      b.onclick = () => {
        navigate(s.f, s.room, query.trim());
        root.querySelector('.mm-stage').scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
        whole.focus({ preventScroll: true });
      };
      li.append(b);
      results.append(li);
    }
  }

  function navigate(f, room, q) {
    const params = new URLSearchParams();
    if (f) params.set('floor', f);
    if (room) params.set('room', room);
    if (q) params.set('q', q);
    try { history.pushState(null, '', location.pathname + (params.size ? '?' + params : '')); } catch {}
    render(params);
  }
  function render(params) {
    const room = catalog.find((s) => String(s.room) === params.get('room'));
    const req = Number(params.get('floor'));
    const f = room ? room.f : ([1, 2, 3].includes(req) ? req : 0);
    const q = params.get('q') || '';
    if (floor !== f) choose(f);
    if (room) selectRoom(room.i); else if (f) selectRoom(-1);
    form.elements.q.value = q;
    suggest(q);
  }
  form.elements.q.addEventListener('input', (e) => suggest(e.target.value));
  form.onsubmit = (e) => {
    e.preventDefault();
    navigate(floor, null, form.elements.q.value.trim());
  };
  window.addEventListener('popstate', () => render(new URLSearchParams(location.search)));

  // Вращение здания перетаскиванием
  let rx = 34, rz = -27, dragging = null;
  function applyRotation() {
    root.classList.add('is-dragged');
    yaw.style.transform = `rotateX(${rx}deg) rotateZ(${rz}deg)`;
  }
  stage.addEventListener('pointerdown', (e) => {
    if (floor !== 0) return;
    if (e.target.closest('button, a, input, select')) return;
    dragging = { x: e.clientX, y: e.clientY, rx, rz };
    stage.dataset.dragging = 'true';
    try { stage.setPointerCapture(e.pointerId); } catch {}
  });
  stage.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    rz = dragging.rz + (e.clientX - dragging.x) * 0.28;
    rx = Math.max(12, Math.min(58, dragging.rx - (e.clientY - dragging.y) * 0.18));
    applyRotation();
  });
  const endDrag = () => {
    if (!dragging) return;
    dragging = null;
    delete stage.dataset.dragging;
    if (root.classList.contains('paused')) return;
  };
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);

  choose(0);
  render(new URLSearchParams(location.search));
})();
