/* 홈페이지 안에서 찾기(2026-12-28). js/ui-kit.js 가 처음 열 때 받는다.
   찾는 목록은 빌드가 만드는 search.json(매장 이름·주소, 메뉴 이름·설명, 창업 안내와 질문, 글 제목)이다.
   가격과 영업시간은 관리자에서 바뀔 수 있어 목록에 담지 않는다. 적은 말은 밖으로 보내지 않는다. */
(function () {
  'use strict';
  const K = window.KUI; if (!K || K.openSearch) return;
  const url = (p) => new URL(p, K.base).href, TEL = '1551-8748';
  const GROUPS = [['g', '바로가기', 'right', () => ''], ['s', '매장', 'pin', (q) => 'store/?q=' + encodeURIComponent(q)], ['m', '메뉴', 'bowl', () => 'menu/'], ['f', '창업안내', 'info', () => 'franchise/faq/'], ['p', '창업 가이드 글', 'list', (q) => 'blog/?q=' + encodeURIComponent(q)]];
  const FIRST = [['매장 찾기', '전국 매장의 위치와 영업시간', 'store/', 'pin'], ['메뉴와 가격', '붓카케, 카케, 마제우동과 덮밥', 'menu/', 'bowl'], ['창업비용', '모델별 포함 항목과 별도 비용', 'franchise/cost/', 'info'], ['창업 FAQ', '비용, 매출, 운영에 대한 질문과 답', 'franchise/faq/', 'info'], ['창업 상담 신청', '연락처를 남겨 주시면 본사가 연락드립니다', 'contact/', 'phone']];
  const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  const flat = (s) => String(s || '').toLowerCase().replace(/[\s·()~,.\-–]/g, '');
  const cho = (s) => [...s].map((c) => { const n = c.charCodeAt(0) - 0xAC00; return n >= 0 && n < 11172 ? CHO[Math.floor(n / 588)] : c; }).join('');
  let data = null, wait = null, dl = null, at = -1, last = null;

  const load = () => wait || (wait = K.json(url('search.json')).then((j) => {
    data = {}; for (const [k] of GROUPS) data[k] = (j[k] || []).map(([t, d, u, x]) => ({ t, d, u, a: flat(t), b: k === 'g' ? '' : flat(d), x: flat(x), c: cho(flat(t)) }));
  }).catch((e) => { wait = null; throw e; }));

  // 붙여 쓴 '유부우동' 은 두 낱말로 나누어 한 번 더 찾는다
  const TAIL = /^(.{2,}?)(우동|소바|돈카츠|돈까스|돈가스|카츠|덮밥|정식|세트|창업|비용|가격|메뉴)$/, DULL = /^(우동키노야|키노야|추천|맛집)$/;
  const inc = (t, w) => (w.startsWith('카케') ? t.replace(/붓카케/g, '붓') : w.startsWith('부카케') ? t.replace(/유부카케/g, '유부') : t).includes(w); // '카케우동' 으로 붓카케우동이, '부카케' 로 유부 카케우동이 나오지 않게
  const X = { g: 56, s: 12, f: 50 }; // '더 찾을 말' 의 무게. 바로가기는 골라 적은 말이라 이름처럼, 매장은 안내 글이라 가볍게 본다
  function find(q) {
    const f = flat(q), onlyCho = /^[ㄱ-ㅎ]+$/.test(f), raw = q.trim().split(/\s+/).filter((w) => flat(w)), same = K.alt(q).map(flat), out = {}, alts = (l) => l.map((w) => K.alt(w).map(flat));
    const cut = raw.flatMap((w) => { const m = w.match(TAIL); return m ? [m[1], m[2]] : [w]; }).filter((w) => !DULL.test(w)), sets = [alts(raw), alts(cut)], shop = [alts(K.place(q)), alts(K.place(q, true))];
    for (const [k] of GROUPS) {
      const has = (o, l, at) => l.length && l.every((w) => w.some((x) => inc(o.a, x) || inc(o.b, x) || (!at && inc(o.x, x)))), [one, two] = k === 's' ? shop : k === 'f' ? [sets[0], alts(cut.filter((w) => !/^우동집?$/.test(w)))] : sets;
      const l = data[k].map((o) => {
        let n = 0; if (k === 'g' && (f === '우동' || f === 'ㅇㄷ')) return [0, o]; // '우동키노야 사람들' 이 메뉴보다 먼저 나오지 않게
        if (onlyCho) n = o.c.startsWith(f) ? (k === 'p' || /\?$/.test(o.t) ? 45 : 60) : o.c.includes(f) ? 40 : 0; // 질문과 글은 제목이 문장이라, 첫 글자가 맞아도 매장·메뉴·페이지 이름보다 앞에 두지 않는다
        else {
          same.forEach((f, i) => { n = Math.max(n, (o.a === f ? 100 : o.a.startsWith(f) ? 80 : inc(o.a, f) ? 60 : inc(o.b, f) ? 30 : inc(o.x, f) ? X[k] || 30 : 0) - (i ? 5 : 0)); }); // 적은 그대로 맞는 것이 먼저, 같은 뜻의 말은 그다음
          if (!n && k === 's' && has(o, one, 1)) n = 55 + (o.a.startsWith(one[0][0]) ? 3 : 0); // '부산 우동' 처럼 지역을 적었으면 매장이 글보다 먼저
          if (!n && k === 'f' && has(o, two, 1)) n = 52; // '우동 창업' 은 창업안내가 먼저
          if (!n) n = has(o, one) ? (k === 's' ? 12 : 25) : has(o, two) ? (k === 's' && !has(o, two, 1) ? 12 : 20) : 0;
        }
        return [n, o];
      }).filter((x) => x[0]).sort((a, b) => b[0] - a[0]);
      out[k] = l.map((x) => x[1]); out[k].top = !l.length ? 0 : l[0][0] >= 50 ? 2 : l[0][0] >= 20 ? 1 : 0; // 이름이 맞은 묶음을 위에, 안내 글에만 있는 말로 찾은 매장은 아래에
    }
    out.marks = [q.trim(), ...K.alt(q), ...[...raw, ...cut, ...K.place(q, true)].flatMap((w) => [w, ...K.alt(w)])].filter((w) => w.length > 1); // 찾은 글자에 색을 입힐 말. 긴 것부터
    return out;
  }
  const hit = (t, ws) => { const q = ws && ws.find((x) => t.toLowerCase().includes(x.toLowerCase())), i = q ? t.toLowerCase().indexOf(q.toLowerCase()) : -1; return i < 0 ? K.esc(t) : K.esc(t.slice(0, i)) + '<mark>' + K.esc(t.slice(i, i + q.length)) + '</mark>' + K.esc(t.slice(i + q.length)); };
  let n = 0;
  const row = (t, d, u, ic, q) => `<a class="ks-r" role="option" aria-selected="false" id="ks-${n++}" href="${K.esc(url(u))}">${K.icon(ic)}<b>${hit(t, q)}</b>${d ? `<span>${K.esc(d)}</span>` : ''}</a>`;

  function paint() {
    const box = dl.body.querySelector('.ks-out'), input = dl.body.querySelector('input'), q = input.value.trim(); n = 0; at = -1; input.removeAttribute('aria-activedescendant');
    if (q === last && data) return; last = data ? q : null;
    const often = () => '<p class="ks-g">자주 찾는 곳</p>' + FIRST.map((x) => row(x[0], x[1], x[2], x[3])).join('');
    if (!q) { box.innerHTML = often(); return; }
    if (!data) { box.innerHTML = '<p class="ks-g" role="status">찾는 중입니다</p>' + '<div class="ks-r" aria-hidden="true"><span class="k-sk-line k-skel" style="grid-row:1/3;width:24px;height:24px"></span><b class="k-sk-line k-skel" style="width:42%"></b><span class="k-sk-line k-skel" style="width:70%;margin-top:8px"></span></div>'.repeat(4); load().then(paint, () => { box.innerHTML = `<p class="ks-no">찾는 목록을 불러오지 못했습니다. <a class="k-link" href="${K.esc(url('store/'))}">매장 찾기로 가기</a></p>`; }); return; }
    const r = find(q), total = GROUPS.reduce((s, [k]) => s + r[k].length, 0);
    box.innerHTML = total ? GROUPS.filter(([k]) => r[k].length).sort((a, b) => r[b[0]].top - r[a[0]].top).map(([k, name, ic, all]) => `<div role="group" aria-label="${name}"><p class="ks-g">${name}${k === 'g' ? '' : ' ' + r[k].length}</p>${r[k].slice(0, k === 'g' ? 8 : 4).map((o) => row(o.t, o.d, o.u, ic, r.marks)).join('')}${k !== 'g' && r[k].length > 4 ? row(`${name} ${r[k].length}건 모두 보기`, '', all(q), 'right') : ''}</div>`).join('')
      : `<p class="ks-no"><b>‘${K.esc(q)}’</b>에 맞는 내용이 없습니다.<br>다른 말로 찾아보시거나 대표번호 <a class="nb" href="tel:${TEL}" data-label="search">${TEL}</a>로 물어보세요.</p>` + often();
    if (total) mark(0); box.scrollTop = 0;
  }
  function mark(i) {
    const rs = [...dl.body.querySelectorAll('a.ks-r')], input = dl.body.querySelector('input'); if (!rs.length) return; at = (i + rs.length) % rs.length;
    rs.forEach((r, k) => { r.classList.toggle('is-on', k === at); r.setAttribute('aria-selected', String(k === at)); }); input.setAttribute('aria-activedescendant', rs[at].id); rs[at].scrollIntoView({ block: 'nearest' });
  }

  K.openSearch = function (q) {
    if (dl && dl.el.open) return;
    if (!dl) {
      dl = K.dialog({ kind: 'search', keep: true, label: '홈페이지 안에서 찾기', body: `<form class="ks-in" role="search">${K.icon('search')}<input type="search" name="q" role="combobox" aria-expanded="true" aria-controls="ks-out" aria-autocomplete="list" aria-label="매장, 메뉴, 창업안내 찾기" placeholder="지역, 메뉴, 창업비용" autocomplete="off" enterkeyhint="search" maxlength="40"></form><div class="ks-out" id="ks-out" role="listbox" aria-label="찾은 내용"></div><div class="ks-key" aria-hidden="true"><span><kbd>↑</kbd><kbd>↓</kbd>고르기</span><span><kbd>Enter</kbd>열기</span><span><kbd>Esc</kbd>닫기</span></div>` });
      const input = dl.body.querySelector('input');
      input.addEventListener('input', paint);
      input.addEventListener('keydown', (e) => {
        if (e.isComposing) return;
        if (e.key === 'ArrowDown') { e.preventDefault(); mark(at + 1); } else if (e.key === 'ArrowUp') { e.preventDefault(); mark(at - 1); }
        else if (e.key === 'Escape' && input.value) { e.preventDefault(); e.stopPropagation(); input.value = ''; paint(); }
      });
      dl.body.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); e.stopImmediatePropagation(); const r = dl.body.querySelector('a.ks-r.is-on'); if (r) r.click(); });
      dl.body.addEventListener('pointermove', (e) => { const r = e.target.closest('a.ks-r'); if (r && !r.classList.contains('is-on')) mark([...dl.body.querySelectorAll('a.ks-r')].indexOf(r)); });
      dl.body.addEventListener('click', (e) => { if (e.target.closest('a[href]')) dl.close(); });
    }
    const input = dl.body.querySelector('input'); input.value = q || ''; last = null; dl.open(); paint(); input.focus({ preventScroll: true }); load().then(() => { if (input.value.trim()) paint(); }, () => {});
  };
})();
