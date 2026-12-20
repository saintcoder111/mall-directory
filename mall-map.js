(function () {
  const root = document.getElementById('mall-map');
  if (!root) return;

  const names = [
    ['Бумажный карман', 'Пенка и крошка', 'Мята и лён', 'Цветочная полка', 'Тихий объектив', 'Ровный шов'],
    ['Городской шов', 'Лёгкий шаг', 'Угол света', 'Северная нить', 'Полка звука', 'Берег часов'],
    ['Тесто и дым', 'Суп и ложка', 'Маленький космос', 'Белый экран', 'Круг игры', 'Яблочная пауза']
  ];
  const plans = [
    [[24, 24, 143, 100], [175, 24, 108, 100], [291, 50, 217, 74], [24, 174, 196, 93], [228, 174, 118, 93], [354, 174, 268, 93]],
    [[24, 24, 174, 100], [206, 24, 77, 100], [291, 50, 217, 74], [24, 174, 149, 93], [181, 174, 232, 93], [421, 174, 201, 93]],
    [[24, 24, 112, 100], [144, 24, 139, 100], [291, 50, 217, 74], [24, 174, 303, 93], [335, 174, 147, 93], [490, 174, 132, 93]]
  ];
  const categories = [
    ['Книги', '#e0a030'], ['Кофейня', '#d97b4a'], ['Товары для дома', '#4f9f7f'], ['Цветы', '#d96a94'],
    ['Фотоуслуги', '#5b82c9'], ['Ателье', '#8a72c7'], ['Одежда', '#3f8fb8'], ['Обувь', '#c79a2e'],
    ['Освещение', '#c9a520'], ['Электроника', '#3aa893'], ['Часы и аксессуары', '#9c72c9'],
    ['Пиццерия', '#d9694a'], ['Кафе', '#c9a04a'], ['Игрушки', '#c96aa8'], ['Кинотеатр', '#5a66c9'],
    ['Настольные игры', '#6fa852'], ['Десерты', '#d97a9a']
  ];
  const categoryColor = Object.fromEntries(categories);

  const scene = root.querySelector('.scene');
  const stage = root.querySelector('.stage');
  const info = root.querySelector('output');
  const buttons = [...root.querySelectorAll('button[data-floor]')];
  const outline = 'M8 12H281V4H382V29H524V87H640V285H394V294H269V285H8Z';
  const perimeter = [[8, 12], [281, 12], [281, 4], [382, 4], [382, 29], [524, 29], [524, 87], [640, 87], [640, 285], [394, 285], [394, 294], [269, 294], [269, 285], [8, 285], [8, 12]];
  const FLOOR_H = 38;
  let floor = 0;

  // --- планы трёх этажей ---
  for (let f = 1; f <= 3; f++) {
    const layer = document.createElement('div');
    layer.className = 'layer';
    layer.dataset.floor = String(f);
    layer.style.setProperty('--z', `${(f - 1) * FLOOR_H}px`);
    const rooms = plans[f - 1];
    const units = rooms.map(([x, y, w, h], i) => {
      const cat = categories[(f - 1) * 6 + i] ? categories[(f - 1) * 6 + i][0] : '';
      const color = categoryColor[cat] || 'var(--unit)';
      const label = names[f - 1][i];
      // подпись подгоняется по ширине помещения, чтобы всегда влезала целиком
      const base = 9.5;
      const fit = Math.min(base, Math.max(6, (w - 14) / Math.max(label.length * 0.56, 1)));
      const cx = x + w / 2;
      const cy = y + h / 2;
      return `<g class="unit" data-i="${i}" style="--u:${color}">
        <rect class="glow" x="${x - 5}" y="${y - 5}" width="${w + 10}" height="${h + 10}" rx="10"/>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7"/>
        <text class="num" x="${cx}" y="${cy - 8}" text-anchor="middle">${f * 100 + i + 1}</text>
        <text class="shop-name" x="${cx}" y="${cy + 9}" text-anchor="middle" style="font-size:${fit.toFixed(2)}px">${label}</text>
      </g>`;
    }).join('');
    layer.innerHTML = `<svg viewBox="0 0 648 300" aria-hidden="true">
      <path class="shell" d="${outline}"/>
      <path class="hall" d="M22 149H620"/>
      <text class="hall-label" x="22" y="126" text-anchor="start">Галерея</text>
      <text class="hall-label" x="572" y="124" text-anchor="middle">Атриум</text>
      <path class="atrium" d="M533 134H611V164H533Z"/>
      <ellipse class="atrium-core" cx="320" cy="149" rx="33" ry="17"/>
      <path class="atrium-bridge" d="M290 149H350"/>
      ${units}
    </svg>`;
    scene.append(layer);
  }

  // --- здание снаружи: цоколь, стеклянные стены, вывеска, вход, крыша ---
  const exterior = document.createElement('div');
  exterior.className = 'exterior';
  exterior.setAttribute('aria-hidden', 'true');
  scene.append(exterior);

  for (let i = 0; i < perimeter.length - 1; i++) {
    const [x, y] = perimeter[i];
    const [u, v] = perimeter[i + 1];
    const len = Math.hypot(u - x, v - y);
    const angle = Math.atan2(v - y, u - x);
    const vertical = Math.abs(v - y) > Math.abs(u - x);
    for (let t = 0; t < 3; t++) {
      const wall = document.createElement('div');
      wall.className = `face-wall t${t}` + (vertical ? ' is-side' : '');
      wall.style.left = `${(x / 648) * 100}%`;
      wall.style.top = `${(y / 300) * 100}%`;
      wall.style.width = `${(len / 648) * 100}%`;
      wall.style.transform = `rotateZ(${angle}rad) rotateX(-90deg)`;
      if (t === 0 && i === 12) {
        const door = document.createElement('div');
        door.className = 'door';
        door.innerHTML = '<i></i><i></i><i></i>';
        wall.append(door);
      }
      if (t === 1 && i === 0) {
        const sign = document.createElement('span');
        sign.className = 'sign';
        sign.textContent = 'Синий пролёт';
        wall.append(sign);
      }
      exterior.append(wall);
    }
  }
  exterior.insertAdjacentHTML('beforeend', `<svg class="roofline" viewBox="0 0 648 300" preserveAspectRatio="none">
    <path class="roof-slab" d="${outline}"/>
    <path class="roof-panels" d="M41 34H251V78H41Z M400 34H505V78H400Z M432 194H591V237H432Z M60 200H240V258H60Z"/>
    <path class="roof-ribs" d="M30 100H254M254 24V100M400 24V100M512 100H618M30 200H254M254 182V276M420 276H600M600 182V276"/>
    <ellipse class="skylight" cx="320" cy="149" rx="76" ry="52"/>
    <ellipse class="skylight-ring" cx="320" cy="149" rx="50" ry="33"/>
    <path class="roof-ribs" d="M320 97V201M244 149H396M266 112L374 186M266 186L374 112"/>
    <path class="parapet" d="M8 12H281V4H382V29H524V87H640V285H394V294H269V285H8Z"/>
    <path class="roof-edge" d="M8 12H281V4H382V29H524V87H640V87V285H394V294H269V294V285H8Z"/>
    <path class="entrance-roof" d="M232 296H306V309H232Z"/>
    <circle cx="320" cy="149" r="4" fill="var(--accent)"/>
    <text class="roof-sign" x="384" y="271" text-anchor="middle">Синий пролёт</text>
  </svg>`);

  // --- управление ---
  const select = root.querySelector('select');
  const whole = root.querySelector('#whole');
  const pause = root.querySelector('#pause');
  const layers = [...scene.querySelectorAll('.layer')];

  function frameRoom(rect) {
    const zoom = rect ? (matchMedia('(max-width:650px)').matches ? 1.55 : 1.75) : 1;
    const [x, y, w, h] = rect || [324, 150, 0, 0];
    scene.style.setProperty('--pan-x', `${(0.5 - (x + w / 2) / 648) * 100 * zoom}%`);
    scene.style.setProperty('--pan-y', `${(0.5 - (y + h / 2) / 300) * 100 * zoom}%`);
    scene.style.setProperty('--zoom', zoom);
    whole.hidden = !rect;
  }

  function selectRoom(i) {
    const layer = layers[floor - 1];
    if (!layer) return;
    layer.querySelectorAll('.unit').forEach((u, j) => u.classList.toggle('selected', j === i));
    select.value = String(i);
    info.textContent = i < 0
      ? (floor ? `${floor} этаж. Выберите павильон.` : 'Общий вид здания')
      : `${names[floor - 1][i]}, помещение ${floor * 100 + i + 1}`;
    frameRoom(i < 0 ? null : plans[floor - 1][i]);
  }

  function choose(f) {
    frameRoom();
    floor = f;
    root.dataset.floor = String(f);
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.floor) === f)));
    layers.forEach((el, i) => {
      const n = i + 1;
      el.classList.toggle('active', n === f);
      el.classList.toggle('above', !!f && n > f);
      el.classList.toggle('below', !!f && n < f);
      el.classList.toggle('is-top', n === 3);
      el.querySelectorAll('.unit').forEach((u) => u.classList.remove('selected'));
    });
    exterior.classList.toggle('is-faded', !!f);
    select.hidden = !f;
    select.replaceChildren(new Option('Выберите павильон', '-1'), ...(f ? names[f - 1].map((n, i) => new Option(n, String(i))) : []));
    info.textContent = f ? `${f} этаж. Выберите павильон.` : 'Общий вид здания';
  }

  if (pause) {
    pause.onclick = (e) => {
      const off = root.classList.toggle('paused');
      e.currentTarget.setAttribute('aria-pressed', String(off));
      e.currentTarget.textContent = off ? 'Продолжить вращение' : 'Пауза вращения';
    };
  }

  // --- поиск по каталогу ---
  const catalog = names.flatMap((items, level) => items.map((name, i) => ({
    name, i, f: level + 1, room: (level + 1) * 100 + i + 1, category: categories[level][i]
  })));
  const form = root.querySelector('#find');
  const results = root.querySelector('#matches');
  const status = root.querySelector('#status');

  function navigate(f, room, q) {
    const params = new URLSearchParams();
    if (f) params.set('floor', f);
    if (room) params.set('room', room);
    if (q) params.set('q', q);
    try { history.pushState(null, '', location.pathname + (params.size ? '?' + params : '')); } catch {}
    render(params);
  }
  const normalize = (s) => s.toLocaleLowerCase('ru').replace(/ё/g, 'е').replace(/[^а-яa-z0-9]+/g, ' ').trim();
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
    status.textContent = ranked.length ? 'Подходящих магазинов: ' + ranked.length : 'Нет совпадений. Попробуйте название или категорию.';
    for (const { s } of ranked.slice(0, 8)) {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = s.name + ' — ' + s.f + ' этаж';
      b.onclick = () => {
        navigate(s.f, s.room, query.trim());
        whole.focus({ preventScroll: true });
        stage.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
      };
      li.append(b);
      results.append(li);
    }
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
  whole.onclick = () => {
    navigate(floor, null, form.elements.q.value.trim());
    select.focus({ preventScroll: true });
  };
  buttons.forEach((b) => { b.onclick = () => navigate(Number(b.dataset.floor), null, form.elements.q.value.trim()); });
  select.onchange = () => {
    const i = Number(select.value);
    if (floor && i >= 0) navigate(floor, floor * 100 + i + 1, form.elements.q.value.trim());
    else navigate(floor, null, form.elements.q.value.trim());
  };
  scene.addEventListener('click', (e) => {
    const room = e.target.closest('.unit');
    if (!room || !floor) return;
    navigate(floor, floor * 100 + Number(room.dataset.i) + 1, form.elements.q.value.trim());
  });
  window.addEventListener('popstate', () => render(new URLSearchParams(location.search)));

  choose(0);
  render(new URLSearchParams(location.search));
})();
