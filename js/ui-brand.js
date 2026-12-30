/* 브랜드스토리 · 키노야의 신념과 경쟁력 · 우동키노야 사람들 화면. 공통 도구는 js/ui-kit.js(window.KUI) 를 쓴다.
 * 글과 사진은 HTML 에 있고, 여기서는 스크롤에 맞춰 사진을 바꾸고 긴 글과 인물 소개를 여닫는다. */
(function () {
  'use strict';
  const K = window.KUI, D = document; if (!K) return;

  /* ── 면이 만들어지는 네 단계 ── */
  function noodle(walk) {
    const stage = D.querySelector('.nd-stage'), shots = [...stage.querySelectorAll('.nd-shot')], steps = [...walk.querySelectorAll('.nd-step')];
    const scales = [...walk.querySelectorAll('.nd-scale')], wide = matchMedia('(min-width: 961px)'), side = matchMedia('(min-width: 961px), (min-width: 600px) and (max-height: 500px)'); // side: 사진이 글 옆에 서는 화면
    const line = (cls) => K.one(`<svg class="nd-line ${cls}" aria-hidden="true" focusable="false"><path class="is-bed"/><path class="is-ink"/></svg>`);
    const down = line('is-down'), flat = line('is-flat'); walk.prepend(down); stage.append(flat);
    const put = (svg, d) => svg.querySelectorAll('path').forEach((p) => p.setAttribute('d', d));
    let top0 = 0, raf = 0, now = -1;
    // 단계 이름 높이마다 글 쪽으로 다가오고, 그 사이에는 사진 쪽으로 물러나는 물결
    function draw() {
      if (wide.matches) {
        const w = down.clientWidth, h = walk.offsetHeight, box = walk.getBoundingClientRect(), xr = w - 28, xl = [.24, .36, .26, .16].map((v) => v * w);
        const ys = steps.map((s) => { const r = s.querySelector('h3').getBoundingClientRect(); return r.top + r.height / 2 - box.top; }); top0 = ys[0];
        let d = `M${xr} ${ys[0]}`;
        ys.forEach((y, i) => {
          const end = i === ys.length - 1, y2 = end ? h - 40 : ys[i + 1], m = end ? y2 : (y + y2) / 2, k = (m - y) * .52;
          d += `C${xr} ${y + k} ${xl[i]} ${m - k} ${xl[i]} ${m}`; if (!end) d += `C${xl[i]} ${m + k} ${xr} ${y2 - k} ${xr} ${y2}`;
          else d += `c0 30 44 34 46 6c1-20-26-24-28-6c-1 12 14 15 16 5`; // 그릇에 담기듯 끝을 말아 둔다
        });
        put(down, d);
      } else {
        const w = stage.clientWidth, n = Math.max(6, Math.round(w / 58)), s = w / n; let d = 'M0 9';
        for (let i = 0; i < n; i++) d += `q${s / 2} ${i % 2 ? 7 : -7} ${s} 0`;
        put(flat, d);
      }
    }
    function run() {
      raf = 0; const vh = innerHeight, r = walk.getBoundingClientRect(); if (r.bottom < -200 || r.top > vh * 1.5) { if (now >= 0) return; }
      const hold = side.matches ? 0 : stage.offsetHeight, read = side.matches ? vh * .6 : hold + (vh - hold) * .4;
      let at = 0; steps.forEach((s, i) => { if (s.getBoundingClientRect().top <= read) at = i; });
      if (at !== now) { now = at; shots.forEach((f, i) => f.classList.toggle('is-on', i <= at)); }
      const calm = K.calm.matches, part = (y) => Math.max(0, Math.min(1, y));
      down.style.setProperty('--tip', calm ? '100%' : Math.max(top0, read - r.top) + 'px');
      flat.style.setProperty('--p', calm ? 1 : part((read - r.top) / r.height).toFixed(4));
      scales.forEach((s) => { const b = s.getBoundingClientRect(); s.style.setProperty('--p', calm ? 1 : part((vh * .92 - b.top) / (vh * .92 - read + 40)).toFixed(4)); });
    }
    const ask = () => { if (!raf) raf = requestAnimationFrame(run); }, redo = () => { draw(); ask(); };
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', redo); wide.addEventListener('change', redo); K.calm.addEventListener('change', ask);
    new ResizeObserver(redo).observe(walk); if (D.fonts && D.fonts.ready) D.fonts.ready.then(redo); redo();
  }

  /* ── 긴 이야기: 세 번째 문단 뒤를 접어 두고 '이어서 읽기'로 편다. 브라우저의 '페이지에서 찾기'로도 열린다 ── */
  function more(box) {
    const btn = K.one(`<button type="button" class="k-link br-more-b" aria-expanded="false" aria-controls="${box.id}">이어서 읽기</button>`); let open = false;
    const rest = () => { let n = 0; const all = [...box.children], i = all.findIndex((e) => e.localName === 'p' && ++n > 2); return i < 0 ? [] : all.slice(i); };
    const set = () => { const r = rest(); r.forEach((e) => (open ? e.removeAttribute('hidden') : e.setAttribute('hidden', 'until-found'))); btn.hidden = !r.length; btn.setAttribute('aria-expanded', String(open)); btn.firstChild.data = open ? '접기' : '이어서 읽기'; };
    const turn = (to, quiet) => {
      if (to === open) return; const h0 = box.offsetHeight, y0 = btn.getBoundingClientRect().top; open = to; set(); try { history.replaceState({ ...(history.state || {}), brMore: to }, ''); } catch (e) {}
      if (!to) { scrollBy({ top: btn.getBoundingClientRect().top - y0, behavior: 'instant' }); return; } // 접어도 버튼이 눈앞에 그대로 있게
      if (quiet || K.calm.matches || !box.animate) return;
      box.animate([{ height: h0 + 'px', overflow: 'clip' }, { height: box.offsetHeight + 'px', overflow: 'clip' }], { duration: 320, easing: 'cubic-bezier(.22,1,.36,1)' });
    };
    btn.addEventListener('click', () => turn(!open)); box.addEventListener('beforematch', () => turn(true, true));
    open = !!(history.state && history.state.brMore); // 새로 고치거나 뒤로 와도 펼친 채로
    box.after(btn); set(); box.dataset.on = ''; D.addEventListener('kinoya:cms-ready', set); // 관리자에서 고친 글로 바뀐 뒤에도 같은 자리에서 접는다
  }

  /* ── 우동키노야 사람들: 누르면 큰 사진과 소개. 분야 버튼, 화살표, 사진 밀기로 다른 사람을 본다 ── */
  function people(cards) {
    const get = (c, s) => { const e = c.querySelector(s); return e ? e.textContent.trim() : ''; };
    const pic = (c) => { const i = c.querySelector('img'); return i && !i.hidden && i.getAttribute('src') ? i.src : ''; };
    let at = 0, win = null;
    function show(i, first) {
      const dir = i < at ? -1 : 1; at = (i + cards.length) % cards.length;
      const c = cards[at], box = win.body.querySelector('.pp-v-p'), name = get(c, 'h4'), src = pic(c), calm = K.calm.matches || first;
      win.el.setAttribute('aria-label', name + ' 소개');
      win.body.querySelectorAll('.pp-pick button').forEach((b, n) => b.setAttribute('aria-current', String(n === at)));
      const text = win.body.querySelector('.pp-v-in'); text.replaceChildren(K.frag(`<h2>${K.esc(name)}</h2><p class="pp-role">${K.esc(get(c, '.pp-role'))}</p><p class="pp-d">${K.esc(get(c, '.pp-d'))}</p>`));
      const old = [...box.querySelectorAll('img')], img = new Image(); img.alt = (c.querySelector('img') || {}).alt || name; img.width = 640; img.height = 800;
      if (src) { img.src = src; old.at(-1) ? old.at(-1).after(img) : box.prepend(img); K.skel(box, img); }
      const drop = () => old.forEach((o) => o.remove()); if (calm || !img.animate) { drop(); return; }
      img.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' }).finished.then(drop, drop);
      text.animate([{ opacity: 0, transform: `translateX(${dir * 12}px)` }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.22,1,.36,1)' });
    }
    function open(i) {
      const pick = cards.map((c) => `<button type="button" aria-label="${K.esc(get(c, 'h4') + ', ' + get(c, '.pp-cat'))}"><span><img src="${K.esc(pic(c))}" alt="" width="64" height="80"></span>${K.esc(get(c, '.pp-cat'))}</button>`).join('');
      win = K.dialog({ cls: 'pp-dlg', label: get(cards[i], 'h4') + ' 소개', body: `<div class="pp-v"><div class="pp-v-p"><div class="pp-v-n"><button type="button" aria-label="이전 사람">${K.icon('left')}</button><button type="button" aria-label="다음 사람">${K.icon('right')}</button></div></div><div class="pp-v-t"><div class="pp-v-in" aria-live="polite"></div><div class="pp-pick" role="group" aria-label="분야로 고르기">${pick}</div></div></div>` });
      const box = win.body.querySelector('.pp-v-p'), [prev, next] = box.querySelectorAll('.pp-v-n button'); let x0 = null, y0 = 0;
      prev.addEventListener('click', () => show(at - 1)); next.addEventListener('click', () => show(at + 1));
      win.body.querySelectorAll('.pp-pick button').forEach((b, n) => b.addEventListener('click', () => { if (n !== at) show(n); }));
      win.el.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') show(at - 1); else if (e.key === 'ArrowRight') show(at + 1); else return; e.preventDefault(); });
      box.addEventListener('pointerdown', (e) => { x0 = e.pointerType === 'mouse' || e.target.closest('button') ? null : e.clientX; y0 = e.clientY; });
      box.addEventListener('pointerup', (e) => { if (x0 === null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) show(at + (dx < 0 ? 1 : -1)); });
      at = i; show(i, true); win.open();
    }
    cards.forEach((c, i) => {
      const photo = c.querySelector('.k-photo'); photo.append(K.one(`<span class="pp-plus" aria-hidden="true">${K.icon('zoom')}</span>`));
      const b = K.one('<button type="button" class="pp-open" aria-haspopup="dialog"></button>'), name = () => b.setAttribute('aria-label', get(c, 'h4') + ' 소개 크게 보기');
      name(); D.addEventListener('kinoya:cms-ready', name); b.addEventListener('click', () => open(i)); c.append(b);
    });
  }

  // 화면에 들어오면 한 번 그려지는 것
  function drawOnce(els) {
    if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('is-seen')); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add('is-seen'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -18% 0px', threshold: .3 });
    els.forEach((e) => io.observe(e));
  }
  K.ready(() => {
    drawOnce([...D.querySelectorAll('[data-draw]')]);
    const walk = D.querySelector('.nd-walk'); if (walk) noodle(walk);
    const story = D.getElementById('br-more'); if (story) more(story);
    const cards = [...D.querySelectorAll('.pp-one')]; if (cards.length) people(cards);
  });
})();
