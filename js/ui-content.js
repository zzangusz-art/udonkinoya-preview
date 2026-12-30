/* 창업 가이드 목록·글, 뉴스 화면(2026-12-28). 글과 기사 내용은 HTML·관리자 자료에 있는 그대로 쓴다.
 *  pager     처음 몇 건만 보이고 '더 보기'로 잇는다. 숨은 줄도 브라우저의 '페이지에서 찾기'로 열린다
 *  blogList  주제 고르기·찾기(?topic= ?q=)
 *  blogPost  목차의 지금 위치·읽은 만큼 차는 줄·링크 복사·공유·표 밀기
 *  newsList  소식 목록. 못 받으면 HTML 에 저장해 둔 목록을 보이고 다시 받을 수 있게 한다
 *  newsView  소식 한 건. 없는 번호면 안내한다 */
(function () {
  'use strict';
  const D = document, H = D.documentElement, K = window.KUI; if (!K) return;
  const $ = (s, r) => (r || D).querySelector(s), $$ = (s, r) => [...(r || D).querySelectorAll(s)];
  const esc = K.esc, plainClick = (e) => !(e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey);
  const soft = () => (K.calm.matches ? 'auto' : 'smooth');
  // 줄이 가운뎃점이나 닫는 따옴표 뒤의 조사로 시작하지 않게, 전화번호가 이음표에서 갈라지지 않게 묶는다(빌드와 같은 뜻, 나중에 그리는 글에만)
  const nb = (t) => esc(t).replace(/([)\]”’])([가-힣]{1,6})/g, '<span class="nb">$1$2</span>').replace(/[^\s<>·]{1,12}(?:·[^\s<>·]{1,12})+/g, (m) => (m.length > 14 ? m.replace(/[^·]+·/g, '<span class="nb">$&</span>') : `<span class="nb">${m}</span>`)).replace(/\b\d+(?:-\d+)+\b/g, '<span class="nb">$&</span>');
  const keep = (o) => { try { history.replaceState({ ...(history.state || {}), ...o }, ''); } catch (e) {} };

  /* ── 더 보기 ── */
  function pager(list, unit, step) {
    const box = K.one('<div class="ct-more" hidden><button type="button" class="k-btn is-line"></button><p role="status"></p></div>'), btn = box.children[0], say = box.children[1]; list.after(box);
    let rows = [], n = step;
    const draw = () => {
      rows.forEach((li, i) => { if (i < n) li.removeAttribute('hidden'); else li.setAttribute('hidden', 'until-found'); });
      const left = rows.length - n; box.hidden = left <= 0; if (left > 0) { btn.textContent = `${Math.min(step, left)}${unit} 더 보기`; say.textContent = `${rows.length}${unit} 중 ${n}${unit}`; }
      keep({ ct: n });
    };
    btn.addEventListener('click', (e) => {
      const from = n; n = Math.min(n + step, rows.length); draw();
      rows.slice(from, n).forEach((li) => { li.classList.add('is-new'); li.addEventListener('animationend', () => li.classList.remove('is-new'), { once: true }); });
      if (!e.detail || box.hidden) { const a = rows[from] && $('a', rows[from]); if (a) a.focus({ preventScroll: !!e.detail }); } // 키보드로 누르면 새로 나온 첫 줄부터 이어서 본다
    });
    list.addEventListener('beforematch', (e) => { const i = rows.indexOf(e.target.closest('li')); if (i >= n) { n = Math.min(rows.length, Math.ceil((i + 1) / step) * step); draw(); } });
    return { set(r, count) { rows = r; n = Math.max(step, Math.min(count || step, r.length)); draw(); }, hide() { rows = []; box.hidden = true; } };
  }

  /* ── 글 찾기 ── 띄어쓰기와 부호는 무시하고, 초성만 적어도 찾는다(ㅂㅋㅋ → 붓카케). 낱말이 여럿이면 모두 들어 있어야 한다 */
  const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', SKIP = /[\s·()~,.‘’“”'"\-–—?!:]/;
  const flat = (t) => [...String(t).toLowerCase()].filter((c) => !SKIP.test(c)).join('');
  const cho = (t) => t.replace(/[가-힣]/g, (c) => CHO[Math.floor((c.charCodeAt(0) - 44032) / 588)]);
  const onlyCho = (w) => /^[ㄱ-ㅎ]+$/.test(w);
  // 찾은 말에 바탕색(글은 그대로 두고 칠만 한다). 지원하지 않는 브라우저에서는 색 없이 걸러지기만 한다
  function paint(els, words) {
    if (!window.Highlight || !CSS.highlights) return; const out = [], ws = words.filter((w) => !onlyCho(w));
    if (ws.length) els.forEach((el) => {
      const tw = D.createTreeWalker(el, NodeFilter.SHOW_TEXT), at = []; let s = '', t;
      while ((t = tw.nextNode())) for (let i = 0; i < t.data.length; i++) { const c = t.data[i].toLowerCase(); if (!SKIP.test(c)) { s += c; at.push([t, i]); } }
      ws.forEach((w) => { for (let i = s.indexOf(w); i >= 0; i = s.indexOf(w, i + w.length)) { const r = new Range(), z = at[i + w.length - 1]; r.setStart(at[i][0], at[i][1]); r.setEnd(z[0], z[1] + 1); out.push(r); } });
    });
    if (out.length) CSS.highlights.set('ct-q', new Highlight(...out)); else CSS.highlights.delete('ct-q');
  }

  function blogList() {
    const list = $('#ct-list'); if (!list) return;
    const form = $('.ct-find'), q = $('#ct-q'), clear = $('.ct-clear'), chips = $$('.ct-chips [data-topic]'), count = $('#ct-count'), step = +list.dataset.first || 12;
    const names = Object.fromEntries(chips.map((b) => [b.dataset.topic, b.firstChild.data.trim()]));
    const items = [...list.children].map((li, i) => { const tt = $('.ct-tt', li), ds = $('.ct-ds', li), s = flat(`${li.dataset.k} ${tt.textContent} ${ds.textContent} ${names[li.dataset.t] || ''}`); return { li, i, t: li.dataset.t, s, h: flat(tt.textContent), d: flat(ds.firstChild ? [...ds.childNodes].filter((x) => x.className !== 'ct-ds-r').map((x) => x.textContent).join('') : ''), tt, ds, img: $('.ct-pic img', li) }; });
    const lead = items[0].img.sizes, row = (items[1] || items[0]).img.sizes, pg = pager(list, '편', step);
    const res = $('.ct-res'), site = K.one('<button type="button" class="k-link" hidden>홈페이지 전체에서 찾기</button>'); res.append(site); site.onclick = () => K.search(word); // 여기서 찾는 것은 글 제목과 설명뿐이라, 메뉴·비용 페이지까지 찾는 길을 함께 둔다
    const none = K.one('<div class="ct-none" hidden><p class="ct-none-t"></p><p></p><div class="k-btns"></div></div>'); list.after(none);
    let topic = '', word = '', timer = 0;
    const all = (t, ws) => ws.every((w) => w.some((x) => (onlyCho(x) ? cho(t) : t).includes(x)));
    let line = items.slice(); // 지금 줄 순서. 찾을 때는 제목에 있는 글을 앞에 둔다
    function apply(o) {
      const ws = word.split(/\s+/).map((w) => K.alt(w).map(flat)).filter((w) => w[0]), deep = (x) => (!ws.length || all(x.h, ws) ? 0 : all(x.h + x.d, ws) ? 1 : 2);
      const found = items.filter((x) => all(x.s, ws)), rows = (topic ? found.filter((x) => x.t === topic) : found).map((x) => [x, deep(x)]).sort((a, b) => !!a[1] - !!b[1] || a[0].i - b[0].i).map((x) => x[0]), on = new Set(rows);
      const next = [...rows, ...items.filter((x) => !on.has(x))]; if (!ws.length) next.sort((a, b) => a.i - b.i); if (next.some((x, i) => x !== line[i])) { list.append(...next.map((x) => x.li)); line = next; }
      items.forEach((x) => { const dp = on.has(x) ? deep(x) : 0; x.li.classList.toggle('is-deep', dp > 0); x.li.classList.toggle('is-rest', dp > 1); if (!on.has(x)) x.li.hidden = true; const big = !ws.length && x === rows[0]; if (x.li.classList.contains('is-lead') !== big) { x.li.classList.toggle('is-lead', big); if (x.img.srcset) x.img.sizes = big ? lead : row; } });
      list.classList.add('is-on'); list.hidden = !rows.length; none.hidden = !!rows.length;
      if (rows.length) pg.set(rows.map((x) => x.li), o && o.n); else { pg.hide(); empty(found.length); }
      chips.forEach((b) => { const k = b.dataset.topic; b.setAttribute('aria-pressed', String(k === topic)); const n = k ? found.filter((x) => x.t === k).length : found.length; $('small', b).textContent = n; b.classList.toggle('is-zero', !n); });
      clear.hidden = !q.value;
      const say = ws.length ? `${topic ? names[topic] + '에서 ' : ''}‘${word}’ 검색 결과 ${rows.length}편` : `${topic ? names[topic] + ' ' : ''}글 ${rows.length}편`; if (count.textContent !== say) count.textContent = say; site.hidden = !ws.length || !rows.length; res.classList.toggle('is-on', !site.hidden);
      paint(rows.flatMap((x) => [x.tt, x.ds]), ws.flat());
      if (o && o.first) return;
      if (!K.calm.matches) { list.classList.remove('is-swap'); void list.offsetWidth; list.classList.add('is-swap'); }
      const u = new URL(location.href); [['q', word], ['topic', topic]].forEach(([k, v]) => (v ? u.searchParams.set(k, v) : u.searchParams.delete(k))); u.hash = ''; try { history.replaceState(history.state, '', u); } catch (e) {}
    }
    function empty(others) {
      none.children[0].textContent = `‘${word}’에 맞는 글이 없습니다`; none.children[1].textContent = others ? `다른 주제에는 ${others}편이 있습니다.` : '낱말을 줄이거나 다른 말로 찾아 주세요.';
      const b1 = K.one(`<button type="button" class="k-btn">${others ? '모든 주제에서 보기' : '모든 글 보기'}</button>`), b2 = K.one('<button type="button" class="k-btn is-line">홈페이지 전체에서 찾기</button>');
      b1.onclick = () => { topic = ''; if (!others) { word = ''; q.value = ''; } apply(); q.focus({ preventScroll: true }); }; b2.onclick = () => K.search(word); none.children[2].replaceChildren(b1, b2);
    }
    const typed = () => { const v = q.value.trim().replace(/\s+/g, ' '); if (v !== word) { word = v; apply(); } else clear.hidden = !q.value; };
    q.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(typed, 140); }); q.addEventListener('keydown', (e) => { if (e.key === 'Escape' && q.value && !e.isComposing) { e.preventDefault(); q.value = ''; typed(); } });
    form.addEventListener('submit', (e) => { e.preventDefault(); clearTimeout(timer); typed(); if (!K.fine.matches) q.blur(); }); // 휴대폰: 자판을 내려 결과가 보이게
    clear.addEventListener('click', () => { q.value = ''; typed(); q.focus(); });
    const row0 = $('.ct-chips'), mid = (b) => { if (row0.scrollWidth > row0.clientWidth + 4) row0.scrollTo({ left: b.offsetLeft - (row0.clientWidth - b.offsetWidth) / 2, behavior: soft() }); };
    row0.addEventListener('click', (e) => { const b = e.target.closest('[data-topic]'); if (!b) return; topic = b.dataset.topic; apply(); mid(b); });
    const p = new URLSearchParams(location.search), t0 = p.get('topic') || ''; topic = names[t0] ? t0 : ''; word = (p.get('q') || '').trim().replace(/\s+/g, ' ').slice(0, 60); if (word) q.value = word;
    apply({ first: 1, n: (history.state || {}).ct }); if (topic) { const b = chips.find((x) => x.dataset.topic === topic); if (b) mid(b); }
  }

  /* 글 사진을 못 받았을 때: 깨진 표시 대신 작은 칸은 빈 바탕만 두고, 큰 사진은 칸째 걷는다 */
  function lost() {
    $$('.ct-blog .ct-pic img,.ct-rel .ct-pic img,.ct-cover img').forEach((im) => {
      const box = im.closest('.ct-cover,.ct-pic'), bad = () => (box.matches('.ct-cover') ? (box.hidden = true) : box.classList.add('k-noimg'));
      if (im.complete && im.getAttribute('src') && !im.naturalWidth) bad();
      im.addEventListener('error', bad); im.addEventListener('load', () => box.classList.remove('k-noimg'));
    });
  }

  /* 목록에서 누른 사진이 글의 대표 사진으로 이어지고, 뒤로 가면 그 줄로 돌아간다(지원하는 브라우저만) */
  function morph() {
    const free = () => $$('.ct-pic,.ct-cover').forEach((x) => { x.style.viewTransitionName = ''; });
    D.addEventListener('click', (e) => { const a = e.target.closest && e.target.closest('.ct-item > a'); if (!a || a.target || !plainClick(e)) return; free(); const p = $('.ct-pic', a), c = $('.ct-cover'); if (c) c.style.viewTransitionName = 'none'; if (p && !('cut' in p.dataset)) p.style.viewTransitionName = 'ct-cover'; }); // 목록 사진이 글의 대표 사진과 다르면(data-cut) 잇지 않는다
    addEventListener('pageswap', () => { const c = $('.ct-cover'); if (c && c.getBoundingClientRect().bottom < 60) c.style.viewTransitionName = 'none'; }); // 대표 사진이 화면 위로 지나간 뒤에는 날아오지 않게
    addEventListener('pageshow', (e) => { if (e.persisted) setTimeout(free, 700); });
  }

  /* 링크 복사·공유(공유는 기기에 공유 창이 있을 때만 보인다) */
  function share() {
    if (!$('[data-ct]')) return; const here = () => location.href.split('#')[0].replace(/\?topic=.*$/, '');
    const send = { copy: () => K.copy(here(), '주소를 복사했습니다'), share: () => navigator.share({ title: (($('h1') || {}).textContent || D.title).trim(), url: here() }).catch(() => {}) };
    if (navigator.share) $$('[data-ct="share"]').forEach((b) => { b.hidden = false; });
    D.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-ct]'); if (b && send[b.dataset.ct]) send[b.dataset.ct](); });
  }

  /* ── 글 ── */
  function blogPost() {
    const post = $('.ct-post'); if (!post) return;
    // 넘치는 표는 키보드로도 밀 수 있게. 밀린 동안 붙잡아 둔 첫 칸에 그림자
    $$('.ct-tw').forEach((w) => { w.addEventListener('scroll', () => w.classList.toggle('is-moved', w.scrollLeft > 2), { passive: true }); const name = $('table', w).getAttribute('aria-label') || '표'; new ResizeObserver(() => { const over = w.scrollWidth > w.clientWidth + 2; if (over === (w.tabIndex === 0)) return; if (over) { w.tabIndex = 0; w.setAttribute('role', 'region'); w.setAttribute('aria-label', name + ' 표, 옆으로 밀어 보기'); } else ['tabindex', 'role', 'aria-label'].forEach((k) => w.removeAttribute(k)); }).observe(w); });

    // 읽은 만큼 차는 줄 + 목차의 지금 위치
    const main = $('.ct-main'), bar = K.one('<div class="ct-read" aria-hidden="true"></div>'); D.body.append(bar);
    const toc = $('.ct-toc'), ol = toc && $('ol', toc), links = toc ? $$('a', toc).map((a) => [a, D.getElementById(decodeURIComponent(a.getAttribute('href').slice(1)))]).filter((x) => x[1]) : [];
    const mark = ol && K.one('<span class="ct-mark" aria-hidden="true"></span>'); if (mark) ol.append(mark);
    const btn = $('.ct-tocb button'), name = $('.ct-tocb-n'); let raf = 0, cur;
    const run = () => {
      raf = 0; const r = main.getBoundingClientRect(), top = 96, all = r.height - innerHeight + top + 40; bar.style.setProperty('--p', all > 80 ? Math.max(0, Math.min(1, (top - r.top) / all)).toFixed(4) : 0);
      if (!links.length) return; const line = Math.min(200, innerHeight * .3); let now = null; for (const x of links) { if (x[1].getBoundingClientRect().top <= line) now = x[0]; else break; }
      if (now === cur) return; cur = now;
      links.forEach(([a]) => { if (a === now) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      if (name) name.textContent = now ? now.textContent : '';
      if (mark) { mark.style.setProperty('--h', now ? now.offsetHeight + 'px' : 0); if (now) { mark.style.setProperty('--y', now.offsetTop + 'px'); const y = now.offsetTop + (ol.offsetTop || 0); if (toc.scrollHeight > toc.clientHeight + 4 && (y < toc.scrollTop + 30 || y > toc.scrollTop + toc.clientHeight - 70)) toc.scrollTo({ top: y - toc.clientHeight / 2, behavior: soft() }); } }
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(run); };
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', () => { cur = undefined; ask(); }); new ResizeObserver(ask).observe(main); run();
    const go = (el) => { try { history.replaceState(history.state, '', '#' + el.id); } catch (e) {} K.reveal(el); el.scrollIntoView({ block: 'start', behavior: soft() }); if (!el.hasAttribute('tabindex')) el.tabIndex = -1; el.focus({ preventScroll: true }); };
    if (btn) { const mq = matchMedia('(max-width:1080px)'), jump = () => H.classList.toggle('k-jump', mq.matches); mq.addEventListener('change', jump); jump(); } // 목차 막대가 있는 폭에서는 내려가는 동안 상단 메뉴가 자리를 내준다
    if (btn) btn.addEventListener('click', () => {
      if ($('.ct-dlg')) return; const nav = K.one('<nav class="k-toc" aria-label="이 글의 순서"></nav>'); 
      links.forEach(([a, el]) => { const n = K.one(`<a href="#${el.id}"></a>`); n.textContent = a.textContent; if (a === cur) n.setAttribute('aria-current', 'true'); n.onclick = (e) => { e.preventDefault(); d.close(() => go(el)); }; nav.append(n); });
      const foot = K.frag(`<button type="button" class="k-btn is-line" data-ct="copy">${K.icon('copy')}링크 복사</button>${navigator.share ? `<button type="button" class="k-btn is-line" data-ct="share">${K.icon('share')}공유</button>` : ''}`);
      const d = K.dialog({ kind: 'drawer', cls: 'ct-dlg', title: '이 글의 순서', body: nav, foot }).open(), on = $('[aria-current]', nav); if (on) on.scrollIntoView({ block: 'nearest' });
    });
  }

  /* ── 소식 자료 ── */
  const quo = (t) => t.replace(/(^|[\s([{<〈《「『·,/“])[‘’](?!\d\d(?:년|학번))/g, '$1‘').replace(/([^\s([{<〈《「『·,/“])‘/g, '$1’').replace(/(^|[\s([{<〈《「『·,/‘])[“”]/g, '$1“').replace(/([^\s([{<〈《「『·,/‘])“/g, '$1”'); // 여는 따옴표와 닫는 따옴표가 뒤바뀐 소식 글을 바로잡아 보인다
  const dec = (t) => { const x = D.createElement('textarea'); x.innerHTML = String(t == null ? '' : t); return quo(x.value.trim()); };
  const day = (d) => (/^\d{4}-\d{2}-\d{2}/.test(d || '') ? `<time datetime="${d.slice(0, 10)}">${d.slice(0, 10).replace(/-/g, '.')}</time>` : esc(d || ''));
  const late = (ms) => new Promise((_, no) => setTimeout(() => no(new Error('늦음')), ms));
  let RT = null;
  const runtime = () => Promise.race([Promise.resolve(window.KinoyaRuntimeReady || Promise.reject(new Error('없음'))), late(12000)]).then((r) => (RT = r));
  const safe = (u, media) => { try { return u ? (media ? RT.safeURL(u, true, true) : RT.safeURL(u)) : ''; } catch (e) { return ''; } };
  // 사진: 관리자에 올린 원본은 한 장 500KB 안팎이다. 같은 사진을 가볍게 줄여 둔 것(images/news/)이 있으면 그것을 쓴다. 관리자에서 사진을 바꾸면 파일 이름이 달라지므로 새 사진이 그대로 나온다
  const LIGHT = new Map((($('[data-light]') || { dataset: {} }).dataset.light || '').split(' ').filter(Boolean).map((x) => { const [k, v] = x.split(':'); return [k, v || k]; }));
  function photo(u, big) {
    const m = String(u || '').match(/\/([0-9a-f]{8})-[0-9a-f-]{20,}\.(?:png|jpe?g|webp)$/i), f = m && LIGHT.get(m[1]); if (f) return new URL(`images/news/${f}${big ? '-l' : ''}.webp`, K.base).href;
    return safe(u, true);
  }
  // 기사 한 건 정리: 제목 끝에 출처 이름이 또 붙어 있으면(" - 잡포스트(JOBPOST)") 뗀다. 본문이 다 실린 기사는 사이트 안에서, 앞부분만 있는 기사는 원문으로 연다
  function tidy(r) {
    const src = dec(r.source), raw = dec(r.title), body = dec(r.excerpt).replace(/\s*\|\s*$/, ''), m = raw.match(/^([\s\S]{8,}?)\s*[-–|ㅣ]\s*(?:[^-–|ㅣ]{1,8}[|ㅣ]\s*)?([^-–|ㅣ]+)$/);
    const full = body.length >= 240 && /[.!?)\]”’"']$/.test(body) && !/(?:…|\.{3})$/.test(body), url = safe(r.url);
    return { id: String(r.id || ''), date: String(r.date || ''), src, title: (m && src && flat(m[2]) === flat(src) ? m[1] : raw) || '제목 없는 소식', body, full, url, out: !full && !!url, thumb: r.thumbnail || '' };
  }
  const shownRow = (r) => r && !r.deleted && ![false, 0, 'false', '0'].includes(r.is_published);
  const order = (a, b) => String(b.date || '').localeCompare(String(a.date || '')) || (a.sort_order || 0) - (b.sort_order || 0); // 날짜순. 같은 날은 관리자에서 정한 순서
  const loadNews = () => runtime().then((r) => Promise.race([r.all('news_items'), late(12000)])).then((rows) => (rows || []).filter(shownRow).sort(order).map(tidy));
  // 큰 소식의 앞머리: 문장 단위로 80~170자
  const lede = (t) => { let o = ''; for (const m of t.replace(/\s+/g, ' ').matchAll(/[^.!?]+[.!?]+(?=\s|$|[가-힣‘“])/g)) { if (o && (o + m[0]).length > 170) break; o += m[0]; if (o.length >= 80) break; } return (o || t).trim(); };
  const outMark = '<span class="visually-hidden"> (새 창)</span>'; // 눈에 보이는 표시는 CSS 가 붙인다
  const link = (n, base) => (n.out ? `href="${esc(n.url)}" target="_blank" rel="noopener"` : `href="${base}?id=${encodeURIComponent(n.id)}"`);
  const newsRow = (n, lead, base) => { const src = photo(n.thumb, lead); return `<li class="ct-item${lead ? ' is-lead' : ''}${src ? '' : ' no-pic'}"><a ${link(n, base)}>${src ? `<div class="ct-pic"><img src="${esc(src)}" alt="" width="${lead ? 600 : 396}" height="${lead ? 338 : 264}"${lead ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"></div>` : ''}<div class="ct-tx"><p class="ct-mt">${day(n.date)}</p><h2 class="ct-tt">${nb(n.title)}${n.out ? outMark : ''}</h2>${lead && n.body ? `<p class="ct-ds">${nb(lede(n.body))}</p>` : ''}${n.src ? `<p class="ct-ds is-src">${esc(n.src)}</p>` : ''}</div></a></li>`; };
  // 사진이 오는 동안 자리 표시, 못 받으면 그 칸을 걷고 글만 둔다. 세로로 긴 사진은 큰 칸에서 잘리지 않게
  const photos = (root) => $$('.ct-pic img', root).forEach((im) => { const li = im.closest('.ct-item'), bad = () => li.classList.add('no-pic'), good = () => { if (li.classList.contains('is-lead') && im.naturalHeight > im.naturalWidth) im.parentElement.classList.add('is-tall'); }; if (im.complete && im.src) { im.naturalWidth ? good() : bad(); } im.addEventListener('error', bad, { once: true }); im.addEventListener('load', good, { once: true }); K.skel(im.parentElement, im); });

  function newsList() {
    const grid = $('#news-grid'), empty = $('#news-empty'); if (!grid || !empty) return;
    const saved = [...grid.children].map((x) => x.cloneNode(true)), pg = pager(grid, '건', 8), n0 = (history.state || {}).ct;
    const sk = (lead) => `<li class="ct-item${lead ? ' is-lead' : ''}"><a><div class="ct-pic"><span class="k-skel"></span></div><div class="ct-tx"><p class="ct-mt"><span class="k-sk-line" style="width:84px"></span></p><div class="ct-tt"><span class="k-sk-line" style="width:${lead ? 92 : 68}%;height:${lead ? 24 : 18}px"></span><span class="k-sk-line${lead ? '' : ' is-2'}" style="width:${lead ? 64 : 52}%;height:${lead ? 24 : 18}px"></span></div>${lead ? '<div class="ct-ds"><span class="k-sk-line"></span><span class="k-sk-line" style="width:80%"></span></div>' : ''}<p class="ct-ds is-src"><span class="k-sk-line" style="width:96px"></span></p></div></a></li>`;
    const put = (nodes) => { grid.replaceChildren(...nodes); grid.classList.remove('ct-sk'); grid.removeAttribute('aria-hidden'); photos(grid); pg.set([...grid.children], n0); };
    let fail = null;
    function load(again) { // 자리 표시는 펼쳐 둔 만큼 그린다(새로 고쳐도 보던 자리에 머물게)
      grid.hidden = false; grid.classList.add('is-on', 'ct-sk'); grid.setAttribute('aria-hidden', 'true'); grid.innerHTML = sk(1) + sk(0).repeat(Math.max(8, n0 || 0) - 1); pg.hide(); empty.hidden = true; if (fail) { fail.remove(); fail = null; }
      loadNews().then((list) => {
        if (!list.length) { grid.replaceChildren(); grid.classList.remove('ct-sk'); grid.hidden = true; empty.hidden = false; return; }
        put(K.frag(list.map((n, i) => newsRow(n, !i, 'view/')).join('')).children); if (again) { K.toast('소식을 새로 불러왔습니다'); const a = $('a', grid); if (a) a.focus({ preventScroll: true }); }
      }).catch(() => {
        const day0 = (grid.dataset.asof || '').split('-').map(Number); put(saved.map((x) => x.cloneNode(true)));
        if (window.KINOYA_PREVIEW) return; // 미리보기에는 소식을 내주는 서버가 없다. 저장해 둔 목록만 보인다
        fail = K.one(`<div class="ct-fail" role="alert"><p>새 소식을 불러오지 못해 ${day0[0]}년 ${day0[1]}월 ${day0[2]}일 기준 목록을 보여 드립니다.</p><button type="button" class="k-btn is-line is-s">다시 불러오기</button></div>`); $('button', fail).onclick = () => load(true); grid.before(fail); if (again) $('button', fail).focus();
      });
    }
    load(false);
  }

  function newsView() {
    const box = $('#news-detail'); if (!box) return;
    const id = new URLSearchParams(location.search).get('id') || '', by = (x) => D.getElementById(x), h1 = by('news-header-title'), sub = by('news-header-sub'), pic = by('news-detail-thumb'), body = by('news-detail-content'), orig = by('news-orig-link'), note = by('news-detail-note'), pn = by('news-detail-nav'), acts = by('news-detail-share'), opt = [pic, note, orig, acts, pn], root = D.documentElement; box.dataset.on = '';
    // 사진 칸의 크기: 줄여 둔 사진은 크기를 알고 있으므로(data-size) 받기 전에 자리를 잡고, 새로 올린 사진은 받은 뒤에 맞춘다
    const SIZE = new Map((box.dataset.size || '').split(' ').filter(Boolean).map((x) => { const [k, w, h] = x.split(/[:x]/); return [k, [w, h]]; })), room = (w, h) => { pic.style.setProperty('--w', w); pic.style.setProperty('--h', h); };
    const ready = () => { root.classList.remove('ct-wait'); pic.classList.remove('k-skel'); box.removeAttribute('aria-busy'); };
    let again = false; const land = () => { if (!again) return; again = false; h1.tabIndex = -1; h1.focus({ preventScroll: true }); }; // 다시 불러오기를 누르면 그 버튼이 없어지므로 초점을 제목으로 옮긴다
    // 줄바꿈 없이 한 덩어리로 올라온 긴 기사는 문장 몇 개씩 문단으로 나눠 보인다(글은 그대로)
    const paras = (t) => { const ps = t.split(/\n+/).map((x) => x.trim()).filter(Boolean); if (ps.length > 1 || t.length < 400) return ps; const out = ['']; for (const x of t.match(/[^.!?]+(?:[.!?]+[”’"']*(?=\s|$)|[.!?]+|$)\s*/g) || [t]) { if (out[out.length - 1].length > 190) out.push(''); out[out.length - 1] += x; } if (out.length > 1 && out[out.length - 1].length < 80) out.splice(-2, 2, out[out.length - 2] + out[out.length - 1]); return out.map((x) => x.trim()); };
    function tell(t, p, list) { // 찾는 소식이 없거나 못 받았을 때
      ready(); box.classList.add('is-none'); body.classList.remove('ct-body'); opt.forEach((x) => { x.hidden = true; }); h1.textContent = t; sub.textContent = p; D.title = t + ' | 우동키노야 뉴스';
      if (list) { body.innerHTML = list.length ? `<h2>최근 소식</h2><ul class="ct-list ct-news">${list.slice(0, 3).map((n) => newsRow(n, false, './').replace(/<(\/?)h2\b/g, '<$1h3')).join('')}</ul>` : ''; photos(body); }
      else { const b = K.one('<button type="button" class="k-btn">다시 불러오기</button>'); b.onclick = () => { again = true; load(); }; body.replaceChildren(b); }
      land();
    }
    function show(n, list) {
      ready(); box.classList.remove('is-none'); body.classList.add('ct-body'); D.title = n.title + ' | 우동키노야 뉴스'; h1.innerHTML = nb(n.title); sub.innerHTML = [day(n.date), esc(n.src)].filter(Boolean).join(' · ');
      const src = photo(n.thumb, true), z = SIZE.get((src.match(/images\/news\/([0-9a-f]{8})-l\.webp$/) || [])[1]); pic.hidden = !src;
      if (src) { const im = new Image(); im.alt = n.title + ' 기사 사진'; im.decoding = 'async'; im.onerror = () => { pic.hidden = true; }; im.onload = () => { if (!z) room(im.naturalWidth, im.naturalHeight); }; room(...(z || [600, 400])); im.src = src; pic.replaceChildren(im); K.skel(pic, im); }
      body.innerHTML = paras(n.body + (n.full || /[.!?…”’"')\]]$/.test(n.body) ? '' : '…')).map((x) => `<p>${nb(x)}</p>`).join(''); note.hidden = n.full || !n.url; acts.hidden = false; if (n.url) { orig.href = n.url; orig.hidden = false; orig.classList.toggle('is-line', n.full); }
      const i = list.indexOf(n), cell = (x, t) => (x ? `<a ${link(x, './')}><small>${t} ${day(x.date)}</small><b>${nb(x.title)}${x.out ? outMark : ''}</b></a>` : ''); pn.innerHTML = cell(list[i + 1], '이전 소식') + cell(list[i - 1], '다음 소식'); pn.hidden = !pn.children.length; land();
    }
    function load() {
      box.setAttribute('aria-busy', 'true'); box.classList.remove('is-none'); opt.forEach((x) => { x.hidden = true; });
      body.classList.add('ct-body'); window.ctWait(); // 자리 표시는 쪽 안의 스크립트가 첫 화면부터 그려 둔 것과 같은 것
      loadNews().then((list) => { const n = list.find((x) => x.id === id); if (n) show(n, list); else tell('찾는 소식이 없습니다', (id ? '주소가 바뀌었거나 내려간 소식입니다.' : '주소에 소식 번호가 없습니다.') + ' 뉴스 목록에서 다시 골라 주세요.', list); }).catch(() => tell('소식을 불러오지 못했습니다', '인터넷 연결을 확인하고 다시 불러와 주세요.'));
    }
    load();
  }

  K.ready(() => { blogList(); lost(); morph(); share(); blogPost(); newsList(); newsView(); });
})();
