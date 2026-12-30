/* 홈 화면. 공통 도구는 js/ui-kit.js(window.KUI)를 쓴다.
 * 0) 숙성면·맡는 일 구역 영상  1) 저절로 이어서 흐르는 메뉴·매장 사진 줄(빠르기는 관리자에서 정한다)  2) 메뉴 창과 창업 모델 창  3) 매장 찾기 판  4) 본사·매장이 맡는 일 아코디언  5) 유튜브 줄과 재생 창 */
(function () {
  'use strict';
  const K = window.KUI, D = document; if (!K) return;
  const $ = (s, r) => (r || D).querySelector(s), $$ = (s, r) => [...(r || D).querySelectorAll(s)];
  const { esc, icon, one, base } = K, small = matchMedia('(max-width: 760px)');

  if (!D.getElementById('menu-preview')) return; // 영문·일문 홈은 여기까지
  let rows = {}; // 관리자에서 고친 값
  const take = (r) => { rows = r || {}; photos(); };
  D.addEventListener('home-cms-loaded', (e) => take(e.detail && e.detail.rows));
  const saved = (key) => (rows[key] && rows[key].value != null ? String(rows[key].value).trim() : '');
  const text = (html) => one('<i>' + html.replace(/<br\s*\/?>/gi, '\n') + '</i>').textContent;

  /* ── 0) 숙성면·맡는 일 구역 영상: 화면 가까이 왔을 때 받아서 틀고, 벗어나거나 다른 탭으로 가면 멈춘다. 기기에서 '동작 줄이기'나 데이터 절약을 켰으면 재생 버튼을 누르기 전까지 사진만 보인다 ── */
  $$('.hm-film').forEach((film) => {
    const net = navigator.connection, b = one('<button type="button" class="hm-film-b"></button>'); let want = !K.calm.matches && !(net && net.saveData), near = false;
    const paint = () => { b.innerHTML = icon(want ? 'pause' : 'play'); b.setAttribute('aria-label', want ? '영상 멈춤' : '영상 재생'); };
    const run = () => { if (!want || !near || D.hidden || film.hidden) { film.pause(); return; } film.muted = true; const p = film.play(); if (p && p.catch) p.catch((e) => { if (e.name === 'NotAllowedError') { want = false; paint(); } }); }; // 저전력 모드처럼 자동재생이 막힌 기기에서는 재생 버튼으로 바꿔 둔다
    film.addEventListener('playing', () => film.classList.add('is-on')); film.addEventListener('emptied', () => { film.classList.remove('is-on'); setTimeout(run); }); // 관리자에서 다른 영상으로 바꾸면 그 영상으로 다시 튼다
    b.onclick = () => { want = !want; paint(); run(); }; K.calm.addEventListener('change', () => { want = !K.calm.matches; paint(); run(); }); D.addEventListener('visibilitychange', run);
    new IntersectionObserver((v) => { near = v[v.length - 1].isIntersecting; run(); }, { rootMargin: '200px 0px' }).observe(film.parentElement); film.after(b); paint();
  });

  /* ── 1) 저절로 넘어가는 줄 ── */
  const dishes = $('.hm-dishes'), shops = $('.hm-shop-l');
  K.rail(dishes.parentElement, { track: dishes, head: $('.hm-menu-h'), sec: () => K.num('menu.autoslide.seconds', 4) });
  K.rail(shops.parentElement, { track: shops, label: '매장 사진', head: $('.hm-shops .hm-bar'), sec: () => K.num('store.autoslide.seconds', 3) });

  // 메뉴 사진을 관리자에서 새로 올렸으면 그 사진을 쓴다(지금 저장된 값은 images/dish/ 의 원본이라 그대로 둔다)
  function photos() {
    $$('main img[srcset][data-cms]').forEach((img) => { const v = saved(img.dataset.cms).replace(/^(?:https?:\/\/[^/]+)?\//, ''); if (!v || img.srcset.includes(v)) return; img.removeAttribute('srcset'); img.parentElement.style.removeProperty('--z'); }); // srcset 이 남으면 바꾼 사진이 보이지 않는다. 얼굴을 키우는 값(--z)도 원래 사진에만 맞는다
    $$('[data-dish]', dishes).forEach((a) => {
      const k = 'menu.catalog.' + a.dataset.dish, v = saved(k + '.bg'), img = $('img', a), name = saved(k + '.name'), about = saved(k + '.description');
      if (name) $('b', a).textContent = text(name); if (about) $('b + span', a).textContent = text(about); // 관리자에서 메뉴 이름·설명을 고치면 홈 카드도 메뉴판과 같은 글
      if (!v || /images\/cms-light\//.test(v)) return;
      img.removeAttribute('srcset'); img.src = /^data:/.test(v) ? v : new URL(v.replace(/^\//, ''), base).href;
    });
  }
  if (window.homeContentRows) take(window.homeContentRows); // 저장값이 이 파일보다 먼저 도착했을 때

  /* ── 2) 메뉴 창: 사진·설명·가격. 화살표로 다음 메뉴를 넘겨 본다 ── */
  const list = $$('[data-dish]', dishes);
  function dish(at) {
    const d = K.dialog({
      cls: 'hm-dlg', title: ' ', body: `<div class="hm-dlg-in"><span class="k-photo"><img alt=""></span><div class="hm-dlg-t"><div aria-live="polite"><p class="k-t"></p><dl class="hm-dlg-price"></dl></div>
        <div class="hm-dlg-nav"><button type="button" data-go="-1" aria-label="이전 메뉴">${icon('left')}</button><a class="k-btn">메뉴판에서 보기</a><button type="button" data-go="1" aria-label="다음 메뉴">${icon('right')}</button></div></div></div>`,
      onOpen: (x) => x.el.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); }),
    });
    $('.k-dlg-t', d.el).setAttribute('aria-live', 'polite'); // 다음 메뉴로 넘기면 이름도 읽어 준다
    const box = d.body, img = $('img', box), row = (dt, dd, won) => `<div><dt>${esc(dt)}</dt><dd${won ? ' class="is-won"' : ''}>${esc(dd)}</dd></div>`;
    function show() {
      const a = list[at], key = a.dataset.dish, [group, id] = key.split('.'), cat = ((window.MenuCatalog || {}).categories || []).find((c) => c.id === group), it = (cat && cat.items.find((x) => x[0] === id)) || [], im = $('img', a);
      d.title($('b', a).textContent); $('.k-photo', box).className = 'k-photo'; img.src = im.currentSrc && !im.srcset ? im.currentSrc : im.src; img.alt = im.alt; K.skel(img.parentElement, img);
      $('.k-t', box).innerHTML = esc(text(saved('menu.catalog.' + key + '.description') || a.dataset.about)).replace(/\n/g, '<br>');
      const [temp, limit] = (it[4] || '').split(' · '); // '냉 · 1일 15그릇 한정'
      $('.hm-dlg-price', box).innerHTML = (temp ? row('구분', temp + '우동') : '') + (limit ? row('판매 수량', limit) : '')
        + text($('strong', a).innerHTML).split('\n').map((l) => l.trim()).filter(Boolean).map((l) => { const m = l.match(/^(.*?)\s*([\d,]+\s*원)$/); return row((m && m[1]) || '가격', m ? m[2] : l, true); }).join('');
      $('.k-btn', box).href = a.href;
    }
    const go = (n) => { at = (at + n + list.length) % list.length; show(); };
    box.addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) go(+b.dataset.go); });
    show(); d.open();
  }
  dishes.addEventListener('click', (e) => {
    const a = e.target.closest('[data-dish]'); if (!a || !window.HTMLDialogElement || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); dish(list.indexOf(a));
  });

  /* 창업 모델 칸: 누르면 그 칸의 사진·금액·설명·사례를 한 창에서 보여 준다. 화살표로 네 가지를 차례로 견줘 본다.
   * 글은 화면에 있는 것을 그때그때 옮겨 담으므로 관리자에서 고친 값이 그대로 나온다 */
  const bento = $('.hm-bento'), ways = $$('.hm-way', bento);
  const bare = (e) => { const c = e.cloneNode(true); [c, ...$$('*', c)].forEach((x) => ['id', 'data-cms', 'data-cms-label'].forEach((n) => x.removeAttribute(n))); return c; };
  // 금액에 들지 않는 항목도 창 안에서 함께 읽게 한다(낱말 풀이 버튼은 글자만)
  const extra = () => { const n = bare($('.hm-way-n .k-note', bento)); $$('.k-term', n).forEach((b) => b.replaceWith(b.textContent)); return n; };
  function way(at) {
    const d = K.dialog({
      cls: 'hm-dlg hm-dlg--way', title: ' ', body: `<div class="hm-dlg-in"><div class="hm-dlg-p"></div><div class="hm-dlg-t"><div class="hm-dlg-v"></div><p class="visually-hidden" aria-live="polite"></p><div class="hm-dlg-m"></div>
        <div class="hm-dlg-nav"><button type="button" data-go="-1" aria-label="이전 모델">${icon('left')}</button><a class="k-btn" data-lk-open data-lk-tag="홈 창업 모델" data-k-close>이 모델로 상담 신청</a><button type="button" data-go="1" aria-label="다음 모델">${icon('right')}</button></div></div></div>`,
      onOpen: (x) => x.el.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); }),
    });
    const box = d.body, ask = $('.k-btn', box); $('.k-dlg-t', d.el).setAttribute('aria-live', 'polite'); // 다음 모델로 넘기면 이름도 읽어 준다
    function show() {
      const w = ways[at], a = $('.hm-way-m a', w), more = $('.hm-way-d,.hm-way-l', w);
      d.title($('h3', w).textContent); $('.hm-dlg-p', box).replaceChildren(bare($('.hm-way-p', w)));
      $('.hm-dlg-v', box).replaceChildren(...['.is-val', '.k-t'].map((s) => bare($(s, w)))); $('.hm-dlg-m', box).replaceChildren(bare(more), extra()); $('.hm-dlg-m', box).classList.add('is-wait');
      ask.href = a.href; ask.dataset.lkMemo = a.dataset.lkMemo; ask.dataset.label = a.dataset.label; box.scrollTop = 0;
    }
    const play = () => { const m = $('.hm-dlg-m', box); void m.offsetWidth; m.classList.remove('is-wait'); $$('.is-val b,.hm-way-l dd b', box).forEach(K.spin); }; // 창을 열거나 다음 모델로 넘기면 막대와 금액이 다시 움직인다
    const go = (n) => { at = (at + n + ways.length) % ways.length; show(); $('p[aria-live]', box).textContent = [...$('.hm-dlg-v', box).children].map((e) => e.textContent).join(' '); play(); }; // 읽어 줄 글은 따로 둔다. 굴러가는 숫자를 그대로 읽히면 한 자리씩 끊긴다
    box.addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) go(+b.dataset.go); });
    ask.addEventListener('click', () => d.el.close()); // 먼저 닫아 두어야 상담 창을 닫은 뒤 초점이 이 칸으로 돌아온다
    show(); d.open(); play();
  }
  if (window.HTMLDialogElement) {
    $$('summary', bento).forEach((s) => s.setAttribute('aria-haspopup', 'dialog'));
    let was = ''; bento.addEventListener('pointerdown', () => { was = String(getSelection()); });
    bento.addEventListener('click', (e) => {
      const w = e.target.closest('.hm-way'), s = w && $('summary', w), now = String(getSelection()); if (!w || (e.target.closest('a,button,summary') && !e.target.closest('summary')) || (e.detail && now.trim() && now !== was)) return; // 이 칸의 글을 긁어 고르는 중이면 열지 않는다. 다른 곳에 골라 둔 글은 상관없다
      e.preventDefault(); s.focus({ preventScroll: true }); way(ways.indexOf(w));
    });
    // 영상 바로 다음의 비용 요약: 칸을 누르면 그 모델의 창이 열린다(스크립트가 없으면 아래 창업 모델 칸으로 내려간다)
    $$('[data-way]').forEach((a) => { a.setAttribute('aria-haspopup', 'dialog'); a.addEventListener('click', (e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); a.focus({ preventScroll: true }); way(+a.dataset.way); }); });
  }
  // 월매출 막대는 화면에 들어올 때 자란다
  if (!K.calm.matches && 'IntersectionObserver' in window && bento.getBoundingClientRect().top > innerHeight) {
    const bars = $('.hm-way-l.is-v', bento), io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); bento.classList.remove('is-wait'); $$('dd b', bars).forEach(K.spin); } }, { rootMargin: '0px 0px -12% 0px' }); bento.classList.add('is-wait'); io.observe(bars);
  }

  /* ── 3) 매장 찾기: 적는 대로 판 안에서 고른다. Enter 는 매장 찾기 페이지로(폼 그대로). 찾는 규칙은 그 페이지(js/ui-store.js)와 같게 두어 매장 수가 어긋나지 않는다 ── */
  const form = $('.hm-panel'), input = form.elements.q, wipe = $('.k-field > button', form), found = $('.hm-found', form), chips = $('.k-chips', form);
  const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', END = 'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ', AREA = { 대전: '충청', 세종: '충청', 충남: '충청', 충북: '충청' };
  // 찾기 말 → 정규식: 띄어쓰기를 가리지 않고, 첫소리와 아직 다 적지 않은 마지막 글자도 받는다
  const span = (a, b) => `[${String.fromCharCode(a)}-${String.fromCharCode(b)}]`, sound = (i) => span(0xAC00 + i * 588, 0xAC00 + i * 588 + 587);
  const pat = (word) => [...word].map((c, i, cs) => {
    const n = c.charCodeAt(0), j = CHO.indexOf(c); if (j >= 0) return sound(j);
    if (n < 0xAC00 || n > 0xD7A3) return c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); if (i < cs.length - 1) return c;
    const f = (n - 0xAC00) % 28; if (!f) return span(n, n + 27);
    const k = CHO.indexOf(END[f - 1]); return k < 0 ? c : `(?:${c}|${String.fromCharCode(n - f)}\\s*${sound(k)})`;
  }).join('\\s*'), finder = (word) => new RegExp(K.alt(word).map(pat).join('|'), 'i'); // 같은 뜻으로 적는 말도 함께
  let stores = null, asked = null;
  const load = () => asked || (asked = K.json(new URL('search.json', base)).then((j) => { stores = j.s.map(([name, addr, href, memo]) => { const a = addr.slice(0, 2), r = AREA[a] || a; return { name, addr, href, memo: memo || '', area: `우동키노야 ${r} ${r}${/경기|제주|충청/.test(r) ? '도' : '시'}` }; }); }).catch((e) => { asked = null; throw e; }));
  const all = (ws, t) => ws.every((w) => w.test(t));
  const rank = (s, ws) => { const i = s.name.search(ws[0]); return !i ? 3 : i > 0 ? 2 : all(ws, s.addr) ? 1 : 0; }; // 이름이 맞는 매장부터
  const mark = (t, ws) => { const on = {}; ws.forEach((w) => { const m = t.match(w); if (m) for (let i = 0; i < m[0].length; i++) on[m.index + i] = 1; }); return t.split('').map((c, i) => (on[i] && !on[i - 1] ? '<mark>' : '') + esc(c) + (on[i] && !on[i + 1] ? '</mark>' : '')).join(''); };
  const status = $('[role="status"]', form); let soon = 0;
  const say = (t) => { clearTimeout(soon); soon = setTimeout(() => { status.textContent = t; }, 500); }; // 화면낭독기에는 적기를 멈춘 뒤 몇 곳이 나왔는지만 알린다
  function draw(failed) {
    const raw = input.value.replace(/\s+/g, ' ').trim(); wipe.hidden = !input.value; found.hidden = !raw; chips.hidden = false; if (!raw) { found.innerHTML = ''; say(''); return; }
    if (failed) { found.innerHTML = `<p class="hm-msg">매장 목록을 불러오지 못했습니다. 매장 찾기 페이지에서 다시 찾아 주세요.</p><a class="k-link" href="${esc(new URL('store/', base).href)}">매장 찾기</a>`; say('매장 목록을 불러오지 못했습니다.'); return; }
    if (!stores) { chips.hidden = true; if (!$('.hm-wait', found)) found.innerHTML = `<ul class="hm-wait" aria-label="매장을 찾는 중">${'<li><i class="k-skel"></i><i class="k-skel"></i></li>'.repeat(3)}</ul>`; load().then(() => draw(), () => draw(true)); return; }
    let ws, hits = []; for (const loose of [false, true]) if (!hits.length) { ws = K.place(raw, loose).map(finder); hits = stores.filter((s) => all(ws, [s.name, s.addr, s.memo, s.area].join(' '))).sort((a, b) => rank(b, ws) - rank(a, ws)); }
    if (!hits.length) { found.innerHTML = `<p class="hm-msg">‘${esc(raw)}’에 맞는 매장이 없습니다. 지역이나 역 이름으로 찾아보세요.</p>`; say(`‘${raw}’에 맞는 매장이 없습니다.`); return; }
    chips.hidden = true; say(`‘${raw}’ 매장 ${hits.length}곳`);
    // 이름과 주소에 없는 말(가까운 역, 건물)로 찾았으면 주소 대신 그 말이 적힌 안내 글 한 마디를 보인다
    const why = (s) => (all(ws, [s.name, s.addr, s.area].join(' ')) ? s.addr : s.memo.split(/, */).find((x) => ws.some((w) => w.test(x))) || s.memo);
    const row = (s) => `<li><a href="${esc(new URL(s.href, base).href)}"><b>${mark(s.name, ws)}</b><span>${mark(why(s), ws)}</span></a><button type="button" data-copy="${esc(s.addr)}" aria-label="${esc(s.name)} 주소 복사" title="주소 복사">${icon('copy')}</button></li>`;
    found.innerHTML = `<ul>${hits.slice(0, 4).map(row).join('')}</ul>${hits.length > 4 ? `<a class="k-link" href="${esc(new URL('store/?q=' + encodeURIComponent(raw), base).href)}">매장 ${hits.length}곳 모두 보기</a>` : ''}`;
  }
  input.addEventListener('focus', () => { load().catch(() => {}); });
  input.addEventListener('input', () => draw());
  wipe.addEventListener('click', () => { input.value = ''; draw(); input.focus(); });
  found.addEventListener('click', (e) => { const b = e.target.closest('[data-copy]'); if (b) K.copy(b.dataset.copy, '주소를 복사했습니다.'); });
  form.addEventListener('keydown', (e) => {
    if (e.isComposing) return; const as = $$('.hm-found li > a', form), i = as.indexOf(D.activeElement);
    if (e.key === 'Escape' && input.value) { e.preventDefault(); input.value = ''; draw(); input.focus(); }
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && as.length && (i >= 0 || D.activeElement === input)) { e.preventDefault(); const n = i + (e.key === 'ArrowDown' ? 1 : -1); n < 0 ? input.focus() : as[Math.min(n, as.length - 1)].focus(); }
  });
  form.addEventListener('submit', (e) => { if (!input.value.trim()) { e.preventDefault(); input.focus(); } });
  if (input.value) draw(); // 뒤로 가기로 돌아왔을 때 적었던 글이 남아 있으면 이어서 보여 준다

  /* ── 4) 본사·매장이 맡는 일: 휴대폰에서는 이름만 두고 접는다. 넓은 화면으로 바뀌면 다시 펼친다 ── */
  const roles = $('#franchise-guide .hm-roles');
  const fold = () => {
    roles.classList.toggle('is-fold', small.matches);
    [...roles.children].forEach((d) => {
      const h = $('h3', d), u = $('ul', d), on = $('details', d);
      if (small.matches && !on) { const x = one('<details class="k-acc"><summary></summary><div></div></details>'); x.firstChild.append(h); x.lastChild.append(u); d.append(x); }
      if (!small.matches && on) { d.append(h, u); on.remove(); }
    });
  };
  if (roles) { fold(); small.addEventListener('change', fold); }

  /* ── 5) 유튜브: 구역이 가까워지면 목록을 받는다. 받는 동안은 자리 표시, 못 받으면 채널 안내 한 줄 ── */
  const social = $('#social'), shortBox = $('#shorts-section'), videoBox = $('#videos-section');
  const wait = '<li aria-hidden="true"><span class="hm-clip"><span class="k-photo k-skel"></span><i class="k-sk-line"></i><i class="k-sk-line"></i></span></li>';
  const rail = (box) => { const ul = $('ul', box); box.hidden = false; ul.innerHTML = wait.repeat(6); return K.rail(box, { track: ul, name: $('h3', box).textContent.trim(), head: $('.hm-bar', box), sec: () => K.num('social.youtube.autoslide.seconds', 4) }); };
  const clip = (v, isShort) => `<li><a class="hm-clip" href="https://www.youtube.com/${isShort ? 'shorts/' : 'watch?v='}${encodeURIComponent(v.youtube_id)}" target="_blank" rel="noopener noreferrer" data-id="${esc(v.youtube_id)}"><span class="k-photo"><img src="${esc(v.thumbnail || 'https://i.ytimg.com/vi/' + encodeURIComponent(v.youtube_id) + '/hqdefault.jpg')}" alt="" width="480" height="360" loading="lazy" decoding="async"><em>${esc(v.duration || '')}</em></span><b>${esc(v.title)}</b><small>${[v.views && '조회 ' + String(v.views).replace(/\s+회$/, '회'), !isShort && v.published_at].filter(Boolean).map(esc).join(' · ')}</small></a></li>`;
  function fill(box, items, isShort) {
    if (!items.length) { box.hidden = true; return; }
    $('ul', box).innerHTML = items.map((v) => clip(v, isShort)).join(''); $$('img', box).forEach((img) => K.skel(img.parentElement, img));
  }
  function play(a) {
    const isShort = !!a.closest('.is-short'), id = a.dataset.id, title = $('b', a).textContent;
    const d = K.dialog({
      cls: 'hm-play' + (isShort ? ' is-short' : ''), title,
      body: `<div class="hm-play-v" style="background-image:url('${esc($('img', a).src)}')"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&amp;rel=0&amp;playsinline=1" title="${esc(title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div><div class="hm-play-f"><span>${esc($('small', a).textContent)}</span><a class="k-link" href="${esc(a.href)}" target="_blank" rel="noopener noreferrer">유튜브에서 보기</a></div>`,
    }).open(), v = $('iframe', d.el); // 닫으면 창째 지워져 재생도 멈춘다
    v.style.pointerEvents = 'none'; setTimeout(() => { v.style.pointerEvents = ''; }, 600); // 빠르게 두 번 누른 두 번째가 재생기로 들어가면 Esc 로 닫히지 않는다
  }
  social.addEventListener('click', (e) => { const a = e.target.closest('.hm-clip[data-id]'); if (!a || !window.HTMLDialogElement || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); play(a); });
  function tube() {
    Promise.resolve(window.KinoyaRuntimeReady).then((R) => R.all('youtube_videos')).then((all) => {
      const vs = (all || []).filter((v) => v && v.youtube_id && v.is_published !== false).sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0)); if (!vs.length) throw new Error('영상 없음');
      fill(shortBox, vs.filter((v) => v.video_type === '쇼츠').slice(0, 10), true); fill(videoBox, vs.filter((v) => v.video_type !== '쇼츠').slice(0, 10), false);
    }).catch(() => {
      videoBox.hidden = true; shortBox.hidden = false; const to = $('[data-sns="youtube"]', social);
      shortBox.innerHTML = `<p class="hm-tube-no">영상 목록을 불러오지 못했습니다. 유튜브 채널에서 바로 보실 수 있습니다.</p><a class="k-link" href="${esc(to ? to.href : 'https://www.youtube.com/channel/UCIldF3OZD_arDOhqB1OgpHg')}" target="_blank" rel="noopener noreferrer">유튜브 채널 보기</a>`;
    });
  }
  rail(shortBox); rail(videoBox);
  // 넘겨 보는 줄에 손이 닿으면 아직 안 보이는 칸의 사진도 받아 둔다(넘길 때마다 빈 칸이 스치지 않게)
  [$('#menu-preview'), $('.hm-shops'), shortBox, videoBox].forEach((box) => ['pointerenter', 'focusin'].forEach((t) => box.addEventListener(t, () => $$('img[loading="lazy"]', box).forEach((i) => { i.loading = 'eager'; }))));
  if ('IntersectionObserver' in window) { const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); tube(); } }, { rootMargin: '900px 0px' }); io.observe(social); } else tube();
})();
