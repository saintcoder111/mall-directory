(() => {
  'use strict';

  const main = document.querySelector('main');
  if (!main) return;
  const page = main.dataset.page;
  const params = new URLSearchParams(location.search);

  // ---------- утилиты ----------
  const make = (tag, className, text) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text != null) el.textContent = text;
    return el;
  };
  const link = (href, text, className) => {
    const a = make('a', className, text);
    a.href = href;
    return a;
  };
  const catById = Object.fromEntries(MALL.categories.map((c) => [c.id, c]));
  const shopById = Object.fromEntries(MALL.shops.map((s) => [s.id, s]));
  const floorById = Object.fromEntries(MALL.floors.map((f) => [f.id, f]));
  const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const norm = (s) => String(s ?? '').trim().toLocaleLowerCase('ru').replace(/ё/g, 'е').replace(/\s+/g, ' ');
  const catDot = (id) => {
    const c = catById[id];
    return `<span class="cat-dot" style="--c:${c ? c.color : '#7aa7ff'}"></span>`;
  };

  // ---------- шапка страниц ----------
  const pageHead = (title, leadHtml = '', crumbs = []) => `
    <header class="page-head reveal">
      ${crumbs.length ? `<nav class="crumbs" aria-label="Навигационная цепочка">${crumbs.map(([href, label], i) => i === crumbs.length - 1 ? `<span aria-current="page">${label}</span>` : `<a href="${href}">${label}</a><span aria-hidden="true">/</span>`).join('')}</nav>` : ''}
      <h1>${title}</h1>
      ${leadHtml ? `<p class="lead">${leadHtml}</p>` : ''}
    </header>`;

  // ============================================================
  // ГЛАВНАЯ
  // ============================================================
  if (page === 'index') {
    const featured = MALL.shops.slice(0, 6);
    const events = MALL.events.filter((e) => e.period.includes('weekend')).slice(0, 2);
    const offer = MALL.offers[0];
    const offerShop = offer ? shopById[offer.shopId] : null;

    const hero = make('section', 'hero');
    hero.innerHTML = `
      <div class="wrap hero-grid">
        <div class="reveal in">
          <p class="pill"><span class="dot"></span>${MALL.center.hours}</p>
          <h1 style="margin-top:1rem">Место, где город <span class="grad">делает паузу</span></h1>
          <p class="lead">Три этажа магазинов, кафе и кинотеатра под одной стеклянной крышей. Найдите нужное или просто загляните на огонёк.</p>
          <form class="hero-search" action="shops.html" role="search">
            <input type="search" name="q" placeholder="Магазин, категория или товар — например, «кофе»" aria-label="Название магазина или категория">
            <button type="submit">Найти</button>
          </form>
          <div class="hero-meta">
            <span>${MALL.center.address}</span><span class="sep" aria-hidden="true"></span><span>Парковка с 09:00 до 23:00</span>
          </div>
          <div class="hero-stats">
            <div><b>3</b><span>этажа</span></div>
            <div><b>18</b><span>павильонов</span></div>
            <div><b>10–22</b><span>часы работы</span></div>
          </div>
        </div>
        <aside class="board card reveal in" aria-label="Справочник посетителя">
          <p class="board-title">Справочник посетителя</p>
          <a href="#map"><span>Карта трёх этажей<small>Интерактивный 3D-макет</small></span></a>
          <a href="shops.html"><span>Магазины и этажи<small>18 павильонов в каталоге</small></span></a>
          <a href="events.html"><span>Афиша центра<small>Мастер-классы, чтения и показы</small></span></a>
          <a href="visit.html"><span>Входы и парковка<small>Как добраться и где оставить машину</small></span></a>
          <p class="board-note"><span class="dot"></span>Сегодня работаем с 10:00 до 22:00</p>
        </aside>
      </div>`;
    main.replaceChildren(hero);

    // Как добраться
    const route = make('section', 'section');
    route.innerHTML = `
      <div class="wrap">
        <div class="card route-card reveal">
          <div>
            <p class="eyebrow">Как добраться</p>
            <h2>Площадь Фонарей, вход с галереи</h2>
            <p class="muted">Мы в районе Верхние Террасы, на улице Маячных Галерей. Главный вход — со стороны площади, парковка — с Галерейного проезда.</p>
            <a class="button ghost small" href="visit.html">Подробный маршрут</a>
          </div>
          <nav class="route-ways" aria-label="Способ поездки">
            <a href="visit.html#walking">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="13" cy="4" r="2"/><path d="m9 21 2-5-2-3 1-4 4 2 3 4"/><path d="m11 13-3 3-3 1"/></svg>
              <span>Пешком<small>3 минуты от остановки</small></span>
            </a>
            <a href="visit.html#transit">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="14" rx="3"/><path d="M4 11h16M8 21l1-4M16 21l-1-4"/><circle cx="8.5" cy="14" r="1"/><circle cx="15.5" cy="14" r="1"/></svg>
              <span>Общественным транспортом<small>Остановка «Площадь Фонарей»</small></span>
            </a>
            <a href="visit.html#driving">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 17h14M6 17v3M18 17v3"/><path d="M4 17v-4l2-5h12l2 5v4"/><circle cx="8" cy="13.5" r="1"/><circle cx="16" cy="13.5" r="1"/></svg>
              <span>На автомобиле<small>Первый час парковки бесплатно</small></span>
            </a>
          </nav>
        </div>
      </div>`;
    main.append(route);

    // Карта
    const mapSection = make('section', 'section');
    mapSection.id = 'map';
    mapSection.innerHTML = `
      <div class="wrap">
        <div class="section-head reveal">
          <div>
            <p class="eyebrow">Карта центра</p>
            <h2>Здание и планы трёх этажей</h2>
          </div>
          <p>Покрутите здание, выберите этаж и нажмите на павильон — покажем, что там находится.</p>
        </div>
        <div class="map-panel reveal">
          <div id="mall-map" data-floor="0"></div>
        </div>
      </div>`;
    main.append(mapSection);

    // Магазины
    const directory = make('section', 'section');
    directory.innerHTML = `
      <div class="wrap">
        <div class="section-head reveal">
          <div>
            <p class="eyebrow">Каталог</p>
            <h2>Магазины и этажи</h2>
          </div>
          <a class="button ghost small" href="shops.html">Весь каталог</a>
        </div>
        <div class="grid-3">
          ${featured.map((s) => {
            const c = catById[s.category];
            return `<a class="card card--link reveal" href="shops.html?id=${s.id}">
              <div class="shop-top"><span class="room-badge">${s.room}</span><span class="cat-name">${catDot(s.category)}${c.name}</span></div>
              <h3>${escapeHtml(s.name)}</h3>
              <p>${escapeHtml(s.text)}</p>
              <div class="shop-foot"><span>${floorById[s.floor].name}</span><span>·</span><span>${s.hours}</span></div>
              <span class="arrow-link">Подробнее</span>
            </a>`;
          }).join('')}
        </div>
      </div>`;
    main.append(directory);

    // События + акции
    const dates = make('section', 'section');
    dates.innerHTML = `
      <div class="wrap grid-2" style="align-items:start">
        <div class="reveal">
          <div class="section-head">
            <div>
              <p class="eyebrow">Афиша</p>
              <h2>Ближайшие события</h2>
            </div>
            <a class="button ghost small" href="events.html">Все события</a>
          </div>
          <div class="event-list">
            ${events.map((e) => `<article class="event-row">
              <div class="event-when">${e.time}<small>${e.day}</small></div>
              <div><h3>${escapeHtml(e.title)}</h3><p>${escapeHtml(e.place)}</p></div>
              <span class="pill tag">${e.tag}</span>
            </article>`).join('')}
          </div>
        </div>
        <div class="reveal">
          <div class="section-head">
            <div>
              <p class="eyebrow">Выгодно</p>
              <h2>Акции</h2>
            </div>
            <a class="button ghost small" href="offers.html">Все акции</a>
          </div>
          ${offer ? `<article class="card offer-card">
            <span class="offer-until">● ${offer.until}</span>
            <h3>${escapeHtml(offer.title)}</h3>
            <p>${escapeHtml(offer.text)}</p>
            ${offerShop ? `<a class="shop-link" href="shops.html?id=${offerShop.id}">${escapeHtml(offerShop.name)} · ${floorById[offerShop.floor].name}</a>` : ''}
            <div class="fineprint">${escapeHtml(offer.terms)}</div>
          </article>` : ''}
        </div>
      </div>`;
    main.append(dates);

    // Услуги + аренда
    const services = make('section', 'section');
    const icons = {
      'Стойка информации': '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
      'Комната матери и ребёнка': '<path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10Z"/>',
      'Банкомат': '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h8M8 15h4"/>',
      'Парковка': '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M10 17V8h3a2.5 2.5 0 0 1 0 5h-3"/>'
    };
    services.innerHTML = `
      <div class="wrap">
        <div class="section-head reveal">
          <div>
            <p class="eyebrow">Сервис</p>
            <h2>Услуги в центре</h2>
          </div>
        </div>
        <div class="services-list reveal">
          ${MALL.services.map((s) => `<div class="service-item">
            <span class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[s.name] || icons['Стойка информации']}</svg></span>
            <span><b>${escapeHtml(s.name)}</b><span>${escapeHtml(s.floor)} · ${escapeHtml(s.note)}</span></span>
          </div>`).join('')}
        </div>
        <div class="cta-banner reveal" style="margin-top:1.4rem">
          <div>
            <h2>Свободные помещения</h2>
            <p>Островки, магазины и площадки для кафе — расскажем об условиях и подберём формат.</p>
          </div>
          <a class="button" href="lease.html">Арендовать помещение</a>
        </div>
      </div>`;
    main.append(services);
    return;
  }

  // ============================================================
  // КАТАЛОГ
  // ============================================================
  if (page === 'shops') {
    const id = params.get('id');
    if (id) {
      const shop = shopById[id];
      if (!shop) {
        main.innerHTML = `${pageHead('Магазин не найден', 'Возможно, ссылка устарела. Загляните в общий каталог.')}
          <p><a class="button" href="shops.html">Вернуться в каталог</a></p>`;
        document.title = 'Магазин не найден | ' + MALL.center.name;
        return;
      }
      const cat = catById[shop.category];
      const sameFloor = MALL.shops.filter((s) => s.floor === shop.floor && s.id !== shop.id).slice(0, 3);
      document.title = shop.name + ' | ' + MALL.center.name;
      main.innerHTML = `
        <div class="wrap">
          ${pageHead(escapeHtml(shop.name), escapeHtml(shop.text), [['shops.html', 'Магазины'], [null, shop.name]])}
          <div class="shop-detail">
            <div class="card reveal">
              <span class="pill" style="margin-bottom:1rem"><span class="cat-dot" style="--c:${cat.color}"></span>${escapeHtml(cat.name)}</span>
              <p style="color:#c9d4ea;font-size:1.06rem">${escapeHtml(shop.text)}</p>
              <p class="muted">Помещение ${shop.room} находится на ${floorById[shop.floor].name} этаже, ${floorById[shop.floor].tagline.toLowerCase()}</p>
            </div>
            <aside class="card reveal">
              <h2 style="font-size:1.15rem">Как найти</h2>
              <dl class="facts">
                <div class="fact"><dt>Этаж</dt><dd>${floorById[shop.floor].name}</dd></div>
                <div class="fact"><dt>Помещение</dt><dd>№ ${shop.room}</dd></div>
                <div class="fact"><dt>Категория</dt><dd>${escapeHtml(cat.name)}</dd></div>
                <div class="fact"><dt>Часы работы</dt><dd>${shop.hours}</dd></div>
              </dl>
              <div style="display:flex;gap:.5rem;flex-wrap:wrap;margin-top:1.2rem">
                <a class="button" href="index.html?floor=${shop.floor}&room=${shop.room}#map">Показать на карте</a>
                <a class="button ghost" href="shops.html">В каталог</a>
              </div>
            </aside>
          </div>
          ${sameFloor.length ? `<section class="section">
            <div class="section-head reveal"><div><p class="eyebrow">Рядом</p><h2>На ${floorById[shop.floor].name} этаже</h2></div></div>
            <div class="grid-3">
              ${sameFloor.map((s) => {
                const c = catById[s.category];
                return `<a class="card card--link reveal lift" href="shops.html?id=${s.id}">
                  <div class="shop-top"><span class="room-badge">${s.room}</span><span class="cat-name">${catDot(s.category)}${escapeHtml(c.name)}</span></div>
                  <h3>${escapeHtml(s.name)}</h3>
                  <p>${escapeHtml(s.text)}</p>
                  <span class="arrow-link">Подробнее</span>
                </a>`;
              }).join('')}
            </div>
          </section>` : ''}
        </div>`;
      return;
    }

    main.innerHTML = `<div class="wrap">${pageHead('Магазины и этажи', 'Найдите магазин по названию, категории или этажу. Всего 18 павильонов на трёх этажах.')}</div>`;
    const layout = make('div', 'wrap catalog-layout');
    const filters = make('aside', 'card filters reveal');
    filters.innerHTML = `
      <h2>Фильтры</h2>
      <div class="filter-field">
        <label for="q">Название или категория</label>
        <input id="q" name="q" type="search" placeholder="Например, «книги»" value="${escapeHtml(params.get('q') || '')}">
      </div>
      <div class="filter-field">
        <label for="floor">Этаж</label>
        <select id="floor" name="floor"><option value="">Все этажи</option>${MALL.floors.map((f) => `<option value="${f.id}">${f.name}</option>`).join('')}</select>
      </div>
      <div class="filter-actions">
        <button type="button" class="small" id="apply">Показать</button>
        <button type="button" class="small ghost" id="reset">Сбросить</button>
      </div>
      <div>
        <label style="display:block;margin-bottom:.45rem">Категории</label>
        <div class="chips" id="chips"></div>
      </div>`;
    const content = make('div', 'catalog-content');
    content.innerHTML = `<div class="results-meta"><span id="count"></span><span id="active-filter" class="muted"></span></div><div class="shop-grid" id="shop-grid"></div>`;
    layout.append(filters, content);
    main.append(layout);

    const state = { q: params.get('q') || '', floor: params.get('floor') || '', category: params.get('category') || '' };
    const grid = main.querySelector('#shop-grid');
    const count = main.querySelector('#count');
    const activeFilter = main.querySelector('#active-filter');
    const chips = main.querySelector('#chips');
    const qInput = main.querySelector('#q');
    const floorSelect = main.querySelector('#floor');
    floorSelect.value = state.floor;
    if (floorSelect.selectedIndex < 0) floorSelect.selectedIndex = 0;

    const renderChips = () => {
      chips.replaceChildren();
      const all = make('button', 'chip', 'Все');
      all.type = 'button';
      all.setAttribute('aria-pressed', String(!state.category));
      all.onclick = () => { state.category = ''; sync(); };
      chips.append(all);
      for (const c of MALL.categories) {
        const b = make('button', 'chip');
        b.type = 'button';
        b.setAttribute('aria-pressed', String(state.category === c.id));
        const dot = make('span', 'cat-dot');
        dot.style.setProperty('--c', c.color);
        b.append(dot, c.name);
        b.onclick = () => { state.category = state.category === c.id ? '' : c.id; sync(); };
        chips.append(b);
      }
    };

    const render = () => {
      const needle = norm(state.q);
      const list = MALL.shops
        .filter((s) => (!state.floor || s.floor === state.floor)
          && (!state.category || s.category === state.category)
          && needle.split(' ').every((w) => !w || norm([s.name, catById[s.category].name, s.text, s.room, ...(s.tags || [])].join(' ')).includes(w)))
        .sort((a, b) => Number(norm(b.name) === needle) - Number(norm(a.name) === needle) || a.name.localeCompare(b.name, 'ru'));
      count.textContent = list.length ? `Найдено: ${list.length} из ${MALL.shops.length}` : 'Ничего не найдено';
      activeFilter.textContent = [state.floor ? floorById[state.floor].name : '', state.category ? catById[state.category].name : ''].filter(Boolean).join(' · ');
      grid.replaceChildren();
      if (!list.length) {
        const empty = make('div', 'empty-state');
        empty.style.gridColumn = '1 / -1';
        empty.innerHTML = '<h2>Ничего не подошло</h2><p>Попробуйте другое название или сбросьте фильтры.</p>';
        const btn = make('button', 'ghost small', 'Сбросить фильтры');
        btn.type = 'button';
        btn.onclick = resetAll;
        empty.append(btn);
        grid.append(empty);
        return;
      }
      for (const s of list) {
        const c = catById[s.category];
        const a = link('shops.html?id=' + s.id, '', 'shop-card reveal in');
        a.innerHTML = `
          <div class="shop-top"><span class="room-badge">${s.room}</span><span class="cat-name">${catDot(s.category)}${escapeHtml(c.name)}</span></div>
          <h3>${escapeHtml(s.name)}</h3>
          <p>${escapeHtml(s.text)}</p>
          <div class="shop-foot"><span>${floorById[s.floor].name}</span><span>·</span><span>${s.hours}</span></div>`;
        grid.append(a);
      }
    };

    const updateUrl = () => {
      const q = new URLSearchParams();
      if (state.q) q.set('q', state.q);
      if (state.floor) q.set('floor', state.floor);
      if (state.category) q.set('category', state.category);
      try { history.replaceState(null, '', 'shops.html' + (q.size ? '?' + q : '')); } catch {}
    };
    const sync = () => { updateUrl(); renderChips(); render(); };
    const resetAll = () => {
      state.q = ''; state.floor = ''; state.category = '';
      qInput.value = ''; floorSelect.value = '';
      sync();
    };
    qInput.addEventListener('input', () => { state.q = qInput.value; sync(); });
    qInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); state.q = qInput.value; sync(); } });
    floorSelect.addEventListener('change', () => { state.floor = floorSelect.value; sync(); });
    main.querySelector('#apply').addEventListener('click', () => { state.q = qInput.value; state.floor = floorSelect.value; sync(); });
    main.querySelector('#reset').addEventListener('click', resetAll);
    sync();
    return;
  }

  // ============================================================
  // СОБЫТИЯ
  // ============================================================
  if (page === 'events') {
    const period = params.get('period') || 'all';
    const options = [['all', 'Все предстоящие'], ['today', 'Сегодня'], ['weekend', 'На выходных']];
    const list = period === 'all' ? MALL.events : MALL.events.filter((e) => e.period.includes(period));
    main.innerHTML = `<div class="wrap">
      ${pageHead('События', 'Мастер-классы, чтения, кинопоказы и вечера настольных игр. Вход на большинство событий свободный.')}
      <nav class="choices" aria-label="Период">
        ${options.map(([key, label]) => `<a href="events.html${key === 'all' ? '' : '?period=' + key}"${key === period ? ' aria-current="page"' : ''}>${label}</a>`).join('')}
      </nav>
      ${list.length ? `<div class="event-list">
        ${list.map((e) => `<article class="event-row reveal">
          <div class="event-when">${e.time}<small>${e.day}</small></div>
          <div><h3>${escapeHtml(e.title)}</h3><p>${escapeHtml(e.place)}</p><p class="muted" style="font-size:.88rem">${escapeHtml(e.text)}</p></div>
          <span class="pill tag">${e.tag}</span>
        </article>`).join('')}
      </div>` : `<div class="empty-state"><h2>На этот период событий пока нет</h2><p>Загляните в раздел «Все предстоящие» — там весь календарь центра.</p><a class="button ghost small" href="events.html">Все события</a></div>`}
    </div>`;
    return;
  }

  // ============================================================
  // АКЦИИ
  // ============================================================
  if (page === 'offers') {
    main.innerHTML = `<div class="wrap">
      ${pageHead('Акции', 'Выгодные предложения магазинов и кафе центра. Условия действуют, пока есть товар или пока не закончился срок.')}
      <div class="grid-2">
        ${MALL.offers.map((o) => {
          const shop = shopById[o.shopId];
          return `<article class="card offer-card reveal lift">
            <span class="offer-until">● ${escapeHtml(o.until)}</span>
            <h3>${escapeHtml(o.title)}</h3>
            <p>${escapeHtml(o.text)}</p>
            ${shop ? `<a class="shop-link" href="shops.html?id=${shop.id}">${escapeHtml(shop.name)} · ${floorById[shop.floor].name}, № ${shop.room}</a>` : ''}
            <div class="fineprint">${escapeHtml(o.terms)}</div>
          </article>`;
        }).join('')}
      </div>
    </div>`;
    return;
  }

  // ============================================================
  // КАК ДОБРАТЬСЯ
  // ============================================================
  if (page === 'visit') {
    const icons = {
      walking: '<circle cx="13" cy="4" r="2"/><path d="m9 21 2-5-2-3 1-4 4 2 3 4"/><path d="m11 13-3 3-3 1"/>',
      transit: '<rect x="4" y="3" width="16" height="14" rx="3"/><path d="M4 11h16M8 21l1-4M16 21l-1-4"/><circle cx="8.5" cy="14" r="1"/><circle cx="15.5" cy="14" r="1"/>',
      driving: '<path d="M5 17h14M6 17v3M18 17v3"/><path d="M4 17v-4l2-5h12l2 5v4"/><circle cx="8" cy="13.5" r="1"/><circle cx="16" cy="13.5" r="1"/>'
    };
    main.innerHTML = `<div class="wrap">
      ${pageHead('Как добраться и контакты', 'Главный вход — со стороны площади Фонарей. На машине удобнее заезжать с Галерейного проезда.')}
      <div class="info-grid">
        ${Object.entries(MALL.travel).map(([key, item]) => `<section class="card info-card reveal lift" id="${key}">
          <span class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[key]}</svg></span>
          <h2>${escapeHtml(item.title)}</h2>
          <p>${escapeHtml(item.text)}</p>
        </section>`).join('')}
      </div>
      <section class="section">
        <div class="grid-2">
          <div class="card reveal" id="parking">
            <p class="eyebrow">Парковка</p>
            <h2 style="font-size:1.4rem">Первый час — бесплатно</h2>
            <p class="muted">Парковка работает с 09:00 до 23:00, въезд с Галерейного проезда. Далее 150 ₽ за час, оплата в паркомате на выезде.</p>
          </div>
          <div class="card facts-card reveal">
            <p class="eyebrow">Контакты</p>
            <div class="contact-row"><span>Адрес</span><b>${escapeHtml(MALL.center.address)}</b></div>
            <div class="contact-row"><span>Часы работы</span><b>${escapeHtml(MALL.center.hours)}</b></div>
            <div class="contact-row"><span>Стойка информации</span><b>1 этаж, у главного входа</b></div>
            <div class="contact-row"><span>Почта</span><b><a href="mailto:${MALL.center.email}">${MALL.center.email}</a></b></div>
          </div>
        </div>
      </section>
    </div>`;
    return;
  }

  // ============================================================
  // АРЕНДА
  // ============================================================
  if (page === 'lease') {
    main.innerHTML = `<div class="wrap">
      ${pageHead('Аренда помещений', 'Островки в галерее, магазины вдоль атриума и площадки для кафе. Расскажите о формате — подберём помещение и пришлём условия.')}
      <div class="lease-layout">
        <section class="card reveal">
          <p class="eyebrow">Форматы</p>
          ${MALL.leasing.formats.map((f) => `<article class="format-card">
            <span class="area">${escapeHtml(f.area)}</span>
            <h3>${escapeHtml(f.title)}</h3>
            <p>${escapeHtml(f.text)}</p>
          </article>`).join('')}
        </section>
        <div style="display:grid;gap:1rem">
          <section class="card reveal">
            <p class="eyebrow">Как это работает</p>
            <ol class="steps">
              ${MALL.leasing.steps.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
            </ol>
          </section>
          <section class="card reveal">
            <p class="eyebrow">Заявка</p>
            <h2 style="font-size:1.3rem">Напишите в отдел аренды</h2>
            <form class="lease-form" id="lease-form" novalidate>
              <div class="field"><label for="lf-name">Имя</label><input id="lf-name" name="name" required placeholder="Как к вам обращаться"></div>
              <div class="field"><label for="lf-email">Почта</label><input id="lf-email" name="email" type="email" required placeholder="name@example.ru"></div>
              <div class="field"><label for="lf-text">Что хотите открыть</label><textarea id="lf-text" name="text" rows="3" placeholder="Формат, профиль и желаемая площадь"></textarea></div>
              <button type="submit">Отправить заявку</button>
              <p class="form-status" id="lease-status" role="status"></p>
              <p class="note">Или напишите напрямую: <a href="mailto:${MALL.center.leasingEmail}">${MALL.center.leasingEmail}</a></p>
            </form>
          </section>
        </div>
      </div>
    </div>`;
    const form = main.querySelector('#lease-form');
    const status = main.querySelector('#lease-status');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = form.elements.name.value.trim();
        const email = form.elements.email.value.trim();
        if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
          status.style.color = '#ffb454';
          status.textContent = 'Проверьте имя и почту — без них не сможем ответить.';
          return;
        }
        status.style.color = '';
        status.textContent = `Спасибо, ${name}! Заявка принята — ответим на ${email} в течение рабочего дня.`;
        form.reset();
      });
    }
    return;
  }
})();
