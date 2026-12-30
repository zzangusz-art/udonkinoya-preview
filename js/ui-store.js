/* 매장 찾기(/store/)와 매장 페이지 화면 (2026-12-28) — css/ui-store.css, tools/ui/store.mjs 와 함께 쓴다.
 *  목록  이름·주소·역(초성 가능), 지역, 조건으로 거르고 개수를 센다. PC 는 오른쪽에 사진과 영업시간을 미리 보여 준다
 *  창    줄을 누르면 매장 정보가 열린다. 주소가 #store-번호 로 바뀌고 뒤로 가기로 닫힌다. ?q= ?region= 도 읽는다
 *  상세  주소 복사, 메뉴 넘겨 보기, 관리자에서 고친 영업시간 다시 풀어 쓰기
 * 글과 값은 모두 매장 카드(.store-card)에 적힌 것이다. 여기서 새로 만들지 않는다. */
(function () {
  'use strict';
  /* 읽기 시작 — '읽기 끝' 까지는 빌드도 그대로 가져다 쓴다 */
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const flat = (t) => String(t == null ? '' : t).replace(/\s+/g, ' ').trim();
  // 관리자에 저장된 글에는 앞에 그림 글자, 뒤에 화살표가 남아 있을 수 있다
  const bare = (t) => flat(t).replace(/^[\s\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F\u200D]+/u, '').replace(/\s*[→›]$/, '');
  const X = (t) => (t ? `<span class="st-x">${esc(t)}</span>` : ''); // 줄에서는 감추는 부분. 글자는 그대로 남긴다
  function wrapName(raw) { const t = bare(raw), m = t.match(/^(우동키노야 )(.+)$/); return m ? X(m[1]) + esc(m[2]) : esc(t); }
  const wrapNote = (t) => esc(t).replace(/일 최고매출(?= \d)/g, '<span class="st-s">$&</span>'); // 뜻이 끊기는 자리에서 줄이 갈라지지 않게
  // 줄에는 '구 길이름 번지' 까지만
  function wrapAddr(raw) {
    const t = flat(raw), a = (t.match(/^(?:서울특별시|서울|경기도|경기|인천광역시|인천|대구광역시|대구|부산광역시|부산|제주특별자치도|제주도|제주) /) || [''])[0], rest = t.slice(a.length);
    const b = (rest.match(/^.*?(?:로|길|동|리) \d+(?:-\d+)?(?=[, ]|$)/) || [rest])[0];
    return X(a) + esc(b).replace(/\d+-\d+/g, '<span class="st-s">$&</span>') + X(rest.slice(b.length)); // 번지가 줄 끝에서 갈라지지 않게
  }
  // '11:00 ~ 21:00 (BT 15:00~17:00, LO 20:30) · 연중무휴' 를 나눈다. 모르는 모양이면 null(적힌 글을 그대로 보인다)
  function hours(raw) {
    const t = bare(raw), k = t.indexOf(' · '), time = k < 0 ? t : t.slice(0, k), off = k < 0 ? '' : t.slice(k + 3).trim();
    const re = /(?:^|, )(?:(평일|주말) )?(\d{1,2}:\d{2}) ?~ ?(\d{1,2}:\d{2})(?: \(([^)]*)\))?/g, o = { time, off, open: [], stop: [], last: [], more: [] };
    let m, end = 0;
    while ((m = re.exec(time))) {
      if (m.index !== end) return null; end = re.lastIndex; const who = m[1] ? m[1] + ' ' : '';
      o.open.push(who + m[2] + ' ~ ' + m[3]);
      for (const p of (m[4] || '').split(/, ?/).filter(Boolean)) {
        let x;
        if ((x = p.match(/^BT (\d{1,2}:\d{2}) ?~ ?(\d{1,2}:\d{2})$/))) o.stop.push(who + x[1] + ' ~ ' + x[2]);
        else if ((x = p.match(/^LO (\d{1,2}:\d{2})$/))) o.last.push(who + x[1]);
        else if ((x = p.match(/^LO (\d+)분 ?전$/))) o.last.push(who + '영업 종료 ' + x[1] + '분 전');
        else o.more.push(p.replace(/조기마감/, '조기 마감').replace(/^([월화수목금토일](?:\/[월화수목금토일])+) (?=\d)/, (all, d) => d.replace(/\//g, '·') + ' '));
      }
    }
    if (!o.open.length || end !== time.length) return null;
    let x;
    if ((x = off.match(/^매주 ([월화수목금토일])요일 정기휴무$/))) o.rest = ['매주 ' + x[1] + '요일'];
    else if ((x = off.match(/^매주 ([월화수목금토일](?:\/[월화수목금토일])+) 주말 정기휴무(?: \((.+)\))?$/))) o.rest = ['매주 ' + x[1].replace(/\//g, '·') + '요일', x[2]];
    else if ((x = off.match(/^(.+) 휴무일 준수$/))) o.rest = [x[1] + ' 휴무일과 같음'];
    else if ((x = off.match(/^연중무휴(?: \/ (.+)| \((.+)\))?$/))) o.rest = ['연중무휴', x[1] || x[2]];
    else o.rest = [off];
    return o;
  }
  // 목록 줄: 여닫는 시간과 쉬는 날만 보이게 나머지를 감싼다
  function wrapHours(raw) {
    const h = hours(raw); if (!h) return `<span class="st-hr">${esc(bare(raw))}</span>`;
    const time = esc(h.time).replace(/ \([^)]*\)/g, (p) => `<span class="st-x">${p}</span>`).replace(/(?:평일|주말) \d+:\d+ ?~ ?\d+:\d+/g, (p) => `<span class="st-s">${p}</span>`); if (!h.off) return `<span class="st-hr">${time}</span>`;
    let m, off = esc(h.off), mall = '';
    if ((m = h.off.match(/^(매주 )([월화수목금토일]요일 )(정기)(휴무)$/)) || (m = h.off.match(/^(매주 )([월화수목금토일/]+ )(주말 정기)(휴무)(.*)$/))) off = X(m[1]) + esc(m[2]) + X(m[3]) + esc(m[4]) + X(m[5] || '');
    else if ((m = h.off.match(/^(연중무휴)(.+)$/))) off = esc(m[1]) + X(m[2]);
    else if (/ 휴무일 준수$/.test(h.off)) { off = X(h.off); mall = ' is-mall'; } // 짧은 말은 css 가 적는다
    return `<span class="st-hr">${time}</span> ${X('· ')}<span class="st-of${mall}">${off}</span>`; // 빈칸은 남겨 두 글이 붙어 읽히지 않게
  }
  // 풀어 쓴 영업시간 칸
  function timeHTML(raw) {
    const h = hours(raw); if (!h) return '';
    const cell = (t, v, more) => (v.length && v[0] ? `<div><dt>${t}</dt><dd>${v.map(esc).join('<br>')}${more ? `<small>${esc(more)}</small>` : ''}</dd></div>` : '');
    return `<dl class="st-time">${cell('영업시간', h.open, h.more.join(', '))}${cell('쉬는 날', [h.rest[0]], h.rest[1])}${cell('쉬는 시간', h.stop)}${cell('마지막 주문', h.last)}</dl>`;
  }
  /* 읽기 끝 */

  const K = window.KUI, D = document, H = D.documentElement; if (!K) return;
  const wrap = D.querySelector('.st-wrap'), shop = D.querySelector('.st-one');

  /* ── 찾기 말 → 정규식: 띄어쓰기를 가리지 않고, 초성과 아직 다 적지 않은 마지막 글자도 받는다 ── */
  function finder(word, one) {
    const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', END = 'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ';
    const span = (a, b) => `[${String.fromCharCode(a)}-${String.fromCharCode(b)}]`, first = (i) => span(0xAC00 + i * 588, 0xAC00 + i * 588 + 587), cs = [...word];
    if (!one) return new RegExp(K.alt(word).map((w) => finder(w, true)).join('|'), 'i'); // 같은 뜻으로 적는 말도 함께
    return cs.map((c, i) => {
      const n = c.charCodeAt(0), j = CHO.indexOf(c); if (j >= 0) return first(j);
      if (n < 0xAC00 || n > 0xD7A3) return c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); if (i < cs.length - 1) return c;
      const f = (n - 0xAC00) % 28; if (!f) return span(n, n + 27);
      const k = CHO.indexOf(END[f - 1]); return k < 0 ? c : `(?:${c}|${String.fromCharCode(n - f)}\\s*${first(k)})`;
    }).join('\\s*');
  }
  // 창 안의 버튼은 카드 버튼을 옮겨 놓은 것이라, 클릭 집계도 같은 이름으로 남긴다(js/main.js 는 처음 있던 버튼만 센다)
  const tally = (a) => { const e = a.dataset.event, p = { label: a.dataset.label || '' }; if (!e) return; if (window.gtag) window.gtag('event', e, p); if (window.dataLayer) window.dataLayer.push(Object.assign({ event: e }, p)); };
  const copyBtn = () => `<button type="button" class="st-copy">${K.icon('copy')}<span>주소 복사</span></button>`;

  /* 뒤로 가기는 부르자마자 끝나지 않는다. 끝난 뒤에 할 일은 going 에 담아 둔다. 사진 크게 보기와 상담 창은 공통(ui-kit.js)이 맡고, 여기서는 제 주소(#store-번호)를 쓰는 매장 창만 다룬다 */
  let going = null, onBack = () => {};
  addEventListener('popstate', () => { if (going) { const f = going; going = null; requestAnimationFrame(f); } else onBack(); });

  function list() {
    const FEW = 8, bar = wrap.querySelector('.st-bar'), chips = bar.querySelector('.st-chips'), form = bar.querySelector('form'), field = form.elements.q, lists = wrap.querySelector('.st-lists'), state = wrap.querySelector('.st-state');
    const GROUPS = [...wrap.querySelectorAll('.st-region')].map((el) => ({ el, id: el.id, ko: el.dataset.toc.replace(/ 매장$/, ''), box: el.querySelector('.store-list'), h: el.querySelector('.store-group-heading'), chip: chips.querySelector(`[href="#${el.id}"]`), open: false }));
    const all = chips.querySelector('.k-chip'), count = state.querySelector('.st-count'), reset = state.querySelector('.st-reset'), F = [...state.querySelectorAll('[data-f]')];
    const st = { q: '', region: '', park: false, daily: false };
    let rows = [], shown = [], wider = 0; // wider: 지역을 풀면 나올 매장 수

    /* ── 카드 읽기 ── */
    const read = (el, g) => {
      const q = (s) => el.querySelector(s), nameEl = q('h3 [data-cms]') || q('h3 a') || q('h3'), addrEl = q('address'), hrEl = q('[data-cms$=".hours"],.is-hours'), noteEl = q('[data-cms$=".meta"],.is-note'), t = (e) => (e ? bare(e.textContent) : '');
      const d = { el, g, nameEl, addrEl, hrEl, noteEl, full: t(nameEl), addr: t(addrEl), hours: t(hrEl), note: t(noteEl), link: q('h3 a'), img: q('.store-thumb img'), links: [...el.querySelectorAll('.store-actions a')] };
      d.name = d.full.replace(/^우동키노야\s+/, ''); d.park = /주차/.test(d.note); d.daily = /연중무휴/.test(d.hours);
      d.text = [d.full, d.addr, d.note, d.daily ? '연중무휴' : '', g.ko, { 경기: '경기도', 제주: '제주도', 충청: '충청도' }[g.ko] || g.ko + '시'].join(' ');
      if (nameEl && !nameEl.querySelector('.st-x')) nameEl.innerHTML = wrapName(d.full);
      if (addrEl && !addrEl.querySelector('.st-x')) addrEl.innerHTML = wrapAddr(d.addr);
      if (hrEl && !hrEl.querySelector('.st-hr')) hrEl.innerHTML = wrapHours(d.hours);
      const tel = telOf(d); el.classList.toggle('has-tel', !!tel); if (tel) tel.setAttribute('aria-label', `${d.name} 전화하기`); // 휴대폰에서는 줄 오른쪽에 전화 버튼으로 보인다
      return d;
    };
    const scan = () => { rows = GROUPS.flatMap((g) => [...g.box.querySelectorAll('.store-card')].map((el) => read(el, g))); };

    /* ── 거르기 ── */
    const words = (loose) => K.place(flat(st.q), loose).map((w) => finder(w));
    function apply() {
      const find = (l) => rows.filter((d) => l.every((w) => w.test(d.text))); let ws = words(), hit = find(ws); if (!hit.length) hit = find(ws = words(true)); // 그대로 찾아 없으면 말을 나누어 한 번 더
      const here = (d) => !st.region || d.g.id === st.region, pass = (d, skip) => F.every((b) => b.dataset.f === skip || !st[b.dataset.f] || d[b.dataset.f]);
      const base = hit.filter((d) => pass(d)), narrow = st.q || st.park || st.daily; shown = base.filter(here); wider = base.length;
      for (const g of GROUPS) {
        const on = shown.filter((d) => d.g === g), fold = !narrow && !st.region && !g.open && on.length > FEW + 2, n = base.filter((d) => d.g === g).length;
        rows.forEach((d) => { if (d.g !== g) return; const i = on.indexOf(d); if (i < 0) d.el.hidden = true; else if (fold && i >= FEW) d.el.setAttribute('hidden', 'until-found'); else d.el.removeAttribute('hidden'); });
        g.el.hidden = !on.length; g.h.innerHTML = `${esc(g.ko)} <small>${on.length}개 매장</small>`; g.chip.lastElementChild.textContent = n; g.chip.classList.toggle('is-none', !n);
        const long = on.length > FEW + 2 && !narrow && !st.region; if (long && !g.more) more(g);
        if (g.more) { g.more.hidden = !long; g.more.setAttribute('aria-expanded', String(g.open)); g.more.firstChild.textContent = g.open ? `${g.ko} 매장 접기` : `${g.ko} 매장 ${on.length - FEW}곳 더 보기`; }
        g.chip.toggleAttribute('aria-current', false); if (st.region === g.id) g.chip.setAttribute('aria-current', 'true');
      }
      if (st.region) all.removeAttribute('aria-current'); else all.setAttribute('aria-current', 'true'); all.lastElementChild.textContent = base.length;
      F.forEach((b) => { const k = b.dataset.f, n = hit.filter((d) => here(d) && pass(d, k) && d[k]).length; b.setAttribute('aria-pressed', String(st[k])); b.lastElementChild.textContent = n; b.disabled = !n && !st[k]; });
      const g = GROUPS.find((x) => x.id === st.region), word = st.q ? `‘${flat(st.q)}’` : '', of = [g ? g.ko : '', word].filter(Boolean).join(' '), by = F.filter((b) => st[b.dataset.f]).map((b) => b.dataset.name).join(', ');
      // 고른 조건은 옆 버튼에 보이므로 수를 적을 때는 화면낭독기에만 읽어 준다. 조건만 골랐으면 '전체' 도 눈에는 적지 않는다(전체가 12곳인 줄 알게 된다)
      const say = shown.length ? `${by ? (of ? `${esc(of)}<span class="visually-hidden">, ${by}</span> ` : `<span class="visually-hidden">전체, ${by} </span>`) : `${esc(of || '전체')} `}매장 <b>${shown.length}</b>곳` : `${esc([g ? g.ko + '에' : '', word, by].filter(Boolean).join(' '))} 매장이 없습니다`; if (count.innerHTML !== say) count.innerHTML = say;
      reset.hidden = [st.q, st.region, st.park, st.daily].filter(Boolean).length < 2 || !shown.length; // 하나만 골랐으면 그 자리에서 바로 푼다
      wrap.classList.toggle('is-one', !!g); clear.hidden = !st.q; bar.classList.toggle('has-q', !!st.q);
      F[0].parentElement.hidden = !shown.length && !st.park && !st.daily; // 나온 매장이 없으면 거를 것도 없다
      none.hidden = !!shown.length; if (!shown.length) { none.querySelectorAll('.k-btn').forEach((b, i) => b.classList.toggle('is-line', wider ? !!i : !i)); none.querySelector('p').textContent = wider ? `다른 지역에는 ${wider}곳이 있습니다.` : st.q ? '지역, 역, 매장 이름 가운데 하나로 다시 찾아 주세요.' : '조건을 하나씩 풀거나 다른 지역을 골라 보세요.'; none.querySelector('button').textContent = wider ? '모든 지역에서 찾기' : '전체 매장 보기'; none.querySelector('[data-lk-open]').dataset.lkMemo = '매장 찾기 페이지' + (st.q ? ': ' + flat(st.q) : g ? ': ' + g.ko : ''); }
      mark(ws); if (view) peek(shown.includes(view.now) ? view.now : shown[0]);
    }
    // 찾은 글자에 바탕색을 칠한다. 이름과 짧은 주소에 없으면 그 매장의 안내 글을 함께 보인다
    function mark(ws) {
      const rs = [];
      const find = (e, w) => {
        let ok = false, n; if (!e) return ok; const tw = D.createTreeWalker(e, NodeFilter.SHOW_TEXT);
        while ((n = tw.nextNode())) { const m = n.parentElement.className !== 'st-x' && n.data.match(w); if (!m) continue; ok = true; if (window.Highlight) { const r = new Range(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); rs.push(r); } }
        return ok;
      };
      for (const d of shown) {
        let why = false; for (const w of ws) { const a = find(d.nameEl, w), b = find(d.addrEl, w); if (!a && !b && find(d.noteEl, w)) why = true; }
        d.el.classList.toggle('is-why', why);
      }
      if (window.Highlight && CSS.highlights) rs.length ? CSS.highlights.set('st-hit', new window.Highlight(...rs)) : CSS.highlights.delete('st-hit');
    }
    const keep = () => { const p = new URLSearchParams(location.search), g = GROUPS.find((x) => x.id === st.region); st.q ? p.set('q', flat(st.q)) : p.delete('q'); g ? p.set('region', g.ko) : p.delete('region'); const s = p.toString(); history.replaceState(history.state, '', location.pathname + (s ? '?' + s : '') + (/^#store-/.test(location.hash) ? location.hash : '')); };
    // 화면 위에 붙은 찾기 판의 아랫단. 움직이는 중이면 다 움직인 자리로 잰다
    const under = () => { bar.style.transition = 'none'; const y = (parseFloat(getComputedStyle(bar).top) || 0) + bar.offsetHeight; bar.style.transition = ''; return y; };
    // 아래쪽에서 조건을 바꾸거나 접으면 위로 돌아온다. 내려오며 치운 머리는 그대로 둔다(다시 내려오면 판이 밀려 결과를 가리고, 마우스가 있던 자리에서 메뉴가 펼쳐진다)
    const rise = (el, gap) => {
      const y = Math.max(0, scrollY + el.getBoundingClientRect().top - under() - gap); if (scrollY <= y + 8) return;
      if (y > 200 && H.classList.contains('k-down')) addEventListener('scroll', () => requestAnimationFrame(() => H.classList.add('k-down')), { once: true, passive: true });
      scrollTo({ top: y, behavior: 'instant' });
    };
    const home = () => rise(state, 0);
    const change = (o) => { Object.assign(st, o); apply(); keep(); home(); };

    /* ── 없을 때, 더 보기 ── */
    const none = K.one(`<div class="st-none" hidden><p></p><div class="k-btns"><button type="button" class="k-btn is-line">전체 매장 보기</button><a class="k-btn" href="../contact/" data-event="franchise_cta_click" data-label="store_none" data-lk-open>우리 동네 출점 문의</a></div></div>`); lists.append(none);
    none.querySelector('button').onclick = () => { if (wider) { change({ region: '' }); all.focus({ preventScroll: true }); return; } field.value = ''; change({ q: '', region: '', park: false, daily: false }); field.focus({ preventScroll: true }); };
    reset.onclick = () => { field.value = ''; change({ q: '', region: '', park: false, daily: false }); all.focus({ preventScroll: true }); };
    function more(g) {
      g.box.id = g.id + '-list'; g.more = K.one(`<button type="button" class="st-more" aria-expanded="false" aria-controls="${g.box.id}"> ${K.icon('down')}</button>`); g.box.after(g.more);
      g.more.onclick = () => { g.open = !g.open; const next = g.open && shown.filter((d) => d.g === g)[FEW]; apply(); if (next) next.link.focus({ preventScroll: true }); else if (!g.open) rise(g.h, 16); };
      g.box.addEventListener('beforematch', () => { g.open = true; setTimeout(apply); }); // 브라우저의 '페이지에서 찾기' 가 접힌 매장을 찾았을 때
    }
    F.forEach((b) => { b.onclick = () => change({ [b.dataset.f]: !st[b.dataset.f] }); });

    /* ── 찾기 칸 ── */
    form.prepend(K.one(K.icon('search'))); const clear = K.one(`<button type="button" aria-label="적은 말 지우기" hidden>${K.icon('x')}</button>`); form.append(clear);
    clear.onclick = () => { field.value = ''; change({ q: '' }); field.focus({ preventScroll: true }); };
    field.addEventListener('input', () => change({ q: field.value }));
    form.addEventListener('submit', (e) => { e.preventDefault(); if (shown.length === 1) show(shown[0], 'push'); else if (K.fine.matches && shown.length) firstRow().focus(); else field.blur(); });
    field.addEventListener('keydown', (e) => { if (e.isComposing) return; if (e.key === 'ArrowDown' && shown.length) { e.preventDefault(); firstRow().focus(); } });
    const firstRow = () => shown[0].link;
    lists.addEventListener('keydown', (e) => {
      const a = e.target.closest('h3 a'), k = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!a || !k) return; const vis = shown.filter((d) => !d.el.hidden || d.el.hidden === ''), i = vis.findIndex((d) => d.link === a); if (i < 0) return; e.preventDefault();
      const n = vis[i + k]; if (n) n.link.focus(); else if (k < 0) { field.focus(); }
    });

    /* ── 지역 이름 줄: 고르면 그 지역만. 내려가면 화면 위에 붙고, 휴대폰은 찾기 칸 대신 돋보기 버튼이 나온다 ── */
    chips.addEventListener('click', (e) => { const a = e.target.closest('.k-chip'); if (!a || e.metaKey || e.ctrlKey) return; e.preventDefault(); e.stopPropagation(); const g = GROUPS.find((x) => x.chip === a), id = g ? g.id : ''; change({ region: st.region === id ? '' : id }); center(a); });
    const row = chips, center = (a) => { if (row.scrollWidth > row.clientWidth + 4) row.scrollTo({ left: a.offsetLeft - (row.clientWidth - a.offsetWidth) / 2, behavior: K.calm.matches ? 'auto' : 'smooth' }); };
    K.ink(chips, { on: '[aria-current="true"]' }); K.scroller(chips); H.classList.add('k-jump');
    const again = K.one(`<button type="button" class="st-again" aria-label="매장 찾기 칸 열기">${K.icon('search')}</button>`); bar.querySelector('.st-panel').append(again);
    again.onclick = () => { bar.classList.add('is-find'); field.focus({ preventScroll: true }); };
    form.addEventListener('focusout', (e) => { if (!form.contains(e.relatedTarget)) bar.classList.remove('is-find'); });
    const mk = wrap.querySelector('.st-mark'); let raf = 0;
    const look = () => { raf = 0; const on = bar.getBoundingClientRect().top - parseFloat(getComputedStyle(bar).marginTop) > mk.getBoundingClientRect().top + 3; if (bar.classList.contains('is-stuck') !== on) { bar.classList.toggle('is-stuck', on); if (!on) bar.classList.remove('is-find'); } };
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(look); if (view) { clearTimeout(view.s); view.s = setTimeout(follow, 140); } }, { passive: true }); look();

    /* ── PC: 가리킨 줄의 사진과 영업시간을 오른쪽에. 화면낭독기는 줄에서 같은 정보를 읽으므로 이 칸은 건너뛴다 ── */
    let view = null; const wide = matchMedia('(min-width:1200px) and (hover:hover)');
    function side() {
      if (!wide.matches || view) return;
      const el = K.one('<aside class="st-view" aria-hidden="true"><div class="st-view-p"></div><div class="st-view-t"></div></aside>'); wrap.querySelector('.st-grid').append(el); view = { el, pic: el.firstChild, txt: el.lastChild, now: null, t: 0 };
      el.addEventListener('click', () => { if (view.now && !String(getSelection())) show(view.now, 'push'); });
      GROUPS.forEach((g) => K.ink(g.box, { on: '.is-seen' }));
      lists.addEventListener('pointerover', (e) => { if (e.pointerType !== 'mouse') return; const c = e.target.closest('.store-card'), d = c && rows.find((x) => x.el === c); clearTimeout(view.t); if (d && d !== view.now) view.t = setTimeout(() => peek(d), 70); });
      lists.addEventListener('focusin', (e) => { const d = rows.find((x) => x.link === e.target); if (d) peek(d); });
      if (shown.length) peek(shown[0]);
    }
    function peek(d) {
      if (!view || !wide.matches) return; view.el.classList.toggle('is-none', !d); if (!d || d === view.now) return;
      if (view.now) view.now.el.classList.remove('is-seen'); view.now = d; d.el.classList.add('is-seen');
      const src = d.img && d.img.getAttribute('src'), old = view.pic.lastElementChild;
      if (src) { const im = Object.assign(new Image(), { alt: '', decoding: 'async' }); if (tall(d)) im.className = 'is-tall'; im.src = src; const done = () => { if (view.now !== d) { im.remove(); return; } im.classList.add('is-in'); view.pic.classList.remove('k-skel', 'k-noimg'); setTimeout(() => { while (view.pic.firstElementChild !== im && view.pic.contains(im)) view.pic.firstElementChild.remove(); }, 260); };
        view.pic.append(im); if (im.complete && im.naturalWidth) done(); else { const w = setTimeout(() => { if (view.now === d && !im.classList.contains('is-in')) { if (old) old.classList.remove('is-in'); view.pic.classList.add('k-skel'); } }, 120); im.onload = () => { clearTimeout(w); requestAnimationFrame(done); }; im.onerror = () => { clearTimeout(w); im.remove(); if (view.now === d) { view.pic.classList.remove('k-skel'); view.pic.classList.add('k-noimg'); } }; } }
      else { view.pic.replaceChildren(); view.pic.classList.add('k-noimg'); }
      view.txt.innerHTML = `<b class="st-view-n">${esc(d.name)}</b>${facts(d)}`;
    }
    // 줄을 가리키지 않고 내려가면 미리보기만 옛 매장에 남는다. 그 줄이 화면을 벗어났으면 지금 보이는 첫 줄로 바꾼다
    function follow() {
      if (!view || !view.now || !wide.matches || dlg) return; const top = bar.getBoundingClientRect().bottom, seen = (d) => { const r = d.el.getBoundingClientRect(); return r.height > 20 && r.top >= top - 4 && r.bottom <= innerHeight; };
      const r = view.now.el.getBoundingClientRect(); if (r.height > 20 && r.bottom > top + 12 && r.top < innerHeight - 12) return; const d = shown.find(seen); if (d) peek(d);
    }
    const tall = (d) => d.img && +d.img.getAttribute('height') > +d.img.getAttribute('width');
    const line = (k, v) => (v ? `<div><dt>${k}</dt><dd>${v}</dd></div>` : ''), telOf = (d) => d.links.find((a) => /^tel:/.test(a.getAttribute('href')));
    const facts = (d, adr) => { const t = timeHTML(d.hours), tel = telOf(d); return `${t}<dl class="k-rows st-rows">${t ? '' : line('영업시간', esc(d.hours))}${adr || line('주소', esc(d.addr))}${line('전화', tel ? esc(tel.getAttribute('href').slice(4)) : '')}${line('위치와 특징', wrapNote(d.note))}</dl>`; };

    /* ── 매장 창 ── */
    let dlg = null, cur = null, mine = false, quiet = false;
    const byHash = () => rows.find((d) => '#' + d.el.id === location.hash);
    const around = () => (shown.includes(cur) ? shown : rows);
    function show(d, how) {
      if (going) { going = () => show(d, how); return; } if (dlg && (d === cur || dlg.el.classList.contains('is-out'))) return; // 뒤로 가는 중이나 닫히는 중에 또 누르거나 같은 줄을 거듭 눌러도 기록이 쌓이지 않게
      const dir = cur && dlg ? Math.sign(around().indexOf(d) - around().indexOf(cur)) : 0; cur = d;
      if (!dlg) {
        dlg = K.dialog({ url: true, kind: 'drawer', title: d.name, cls: 'st-dlg', body: '', foot: '<a class="k-btn is-line">매장 페이지</a>', onClose: closed });
        const x = dlg.el.querySelector('.k-x'), step = K.one(`<span class="st-step"><button type="button" class="k-x" data-step="-1" aria-label="이전 매장">${K.icon('left')}</button><button type="button" class="k-x" data-step="1" aria-label="다음 매장">${K.icon('right')}</button></span>`); x.before(step); dlg.el.querySelector('.k-dlg-t').setAttribute('aria-live', 'polite');
        // 이전·다음 버튼은 닫기 버튼과 모양만 같다. 창이 닫히지 않게 먼저 받는다
        step.addEventListener('click', (e) => { const b = e.target.closest('[data-step]'); e.stopPropagation(); if (b) go(+b.dataset.step); });
        dlg.el.addEventListener('keydown', (e) => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k && !e.altKey && !e.metaKey && !e.ctrlKey) { e.preventDefault(); go(k); } });
        dlg.el.addEventListener('click', (e) => { const c = e.target.closest('.st-copy'), a = e.target.closest('a'); if (c) K.copy(cur.addr, `${cur.name} 주소를 복사했습니다`); if (a) tally(a); });
        const t0 = performance.now(); dlg.el.addEventListener('click', (e) => { if (performance.now() - t0 < 400) { e.preventDefault(); e.stopImmediatePropagation(); } }, true); // 줄을 두 번 누르면 둘째 누름이 창 밖이나 막 올라온 지도 버튼에 닿는다. 잠깐 받지 않는다
        fill(d); dlg.open();
      } else { refill(d); if (dir && !K.calm.matches) dlg.body.animate([{ opacity: 0, transform: `translateX(${dir * 16}px)` }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.22,1,.36,1)' }); }
      if (how === 'push') { history.pushState({ st: 1 }, '', '#' + d.el.id); mine = true; } else if (how === 'step') history.replaceState(history.state, '', '#' + d.el.id);
    }
    function go(n) { const l = around(), i = l.indexOf(cur) + n; if (l[i]) show(l[i], 'step'); }
    function fill(d) {
      const l = around(), i = l.indexOf(d), page = d.link && d.link.getAttribute('href').replace(/^#.*/, ''), tel = telOf(d), src = d.img && d.img.getAttribute('src');
      const maps = [['naver', '네이버 지도'], ['kakao', '카카오맵'], ['google', '구글 지도'], ['tmap', '티맵']].map(([k, t]) => [t, d.links.find((a) => new RegExp(`^https?://[^/]*${k}\\.`).test(a.getAttribute('href')))]).filter((x) => x[1]);
      const copy = (a, cls, t) => { const b = a.cloneNode(false); b.className = cls; b.textContent = t; return b; };
      dlg.title(d.name); dlg.body.scrollTop = 0;
      dlg.set('.k-dlg-b', `${src ? `<button type="button" class="k-shot st-pic${tall(d) ? ' is-tall' : ''}" data-cap="${esc(d.full)}"><img alt="${esc(d.img.alt)}" decoding="async"></button>` : ''}${facts(d, `<div class="st-adr"><dt>주소와 길찾기</dt><dd>${esc(d.addr)}${copyBtn()}<span class="st-maps" role="group" aria-label="길찾기"></span></dd></div>`)}`);
      if (src) { const b = dlg.body.querySelector('.st-pic'), im = b.firstChild; im.src = src; queueMicrotask(() => K.skel(b, im)); } // 창은 화면에 붙이기 전에 채운다. 그때는 사진 받기가 시작되지 않아 못 받은 사진으로 보이므로, 붙은 뒤에 맡긴다
      dlg.body.querySelector('.st-maps').append(...maps.map(([t, a]) => copy(a, 'k-chip', t)));
      const f = dlg.el.querySelector('.k-dlg-f'), pg = page ? K.one(`<a class="k-btn is-line" href="${esc(page)}">매장 페이지</a>`) : null; f.replaceChildren(...[pg, tel && copy(tel, 'k-btn', '전화하기')].filter(Boolean));
      dlg.el.querySelectorAll('[data-step]').forEach((b) => { b.disabled = !l[i + +b.dataset.step]; });
      if (view) peek(d);
    }
    // 내용이 바뀌면 누르고 있던 자리도 사라진다. 같은 이름의 버튼으로, 없으면 창으로 초점을 옮긴다
    function refill(d) {
      const f = D.activeElement, t = dlg.el.contains(f) ? f.textContent.trim() : null; fill(d); const now = D.activeElement;
      if (t === null || (dlg.el.contains(now) && !now.disabled)) return;
      const next = [...dlg.el.querySelectorAll('a[href],button:not(:disabled)')], same = f.dataset.step ? next.find((e) => e.dataset.step) : t && next.find((e) => e.textContent.trim() === t); (same || dlg.el.querySelector('.k-dlg-in')).focus({ preventScroll: true });
    }
    function closed() {
      const d = cur; dlg = null; cur = null; const back = () => { const r = d.el.getBoundingClientRect(); if (d.link && !d.el.hidden) d.link.focus({ preventScroll: true }); if (r.height && (r.top < under() || r.bottom > innerHeight - 90)) d.el.scrollIntoView({ block: 'center', behavior: 'instant' }); };
      const was = mine; mine = false;
      if (quiet) { quiet = false; const n = byHash(); if (n) show(n, 'url'); else requestAnimationFrame(back); } else if (was) { going = back; history.back(); } else { history.replaceState(null, '', location.pathname + location.search); back(); }
    }
    lists.addEventListener('click', (e) => { const a = e.target.closest('h3 a'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; const d = rows.find((x) => x.link === a); if (!d) return; e.preventDefault(); show(d, 'push'); });
    onBack = () => { const d = byHash(); if (d) { if (d !== cur) show(d, 'url'); mine = !!(history.state && history.state.st); } else if (dlg) { quiet = true; dlg.close(); } };

    /* ── 시작: 주소에 적힌 조건대로 ── */
    const p = new URLSearchParams(location.search), r = flat(p.get('region')), g0 = GROUPS.find((g) => g.ko === r || g.id === r);
    st.q = flat(p.get('q')).slice(0, 30); st.region = g0 ? g0.id : ''; field.value = st.q;
    scan(); apply(); wrap.classList.add('is-on'); side(); wide.addEventListener('change', side); if (g0) center(g0.chip);
    const enter = () => { const d = byHash(); if (!d) return; if (d.el.hidden) { d.g.open = true; if (!shown.includes(d)) { field.value = ''; Object.assign(st, { q: '', region: '', park: false, daily: false }); } apply(); } d.el.scrollIntoView({ block: 'center', behavior: 'instant' }); show(d, 'url'); mine = !!(history.state && history.state.st); };
    enter();
    const again2 = () => { scan(); apply(); if (dlg && cur) { const d = rows.find((x) => x.el === cur.el); if (d) { cur = d; refill(d); } } if (view && view.now) { const n = rows.find((x) => x.el === view.now.el); view.now = null; peek(n); } };
    ['kinoya:cms-cached', 'kinoya:cms-ready', 'kinoya:stores-added'].forEach((n) => D.addEventListener(n, again2)); // 관리자에서 고친 값이 들어온 뒤 한 번 더 읽는다
  }

  function detail(card) {
    // 스크립트보다 먼저 실패한 사진은 실패를 알리는 신호가 이미 지나가 자리 표시가 걷히지 않는다. 한 번 더 알린다
    addEventListener('load', () => card.querySelectorAll('.k-skel > img').forEach((im) => { if (im.complete && !im.naturalWidth) im.dispatchEvent(new Event('error')); }));
    const ad = card.querySelector('address'), name = flat((card.querySelector('h3') || {}).textContent).replace(/^우동키노야\s+/, '');
    if (ad) { const b = K.one(copyBtn()); ad.after(b); b.onclick = () => K.copy(flat(ad.textContent), `${name} 주소를 복사했습니다`); }
    const dish = D.querySelector('.st-dish'), near = D.querySelector('.st-near');
    if (dish) { K.rail(dish, { track: '.st-dish-l', label: '메뉴 사진', head: dish.querySelector('.k-h'), sec: () => K.num('menu.autoslide.seconds', 4) }); dish.querySelectorAll('.k-photo').forEach((p) => K.skel(p, p.firstElementChild)); }
    // 관리자에서 고친 값은 적힌 그대로 들어온다. 풀어 쓴 칸과 짧게 적은 줄을 거기에 맞춘다
    const again = () => {
      const row = card.querySelector('.st-raw'), old = card.querySelector('.st-time');
      if (row) { const h = timeHTML(row.querySelector('dd').textContent), n = h && K.one(h); if (n && old) { if (n.textContent !== old.textContent) old.replaceWith(n); } else if (n) row.parentElement.before(n); else if (old) old.remove(); row.hidden = !!n; }
      if (near) near.querySelectorAll('[data-cms]').forEach((e) => { const w = { name: wrapName, addr: wrapAddr, hours: wrapHours }[e.dataset.cms.split('.').pop()]; if (w && !e.querySelector('.st-x,.st-hr')) e.innerHTML = w(e.textContent); });
      D.querySelectorAll('.page-header p a,.st-lead a').forEach((a) => { if (/\s*→$/.test(a.textContent)) a.textContent = a.textContent.replace(/\s*→$/, ''); });
    };
    ['kinoya:cms-cached', 'kinoya:cms-ready'].forEach((n) => D.addEventListener(n, again));
  }

  if (wrap) list(); else if (shop) detail(shop);
})();
