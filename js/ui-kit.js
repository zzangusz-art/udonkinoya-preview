/* 우동키노야 공통 UI (2026-12-28) — css/ui-kit.css 와 함께 쓴다. 모든 쪽에서 불러오며 밖으로는 window.KUI 하나만 둔다.
 *  dialog  가운데 창(modal)·옆 창(drawer)·사진 보기(photo). 휴대폰에서는 아래에서 올라온다. 배경 잠금·Esc·포커스 되돌리기·뒤로 가기 포함
 *  toast   화면 아래 알림. 창이 떠 있어도 그 위에 보인다
 *  skel    사진을 받는 동안의 자리 표시. 늦거나 실패해도 반드시 걷힌다
 *  ink     탭·메뉴에서 고른 칸을 따라 움직이는 바탕
 *  spy     쪽 안 바로가기에서 지금 보는 구역 표시
 *  tabs    탭. 스크립트가 꺼져 있으면 모든 칸이 보이고, 주소(#)와 브라우저 찾기로도 열린다
 *  logoTone 관리자에서 로고를 밝은 색으로 바꾸면 상단 메뉴를 남색으로 바꾼다
 *  search  홈페이지 안에서 찾기(js/k-search.js 를 처음 열 때 받는다)
 *  rail    사진 줄. 쉬지 않고 이어서 천천히 흐른다(이전·다음·멈춤 버튼, 몇 번째인지, 끌기)
 *  .k-shot 누르면 크게 보는 사진
 *  term    용어 뜻 보기
 *  lens    글래스 가장자리 굴절(PC 크롬 계열만). 나머지는 CSS 흐림으로 보인다
 * 문구·값은 여기서 만들지 않는다. 각 쪽의 HTML 에 있는 것을 옮겨 보여 줄 뿐이다. */
(function () {
  'use strict';
  if (window.KUI) return;
  const D = document, H = D.documentElement, BASE = new URL('../', D.currentScript ? D.currentScript.src : location.href);
  const mq = (q) => window.matchMedia(q);
  const calm = mq('(prefers-reduced-motion: reduce)'), fine = mq('(hover: hover) and (pointer: fine)');
  const L = /^(en|ja)/.test(H.lang) ? H.lang.slice(0, 2) : 'ko';
  const W = {
    ko: { close: '닫기', prev: '이전', next: '다음', copied: '복사했습니다', copyFail: '복사하지 못했습니다. 길게 눌러 복사해 주세요.', menu: '메뉴 닫기', photo: '사진 크게 보기', pan: '옆으로 밀어 보세요', lost: '사진을 불러오지 못했습니다', biz: '사업자 정보', rail: '넘겨 보기', stop: '자동으로 넘기기 멈춤', play: '자동으로 넘기기' },
    en: { close: 'Close', prev: 'Previous', next: 'Next', copied: 'Copied', copyFail: 'Could not copy. Please copy it by hand.', menu: 'Close menu', photo: 'Photo', pan: 'Swipe sideways to see it all', lost: 'This photo could not be loaded', biz: 'Company information', rail: 'slider controls', stop: 'Stop automatic sliding', play: 'Start automatic sliding' },
    ja: { close: '閉じる', prev: '前へ', next: '次へ', copied: 'コピーしました', copyFail: 'コピーできませんでした。', menu: 'メニューを閉じる', photo: '写真', pan: '横にスワイプしてご覧ください', lost: '写真を読み込めませんでした', biz: '会社情報', rail: 'スライド操作', stop: '自動スライドを止める', play: '自動スライドを始める' },
  }[L];
  H.classList.add('k-js');

  /* ── 그림 기호 ── */
  const P = {
    x: '<path d="M6 6l12 12M18 6 6 18"/>', left: '<path d="m14.5 5.5-6.5 6.5 6.5 6.5"/>', right: '<path d="m9.5 5.5 6.5 6.5-6.5 6.5"/>', down: '<path d="m5.5 9.5 6.5 6.5 6.5-6.5"/>',
    up: '<path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/>', check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 7.8v.2"/>', warn: '<path d="M12 4 3.5 19h17z"/><path d="M12 10v4M12 16.3v.2"/>',
    copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5v-2a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"/>', phone: '<path d="M6.6 3.5h3l1.4 4.1-2 1.4a12 12 0 0 0 6 6l1.4-2 4.1 1.4v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z"/>',
    pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z"/><circle cx="12" cy="10" r="2.4"/>', clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
    share: '<path d="M12 15V4M8 7.5 12 3.5l4 4"/><path d="M6 11.5H5v8h14v-8h-1"/>', zoom: '<path d="M4.5 9.5v-5h5M19.5 14.5v5h-5M4.5 4.5l6 6M19.5 19.5l-6-6"/>', play: '<path d="M8.5 5.5v13l10.5-6.5z" fill="currentColor"/>', pause: '<path d="M9.2 6.5v11M14.8 6.5v11" stroke-width="2.6"/>', list: '<path d="M9 6.5h11M9 12h11M9 17.5h11M4.5 6.5h.1M4.5 12h.1M4.5 17.5h.1"/>',
    out: '<path d="M9 5.5H5.5v13h13V15M13 4.5h6.5V11M19 5l-8.5 8.5"/>', bowl: '<path d="M3.5 11.5h17a8.5 8.5 0 0 1-5.5 8h-6a8.5 8.5 0 0 1-5.5-8zM9 8.5c0-1.5 1.5-1.5 1.5-3M13.5 8.5c0-1.5 1.5-1.5 1.5-3"/>',
  };
  const icon = (n, cls) => `<svg class="k-i${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${P[n] || ''}</svg>`;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const frag = (html) => { const t = D.createElement('template'); t.innerHTML = String(html).trim(); return D.importNode(t.content, true); }; // 이 문서의 요소로 옮겨야 붙이기 전에도 사진 받기가 시작된다
  const one = (html) => frag(html).firstElementChild;
  const ready = (fn) => D.readyState === 'loading' ? D.addEventListener('DOMContentLoaded', fn, { once: true }) : fn();
  let seq = 0;

  /* ── 창을 연 채로 뒤로 가기를 누르면 페이지를 떠나지 않고 맨 위 창만 닫힌다 ──
     창을 열 때 같은 주소로 방문 기록을 한 칸 쌓고, X 나 Esc 로 닫으면 그 칸을 되돌린다. 열린 창의 수와 쌓은 칸 수(history.state.kd)를 늘 같게 맞춘다.
     제 주소(#…)로 여닫는 창(매장·메뉴)은 방문 기록을 스스로 다루므로 dialog({ url: true }) 로 빠진다. */
  const hist = []; let depth = (history.state || {}).kd || 0, going = 0, leaving = false, later = [];
  function even() {
    if (going || leaving) return; // 여기서 부른 뒤로 가기가 끝나야(popstate) 다음을 맞춘다. 닫자마자 다른 창을 열어도 어긋나지 않는다
    while (depth < hist.length) history.pushState({ ...(history.state || {}), kd: ++depth }, '');
    if (depth > hist.length) { going = setTimeout(() => { going = 0; depth = hist.length; even(); }, 1500); history.go(hist.length - depth); return; } // 기록이 없어 되돌리지 못해도 멈춰 있지 않게
    const l = later; later = []; if (l.length) requestAnimationFrame(() => l.forEach((f) => f())); // 브라우저가 예전 스크롤 자리를 되살린 다음에
  }
  const held = (x) => { if (!hist.includes(x)) { hist.push(x); even(); } };
  const freed = (x) => { const i = hist.indexOf(x); if (i >= 0) { hist.splice(i, 1); even(); } };
  addEventListener('popstate', (e) => {
    depth = (e.state || {}).kd || 0; leaving = false;
    if (going) { clearTimeout(going); going = 0; } else while (hist.length > depth) hist.pop().close();
    even();
  });
  addEventListener('pageshow', () => { leaving = false; even(); }); // 창을 연 채 새로 고치거나 다른 페이지에 다녀온 뒤 남은 칸을 치운다
  addEventListener('click', (e) => { // 창 안의 링크로 옮겨 가는 중에는 뒤로 가기를 부르지 않는다(옮겨 가기가 취소된다)
    const a = hist.length && e.target.closest && e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.hasAttribute('download') || (a.target && a.target !== '_self') || !/^https?:$/.test(a.protocol)) return;
    leaving = true;
  });

  /* ── 창 ── */
  const stack = [];
  const lock = () => H.classList.toggle('k-lock', stack.length > 0 || !!D.querySelector('.nav-mobile-panel.is-open')); // 휴대폰 메뉴에서 연 창을 닫아도 뒤 페이지는 멈춰 둔다
  // o: { kind, title, label, body(문자열·노드), foot, cls, onOpen(d), onClose(d), keep, url }
  function dialog(o) {
    const id = 'k-dlg-' + (++seq);
    const d = one(`<dialog class="k-dlg k-dlg--${o.kind || 'modal'}${o.cls ? ' ' + o.cls : ''}" ${o.title ? `aria-labelledby="${id}"` : `aria-label="${esc(o.label || '')}"`}>
      <div class="k-dlg-in" tabindex="-1"><span class="k-grip" aria-hidden="true"></span>
      <div class="k-dlg-h">${o.title ? `<h2 class="k-dlg-t" id="${id}">${esc(o.title)}</h2>` : ''}<button type="button" class="k-x" aria-label="${W.close}">${icon('x')}</button></div>
      <div class="k-dlg-b"></div>${o.foot ? '<div class="k-dlg-f"></div>' : ''}</div></dialog>`);
    const put = (sel, v) => { const box = d.querySelector(sel); if (box && v != null) box.replaceChildren(v.nodeType ? v : frag(v)); return box; };
    put('.k-dlg-b', o.body); if (o.foot) put('.k-dlg-f', o.foot);
    const panel = d.firstElementChild;
    let closing = false, downOn = null, at = 0; const after = [];
    const api = {
      el: d, body: d.querySelector('.k-dlg-b'), set: put,
      title(t) { const e = d.querySelector('.k-dlg-t'); if (e) e.textContent = t; },
      open() {
        if (d.open) return api;
        D.body.append(d); d.showModal(); at = performance.now(); stack.push(api); lock(); seat(); panel.focus({ preventScroll: true });
        requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('is-in')));
        if (!o.url) held(api); d.dispatchEvent(new CustomEvent('kui:open', { bubbles: true })); o.onOpen && o.onOpen(api); return api;
      },
      close(then) { // then: 창이 다 닫히고 방문 기록까지 되돌린 다음에 할 일(그 자리로 옮겨 가기 따위)
        if (then) after.push(then); if (!d.open) { after.splice(0).forEach((f) => f()); return; }
        if (closing) return; closing = true; d.classList.remove('is-in'); d.classList.add('is-out');
        const end = () => { if (!closing) return; closing = false; d.classList.remove('is-out'); panel.style.transform = ''; if (d.open) d.close(); };
        calm.matches ? end() : setTimeout(end, 220);
      },
    };
    d.addEventListener('cancel', (e) => { if (e.target !== d) return; e.preventDefault(); api.close(); });
    d.addEventListener('close', (e) => {
      if (e.target !== d) return; const i = stack.indexOf(api); if (i >= 0) stack.splice(i, 1); lock(); seat();
      closing = false; d.classList.remove('is-in', 'is-out'); o.onClose && o.onClose(api); if (!o.keep) d.remove();
      freed(api); after.splice(0).forEach((f) => { going ? later.push(f) : f(); });
    });
    d.addEventListener('pointerdown', (e) => { downOn = e.target; });
    d.addEventListener('click', (e) => { if (e.target === d && downOn === d) { if (performance.now() - at > 500) api.close(); } else if (e.target.closest('.k-x,[data-k-close]')) api.close(); }); // 여는 자리를 두 번 눌러도 방금 열린 창이 닫히지 않게 0.5초 동안은 바깥 누름을 넘긴다
    swipe(panel, d, api);
    return api;
  }
  // 휴대폰: 아래에서 올라온 창을 끌어내려 닫기(손잡이·제목 줄에서만 — 본문 스크롤은 그대로)
  function swipe(panel, d, api) {
    let y0 = 0, dy = 0, on = false;
    panel.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' || !mq('(max-width: 640px)').matches || d.classList.contains('k-dlg--photo') || !e.target.closest('.k-grip,.k-dlg-h') || e.target.closest('button,a')) return;
      on = true; y0 = e.clientY; dy = 0; panel.style.transition = 'none'; panel.setPointerCapture(e.pointerId);
    });
    panel.addEventListener('pointermove', (e) => { if (!on) return; dy = Math.max(0, e.clientY - y0); panel.style.transform = `translateY(${dy}px)`; });
    const end = () => { if (!on) return; on = false; panel.style.transition = ''; if (dy > 90) api.close(); else panel.style.transform = ''; };
    panel.addEventListener('pointerup', end); panel.addEventListener('pointercancel', end);
  }

  /* ── 사진 보기: items [{ src, alt, cap, html }] ── */
  function photos(items, at) {
    let i = Math.max(0, at || 0);
    const many = items.length > 1;
    const dl = dialog({
      kind: 'photo', label: W.photo,
      body: `<figure class="k-ph"><div class="k-ph-box" data-lost="${W.lost}"></div><figcaption class="k-ph-cap" aria-live="polite"></figcaption></figure>${many ? `<button type="button" class="k-ph-n is-prev k-glass" aria-label="${W.prev}">${icon('left')}</button><button type="button" class="k-ph-n is-next k-glass" aria-label="${W.next}">${icon('right')}</button>` : ''}`,
      onOpen: (a) => { a.el.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); }); show(0); },
    });
    const box = dl.body.querySelector('.k-ph-box'), cap = dl.body.querySelector('.k-ph-cap');
    function show(dir) {
      const it = items[i];
      box.style.setProperty('--dir', dir);
      const n = it.html ? one(`<div class="k-ph-html">${it.html}</div>`) : Object.assign(new Image(), { src: it.src, alt: it.alt || '', decoding: 'async' });
      n.classList.add('k-ph-item'); box.replaceChildren(n); if (n.tagName === 'IMG') skel(box, n);
      cap.innerHTML = (it.cap ? `<span>${esc(it.cap)}</span>` : '') + (many ? `<span class="k-ph-no">${i + 1} / ${items.length}</span>` : '');
      if (n.tagName === 'IMG' && innerWidth <= 640) wide(n, it);
    }
    // 옆으로 긴 사진(표나 화면을 찍은 것)은 휴대폰 폭에 맞추면 글자를 읽을 수 없다. 키워 두고 옆으로 밀어 보게 한다
    function wide(n, it) {
      const run = () => {
        if (n.parentElement !== box || n.naturalWidth < n.naturalHeight * 1.9) return;
        const p = one(`<div class="k-ph-pan" tabindex="0" role="group" aria-label="${W.pan}"></div>`); n.replaceWith(p); p.append(n);
        if (it.end) p.scrollLeft = p.scrollWidth; cap.insertAdjacentHTML('beforeend', `<span class="k-ph-no">${W.pan}</span>`);
      };
      if (n.complete && n.naturalWidth) run(); else n.addEventListener('load', run, { once: true });
    }
    const go = (n) => { if (!many) return; i = (i + n + items.length) % items.length; show(n); };
    dl.body.addEventListener('click', (e) => { const b = e.target.closest('.k-ph-n'); if (b) go(b.classList.contains('is-next') ? 1 : -1); });
    let x0 = null;
    box.addEventListener('pointerdown', (e) => { x0 = e.clientX; });
    box.addEventListener('pointerup', (e) => { if (x0 != null && !e.target.closest('.k-ph-pan') && Math.abs(e.clientX - x0) > 50) go(e.clientX < x0 ? 1 : -1); x0 = null; });
    return dl.open();
  }

  /* ── 목록 받기: 12초 안에 오지 않으면 그만두고 '못 받음'으로 알린다(찾기 창, 홈 매장 찾기) ── */
  function json(u, ms) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), ms || 12000);
    return fetch(u, { signal: c.signal }).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).finally(() => clearTimeout(t));
  }

  /* ── 알림 ── */
  let tray = null;
  // 알림은 맨 위에 뜬 창 안에 둔다. 창 밖에 두면 보이기만 하고, 알림의 버튼을 눌러도 뒤에 있는 창이 눌린다
  function seat() {
    if (!tray || !tray.children.length) return; const host = stack.length ? stack[stack.length - 1].el : D.body;
    if (tray.parentNode !== host) host.append(tray);
    if (tray.showPopover) { try { if (tray.matches(':popover-open')) tray.hidePopover(); tray.showPopover(); } catch (e) {} } // 나중에 올린 것이 위에 보인다
  }
  function toast(msg, o) {
    o = o || {};
    if (!tray) {
      tray = one('<div class="k-toasts" role="region" aria-label="알림"></div>');
      if (tray.showPopover) tray.setAttribute('popover', 'manual');
      D.body.append(tray);
    }
    if (o.only !== false) tray.querySelectorAll('.k-toast').forEach((t) => t.dismiss());
    if (!msg) return null;
    const t = one(`<div class="k-toast k-glass is-${o.tone || 'ok'}" role="${o.tone === 'warn' ? 'alert' : 'status'}">${icon({ warn: 'warn', info: 'info' }[o.tone] || 'check')}<span></span></div>`);
    t.children[1].innerHTML = esc(msg).replace(/\d{2,4}-\d{3,4}(?:-\d{4})?/g, '<span class="nb">$&</span>');
    if (o.action) { const b = one('<button type="button"></button>'); b.textContent = o.action.label; b.onclick = () => { o.action.run(); t.dismiss(); }; t.append(b); }
    let timer = 0;
    t.dismiss = () => { clearTimeout(timer); if (t.gone) return; t.gone = true; t.classList.remove('is-in'); setTimeout(() => { t.remove(); if (!tray.children.length && tray.hidePopover && tray.matches(':popover-open')) tray.hidePopover(); }, calm.matches ? 0 : 200); };
    const arm = () => { clearTimeout(timer); timer = setTimeout(t.dismiss, o.ms || (o.tone === 'warn' ? 5200 : 3200)); };
    t.addEventListener('pointerenter', () => clearTimeout(timer)); t.addEventListener('pointerleave', arm);
    tray.append(t); seat();
    requestAnimationFrame(() => requestAnimationFrame(() => t.classList.add('is-in')));
    arm(); return t;
  }
  function copy(text, msg) {
    const done = () => toast(msg || W.copied), fail = () => toast(W.copyFail, { tone: 'warn' });
    const old = () => { const a = one('<textarea class="visually-hidden" readonly></textarea>'); a.value = text; (stack.length ? stack[stack.length - 1].el : D.body).append(a); a.select(); let ok = false; try { ok = D.execCommand('copy'); } catch (e) {} a.remove(); ok ? done() : fail(); };
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text).then(done, old);
    old(); return Promise.resolve();
  }

  // 관리자에서 고친 내용을 다 입힌 뒤에 부른다(js/cms.js · js/home-runtime.js 가 알린다)
  let cmsDone = !!window.homeContentRows; const cmsWait = []; ['kinoya:cms-ready', 'home-cms-loaded'].forEach((n) => D.addEventListener(n, () => { cmsDone = true; setTimeout(() => cmsWait.splice(0).forEach((f) => f()), 0); }));
  const cmsReady = (f) => (cmsDone ? f() : cmsWait.push(f));
  // 관리자에 적어 둔 숫자(예: 사진 줄이 넘어가는 간격). 비었거나 숫자가 아니면 def
  let cmsRows = null; ['kinoya:cms-ready', 'home-cms-loaded'].forEach((n) => D.addEventListener(n, (e) => { cmsRows = (e.detail && e.detail.rows) || cmsRows; }));
  const num = (key, def) => { const r = (cmsRows || window.homeContentRows || {})[key], n = parseFloat(r && r.value); return n > 0 ? n : def; };

  /* ── 자리 표시: 사진이 오면 걷힌다. 실패하거나 12초가 지나도 걷힌다. 사진을 넘기는 창에서는 지금 놓인 사진만 기다린다 ── */
  function skel(box, img) {
    if (!box || !img) return;
    if (box.kEnd) box.kEnd(false); box.classList.remove('k-noimg');
    if (img.complete && img.naturalWidth) return;
    box.classList.add('k-skel');
    const end = (bad) => { if (box.kEnd !== end) return; box.kEnd = null; clearTimeout(t); box.classList.remove('k-skel'); box.classList.toggle('k-noimg', !!bad); };
    const t = setTimeout(() => end(false), 12000); box.kEnd = end;
    if (!img.getAttribute('src')) cmsReady(() => { if (!img.getAttribute('src')) end(false); }); // 관리자에 올린 사진이 없는 칸은 기다리지 않는다
    img.addEventListener('load', () => end(false), { once: true }); img.addEventListener('error', () => end(true), { once: true });
    if (img.complete && img.getAttribute('src')) end(true); // 이 스크립트보다 먼저 실패한 사진은 알림이 다시 오지 않는다
  }
  const SKEL_IMG = '.store-thumb img,.news-list-card img';
  const SKEL_BG = '.menu-catalog-photo';
  function skelAll(root) {
    root.querySelectorAll(SKEL_IMG).forEach((img) => { if (img.closest('.k-skel') || img.dataset.kSeen) return; img.dataset.kSeen = '1'; skel(img.parentElement, img); });
    root.querySelectorAll(SKEL_BG).forEach((b) => {
      const url = (b.style.backgroundImage.match(/url\(["']?(.+?)["']?\)/) || [])[1]; if (!url || b.dataset.kBg === url) return; b.dataset.kBg = url;
      const im = new Image(); im.src = url; skel(b, im);
    });
  }

  /* ── 못 받은 사진은 깨진 그림 대신 빈 칸으로 둔다. 설명글은 읽어 주는 기기에 그대로 들린다 ── */
  const lost = (i) => { if (!i.naturalWidth && i.getAttribute('src') && !/\.svg|^data:/.test(i.src)) i.classList.add('k-lost'); };
  D.addEventListener('error', (e) => { if (e.target.tagName === 'IMG') lost(e.target); }, true);
  D.addEventListener('load', (e) => { if (e.target.tagName === 'IMG') e.target.classList.remove('k-lost'); }, true);
  ready(() => [...D.images].forEach((i) => { if (i.complete) lost(i); }));

  /* ── 고른 칸을 따라 움직이는 바탕 ── */
  function ink(list, o) {
    if (!list || list.dataset.kInk) return; list.dataset.kInk = '1'; o = o || {};
    const sel = o.on || '.is-active,.is-on,[aria-selected="true"],[aria-current="true"],[aria-current="page"],[aria-current="location"]';
    const bar = one('<span class="k-ink" aria-hidden="true"></span>'); list.append(bar);
    let hover = null, raf = 0, first = true;
    const put = () => {
      raf = 0; const t = hover || [...list.querySelectorAll(sel)].find((e) => e.offsetParent && e !== bar);
      if (!t) { bar.classList.remove('is-in'); return; }
      const a = t.getBoundingClientRect(), b = list.getBoundingClientRect();
      if (first) { bar.style.transition = 'none'; requestAnimationFrame(() => { bar.style.transition = ''; }); first = false; }
      bar.style.setProperty('--x', a.left - b.left + list.scrollLeft - list.clientLeft + 'px'); bar.style.setProperty('--y', a.top - b.top + list.scrollTop - list.clientTop + 'px');
      bar.style.width = a.width + 'px'; bar.style.height = a.height + 'px'; bar.classList.add('is-in');
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(put); };
    if (o.hover && fine.matches) {
      list.addEventListener('pointerover', (e) => { const t = e.target.closest(o.hover); if (t && list.contains(t)) { hover = t; ask(); } });
      list.addEventListener('pointerleave', () => { hover = null; ask(); });
    }
    new ResizeObserver(ask).observe(list);
    new MutationObserver((m) => { if (m.some((x) => x.target !== bar)) ask(); }).observe(list, { attributes: true, attributeFilter: ['class', 'aria-selected', 'aria-current'], subtree: true });
    if (D.fonts && D.fonts.ready) D.fonts.ready.then(ask);
    ask(); return { refresh: ask };
  }

  /* ── 옆으로 넘치는 줄: 더 있는 쪽 끝을 흐리게(data-more) ── */
  function scroller(row) {
    if (!row || row.dataset.kScroller) return; row.dataset.kScroller = '1'; let raf = 0;
    const run = () => { raf = 0; const max = row.scrollWidth - row.clientWidth, v = max < 6 ? '' : [row.scrollLeft > 4 ? 'left' : '', row.scrollLeft < max - 4 ? 'right' : ''].filter(Boolean).join(' '); if (row.dataset.more !== v) row.dataset.more = v; const box = row.closest('.section-jump'); if (box) box.classList.toggle('is-over', max >= 6); };
    const ask = () => { if (!raf) raf = requestAnimationFrame(run); };
    row.addEventListener('scroll', ask, { passive: true }); new ResizeObserver(ask).observe(row); ask();
    row.addEventListener('focusin', (e) => { const el = e.target.closest('a,button'); if (el && el.matches(':focus-visible')) center(row, el); }); // 키보드로 간 칸이 끝에서 반만 보이지 않게
  }
  const center = (row, el) => { if (row && row.scrollWidth > row.clientWidth + 4) row.scrollTo({ left: el.offsetLeft - (row.clientWidth - el.offsetWidth) / 2, behavior: calm.matches ? 'auto' : 'smooth' }); };

  /* ── 쪽 안 바로가기: 지금 보는 구역 표시. 마지막 구역이 지나가면 물러난다 ── */
  function spy(nav) {
    const as = [...nav.querySelectorAll('a[href^="#"]')].map((a) => [a, D.getElementById(decodeURIComponent(a.getAttribute('href').slice(1)))]).filter((x) => x[1]);
    if (as.length < 2) return; let raf = 0, cur = null;
    const run = () => {
      raf = 0; const line = Math.min(innerHeight * .38, 340); let best = as[0][0], bt = -1e9, low = -1e9;
      for (const [a, s] of as) { const r = s.getBoundingClientRect(); if (!r.height) continue; if (r.top <= line && r.top > bt) { bt = r.top; best = a; } low = Math.max(low, r.bottom); }
      if (innerHeight + scrollY > H.scrollHeight - 40) { const l = as.filter(([, s]) => s.getBoundingClientRect().top < innerHeight - 60).pop(); if (l) best = l[0]; }
      const past = low < 90; if (nav.classList.contains('is-past') !== past) { nav.classList.toggle('is-past', past); if ('inert' in nav) nav.inert = past; }
      if (best === cur) return; cur = best;
      as.forEach(([a]) => { const on = a === best; a.classList.toggle('is-on', on); on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
      center(best.closest('.k-scroller,.section-jump-links,.k-row') || nav, best);
    };
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(run); }, { passive: true }); addEventListener('resize', run); run();
  }

  /* ── PC: 메뉴바 바로 아래에 붙은 줄에 .is-stuck. 붙어 있는 동안 위쪽 모서리를 펴서 메뉴바와 한 덩어리로 보이게 한다 ── */
  function stuck(el) {
    if (!('IntersectionObserver' in window)) return; new IntersectionObserver((v) => { const e = v[v.length - 1]; el.classList.toggle('is-stuck', e.intersectionRatio < 1 && e.boundingClientRect.top < 90); }, { rootMargin: '-77px 0px 0px', threshold: 1 }).observe(el);
  }

  /* ── 탭: [role=tablist] 안의 [role=tab][aria-controls]. 처음 고른 칸은 aria-selected="true" ──
        칸을 숨길 때 hidden="until-found" 를 써서 브라우저의 '페이지에서 찾기'로도 열린다. o: { onChange(tab, panel) } */
  function tabs(list, o) {
    if (!list || list.kTabs) return list && list.kTabs; o = o || {};
    const ts = [...list.querySelectorAll('[role="tab"]')], pane = (t) => D.getElementById(t.getAttribute('aria-controls')); if (ts.length < 2) return null;
    let cur = null;
    const pick = (t, from) => {
      if (!t || t === cur) return; const first = !cur; cur = t;
      ts.forEach((x) => { const on = x === t, p = pane(x); x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; if (!p) return; if (on) p.removeAttribute('hidden'); else p.setAttribute('hidden', 'until-found'); p.classList.toggle('is-in', on && !first); });
      center(list, t); if (from === 'key') t.focus(); if (!first && o.onChange) o.onChange(t, pane(t)); if (!first) list.dispatchEvent(new CustomEvent('kui:tab', { bubbles: true, detail: { tab: t, panel: pane(t), from } }));
    };
    ts.forEach((t) => { const p = pane(t); if (!p) return; if (!p.hasAttribute('role')) p.setAttribute('role', 'tabpanel'); if (t.id) p.setAttribute('aria-labelledby', t.id); p.addEventListener('beforematch', () => pick(t, 'find')); });
    list.addEventListener('click', (e) => { const t = e.target.closest('[role="tab"]'); if (t) pick(t, 'click'); });
    list.addEventListener('keydown', (e) => { const i = ts.indexOf(e.target.closest('[role="tab"]')), n = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: ts.length - 1 }[e.key]; if (i < 0 || n == null) return; e.preventDefault(); pick(ts[(n + ts.length) % ts.length], 'key'); });
    pick(ts.find((t) => t.getAttribute('aria-selected') === 'true') || ts[0]); ink(list, { on: '[aria-selected="true"]' });
    list.kTabs = { pick: (x) => pick(typeof x === 'string' ? ts.find((t) => t.getAttribute('aria-controls') === x || t.id === x) : x, 'code'), get current() { return cur; }, tabs: ts, pane }; return list.kTabs;
  }
  // 닫힌 칸 안을 가리키는 주소(#…)로 들어오면 그 칸을 먼저 연다: 탭·details·질문
  function reveal(el) {
    let hit = false;
    for (let p = el; p && p !== D.body; p = p.parentElement) {
      if (p.localName === 'details' && !p.open) { p.open = true; hit = true; }
      if (p.getAttribute('role') === 'tabpanel' && p.hasAttribute('hidden')) { const t = D.querySelector('[role="tab"][aria-controls="' + CSS.escape(p.id) + '"]'), l = t && t.closest('[role="tablist"]'); if (l && l.kTabs) { l.kTabs.pick(t); hit = true; } }
      if (p.classList.contains('faq-item') && !p.classList.contains('is-open')) { const q = p.querySelector('.faq-q'); if (q) { q.click(); hit = true; } }
    }
    return hit;
  }
  function hashOpen() {
    let id = ''; try { id = decodeURIComponent(location.hash.slice(1)); } catch { /* 깨진 주소(#%)로 들어와도 멈추지 않는다 */ }
    const el = id && D.getElementById(id); if (!el) return;
    if (reveal(el)) requestAnimationFrame(() => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
  }

  /* ── 상단 막대의 색: 늘 흰색. 관리자에서 로고를 바꿨으면 그 그림을 보고 정한다. 진한 로고와 바탕이 채워진 로고는 흰 막대에 그대로(own), 바탕이 비치는 밝은 로고는 남색 막대에(dark) ── */
  function logoTone() {
    const h = D.querySelector('.k-header'), g = h && h.querySelector('.nav-logo img:not(.is-ink)'); if (!g) return;
    const pale = () => {
      try {
        const c = D.createElement('canvas'), x = c.getContext('2d'); c.width = 90; c.height = 30; x.drawImage(g, 0, 0, 90, 30); const p = x.getImageData(0, 0, 90, 30).data; let sum = 0, n = 0, full = 0;
        for (let i = 0; i < p.length; i += 4) { const a = p[i + 3] / 255; sum += a * (.2126 * p[i] + .7152 * p[i + 1] + .0722 * p[i + 2]); n += a; if (a > .9) full++; }
        return full < 2600 && n > 0 && sum / n > 150;
      } catch { return true; } // 다른 곳에 있는 그림이라 읽을 수 없으면 예전처럼 밝은 로고로 본다
    };
    const set = () => {
      const s = g.getAttribute('src'), own = !!s && !/logo-header/.test(s); if (own && !(g.complete && g.naturalWidth)) { g.addEventListener('load', set, { once: true }); return; } // 새 로고가 도착할 때까지는 기본 로고를 보여 준다
      const t = !own || g.naturalWidth < 8 ? 'light' : pale() ? 'dark' : 'own'; /* 파일이 없으면 서버가 1px 그림을 준다. 그때는 기본 로고 */ if (h.dataset.tone !== t) h.dataset.tone = t;
    };
    set(); new MutationObserver(set).observe(g, { attributes: true, attributeFilter: ['src'] });
  }

  /* 같은 뜻으로 적는 말. 찾기 다섯 곳(전체, 홈의 매장 찾기, 매장 목록, 창업 FAQ, 글)이 함께 쓴다. 앞의 것이 페이지에 적힌 말이다 */
  const SAME = ['돈카츠 돈까스 돈가스 돈까츠 카츠', '덴푸라 덴뿌라 텐뿌라 텐푸라 튀김', '니꾸 니쿠', '붓카케 부카케 붓가케', '자루소바 메밀소바 메밀국수 판모밀 판메밀 냉모밀 냉메밀', '마제우동 비빔우동', '카케우동 가케우동 온우동', '바석 다찌 닷지', '업종변경 업종전환', '합정점 합정메세나점 합정메세나 메세나', '신용산본점 용산직영점 용산점', '구로디지털단지점 구로점', '미아역점 미아점', '메밀 모밀', '주차 주차장', '프랜차이즈 체인점'].map((x) => x.split(' '));
  const NEAR = new Map([['홍대', ['합정', '신촌숲길']]]); // 매장 이름과 주소에 없는 동네 이름. 이 말을 적었을 때만 뒤의 말로도 찾는다
  function alt(w) { // 적은 말과 같은 뜻의 말들. 맨 앞은 적은 그대로
    const t = String(w || '').replace(/\s+/g, ''), out = [t]; if (L !== 'ko') return out;
    for (const g of SAME) { const a = g.filter((x) => t.includes(x)).sort((x, y) => y.length - x.length)[0]; if (a) for (const b of g) if (b !== a) out.push(t.replace(a, b)); }
    out.push(...(NEAR.get(t.replace(/(입구)?역?$/, '')) || []));
    return [...new Set(out)];
  }
  /* 매장을 찾는 말 고르기(전체, 홈, 매장 목록). '부산 우동' 의 '우동' 처럼 모든 매장에 맞는 말은 뺀다.
     loose 는 그대로 찾아 없을 때만 쓴다: 붙여 쓴 '강남역영업시간' 은 나누고, '강남점' 은 '강남' 으로 본다 */
  const EVERY = /^(우동|우동집|우동키노야|키노야|매장|지점|영업시간|휴무|전화번호|전화|주소|위치|지도|길찾기|메뉴|가격|근처|맛집|추천|창업|창업비용|상담)$/, TAIL = /^(.{2,}?)(우동|우동집|매장|지점|영업시간|전화번호|주소|위치|주차|메뉴|가격|맛집)$/;
  function place(q, loose) {
    const all = String(q || '').trim().split(/\s+/).filter(Boolean), cut = loose ? all.flatMap((w) => { const m = w.match(TAIL); return m ? [m[1], m[2]] : [w]; }) : all, l = cut.filter((w) => !EVERY.test(w));
    return (l.length ? l : all).map((w) => (loose ? w.replace(/^(.{2,}?)(역점|점|역)$/, '$1') : w));
  }

  /* ── 홈페이지 안에서 찾기: 버튼, / 키, Ctrl+K. 실제 화면은 js/k-search.js ── */
  let finder = null;
  function search(q) {
    const out = () => { location.href = new URL('store/', BASE).href; }, go = () => (window.KUI.openSearch ? window.KUI.openSearch(q || '') : out()); if (window.KUI.openSearch) return go();
    // 받아 오는 동안 버튼이 깜박이고, 8초 안에 오지 않거나 깨져 있으면 매장 찾기로 보낸다
    if (!finder) finder = new Promise((res, rej) => {
      const el = D.createElement('script'), b = D.querySelector('.nav-find'), end = (f) => { clearTimeout(t); if (b) b.removeAttribute('aria-busy'); f(); }, no = () => end(() => { finder = null; el.remove(); rej(); }), t = setTimeout(no, 8000);
      if (b) b.setAttribute('aria-busy', 'true'); el.src = window.KUI.searchSrc || new URL('k-search.js?v=9e4ed888', new URL('js/', BASE)).href; el.onload = () => end(res); el.onerror = no; D.head.append(el);
    });
    finder.then(() => stack.length || go(), () => (stack.length ? toast('찾기를 열지 못했습니다.', { tone: 'warn', action: { label: '매장 찾기', run: out } }) : out())); // 그사이 다른 창(상담)을 열었으면 적던 글이 사라지지 않게 그대로 둔다
  }
  D.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-k-find]'); if (b) { e.preventDefault(); search(b.dataset.kFind); } });
  D.addEventListener('keydown', (e) => {
    if (L !== 'ko' || e.isComposing || e.altKey) return; const typing = e.target.closest && e.target.closest('input,textarea,select,[contenteditable]');
    if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey)) { if (!D.querySelector('[data-k-find]')) return; e.preventDefault(); if (!stack.length) search(''); }
  });

  /* ── 푸터: 휴대폰에서는 바로가기와 사업자 정보를 접어 둔다 ── */
  function footer() {
    D.querySelectorAll('.footer .footer-col[data-fold],.footer .footer-company-info').forEach((c) => {
      if (c.classList.contains('k-fold')) return; const h = c.querySelector(':scope > .footer-h,:scope > h5'); c.classList.add('k-fold');
      const b = one('<button type="button" class="k-foot-b" aria-expanded="false"></button>'); b.textContent = h ? h.textContent.trim() : W.biz;
      b.onclick = () => { const on = c.classList.toggle('is-open'); b.setAttribute('aria-expanded', String(on)); }; c.prepend(b);
    });
  }

  /* ── 용어 뜻: <button class="k-term" data-tip="…"> ── */
  let tip = null, tipFor = null;
  function showTip(b) {
    if (!tip) { tip = one('<div class="k-tip k-glass" role="tooltip" id="k-tip"></div>'); if (tip.showPopover) tip.setAttribute('popover', 'manual'); D.body.append(tip); }
    tip.innerHTML = `<b>${esc(b.dataset.word || b.textContent.trim())}</b><span>${esc(b.dataset.tip)}</span>`;
    if (tip.showPopover && !tip.matches(':popover-open')) { try { tip.showPopover(); } catch (e) {} }
    b.setAttribute('aria-describedby', 'k-tip'); tipFor = b;
    const r = b.getBoundingClientRect(), w = Math.min(300, innerWidth - 32); tip.style.width = w + 'px';
    const h = tip.offsetHeight, up = r.top > h + 90; tip.style.left = Math.max(16, Math.min(innerWidth - w - 16, r.left + r.width / 2 - w / 2)) + 'px'; tip.style.top = (up ? r.top - h - 10 : r.bottom + 10) + 'px';
    tip.classList.add('is-in');
  }
  function hideTip() { if (!tipFor) return; tipFor.removeAttribute('aria-describedby'); tipFor = null; tip.classList.remove('is-in'); if (tip.showPopover && tip.matches(':popover-open')) tip.hidePopover(); }
  D.addEventListener('pointerover', (e) => { if (e.pointerType !== 'mouse') return; const b = e.target.closest && e.target.closest('.k-term'); if (b) showTip(b); else if (tipFor && !e.target.closest('.k-tip')) hideTip(); });
  D.addEventListener('focusin', (e) => { const b = e.target.closest && e.target.closest('.k-term'); if (b && b.matches(':focus-visible')) showTip(b); else if (tipFor && e.target !== tipFor) hideTip(); });
  D.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('.k-term'); if (b) { e.preventDefault(); tipFor === b && !fine.matches ? hideTip() : showTip(b); } else if (tipFor) hideTip(); });
  D.addEventListener('keydown', (e) => { if (e.key === 'Escape' && tipFor) { hideTip(); e.stopPropagation(); } }, true);
  addEventListener('scroll', hideTip, { passive: true });

  /* ── 글래스 굴절: 가장자리 14px 안쪽 화면을 안으로 끌어와 비춘다(모서리가 둥근 유리의 굴절).
        배경 필터에 SVG 를 쓰는 기능은 크롬 계열만 되고 무거울 수 있어, 마우스를 쓰는 PC 의 작은 판에만 켠다 ── */
  const lensOK = () => fine.matches && !mq('(prefers-reduced-transparency: reduce)').matches && !mq('(forced-colors: active)').matches
    && !!(navigator.userAgentData && (navigator.userAgentData.brands || []).some((b) => b.brand === 'Chromium')) && (navigator.deviceMemory || 8) >= 4 && (navigator.hardwareConcurrency || 8) >= 4;
  let defs = null;
  function lens(el) {
    if (el.dataset.kLens || !lensOK()) return; el.dataset.kLens = '1';
    if (!defs) { const s = one('<svg class="k-defs" aria-hidden="true" width="0" height="0"><defs></defs></svg>'); D.body.append(s); defs = s.firstElementChild; }
    const id = 'k-lens-' + (++seq); let key = '';
    const make = () => {
      const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight); if (w < 24 || h < 24 || w * h > 620000) { el.style.removeProperty('--k-bf'); key = ''; return; }
      const rr = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2), k = w + 'x' + h + 'r' + rr; if (k === key) return; key = k;
      const bez = Math.min(20, h / 2 - 1), power = Math.min(56, h * .9);
      const c = D.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h), a = im.data;
      for (let y = 0, p = 0; y < h; y++) for (let x = 0; x < w; x++, p += 4) {
        // 둥근 네모의 가장자리까지 거리와 바깥 방향
        const cx = x + .5 - w / 2, cy = y + .5 - h / 2, qx = Math.abs(cx) - w / 2 + rr, qy = Math.abs(cy) - h / 2 + rr;
        let dist, nx, ny; const ox = Math.max(qx, 0), oy = Math.max(qy, 0), len = Math.hypot(ox, oy);
        if (qx > 0 && qy > 0) { dist = rr - len; nx = ox / (len || 1) * Math.sign(cx); ny = oy / (len || 1) * Math.sign(cy); }
        else if (qx > qy) { dist = rr - qx; nx = Math.sign(cx); ny = 0; } else { dist = rr - qy; nx = 0; ny = Math.sign(cy); }
        let m = 0; if (dist < bez) { const t = 1 - Math.max(dist, 0) / bez; m = 1 - Math.sqrt(1 - t * t * .98); }
        a[p] = 128 - nx * m * 127; a[p + 1] = 128 - ny * m * 127; a[p + 2] = 128; a[p + 3] = 255;
      }
      g.putImageData(im, 0, 0);
      let f = D.getElementById(id); if (f) f.remove();
      defs.append(one(`<svg><filter id="${id}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
        <feGaussianBlur in="SourceGraphic" stdDeviation="${el.dataset.lens || 5}" result="b"/><feImage href="${c.toDataURL()}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="m"/>
        <feDisplacementMap in="b" in2="m" scale="${power}" xChannelSelector="R" yChannelSelector="G" result="d"/><feColorMatrix in="d" type="saturate" values="1.55"/></filter></svg>`).firstElementChild);
      el.style.setProperty('--k-bf', `url(#${id})`); el.classList.add('has-lens');
    };
    let t = 0; new ResizeObserver(() => { clearTimeout(t); t = setTimeout(make, key ? 120 : 0); }).observe(el);
  }

  /* ── 노렌처럼 위로 걷히는 사진: [data-noren]. 아직 화면 아래에 있는 것만 남색 천으로 덮어 두었다가, 보이기 시작하면 천이 위로 올라간다 ── */
  function noren(root) {
    if (calm.matches || !('IntersectionObserver' in window)) return;
    const els = [...root.querySelectorAll('[data-noren]:not(.is-down,.is-up)')].filter((e) => e.getBoundingClientRect().top > innerHeight * .92); if (!els.length) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting && e.boundingClientRect.top > 0) return; io.unobserve(e.target); e.target.classList.replace('is-down', 'is-up'); }), { rootMargin: '0px 0px -10% 0px', threshold: .12 });
    els.forEach((e) => { if (getComputedStyle(e).position === 'static') e.style.position = 'relative'; e.classList.add('is-down'); io.observe(e); });
  }

  /* ── 숫자 굴리기: 화면 아래에 있던 숫자가 들어오면 자리마다 굴러 올라 제 값에 선다. 글자는 그대로 두고 그 위에 덧그린 것만 움직여(ui-kit.css 의 .k-dg), 검색 로봇과 화면 읽기는 언제나 제 값을 읽고 폭이 같아 둘레도 밀리지 않는다.
     tally(요소들): 들어올 때 한 번. 막대 묶음(dl)은 그때 막대도 자란다. spin(요소): 지금 바로 ── */
  const odo = !!(window.CSS && CSS.supports && CSS.supports('height', '1lh'));
  function spin(el) {
    if (!odo || calm.matches || el.querySelector('.k-dg')) return; const w = D.createTreeWalker(el, 4), t = []; let i = 0; /* 4: 글자 마디만 */ while (w.nextNode()) if (/\d/.test(w.currentNode.data) && !w.currentNode.parentElement.closest('small,dt')) t.push(w.currentNode);
    const now = t.map((n) => {
      const box = D.createElement('span'); (n.data.match(/\s+|[^\s~]+~?|~/g) || []).forEach((word) => {
        if (!/\d/.test(word)) { box.append(word); return; } const s = D.createElement('span'); s.className = 'k-dgs';
        [...word].forEach((c) => { if (!/\d/.test(c)) { s.append(c); return; } const d = D.createElement('span'); d.className = 'k-dg'; d.textContent = c; d.style.cssText = '--n:' + c + ';--i:' + i++; s.append(d); }); box.append(s);
      }); n.replaceWith(box); return [box, n];
    });
    if (i) setTimeout(() => now.forEach(([box, n]) => { if (box.isConnected) box.replaceWith(n); }), 1650 + i * 50); // 그사이 관리자 값으로 바뀌었으면 그 글을 그대로 둔다
  }
  function tally(els) {
    if (calm.matches || !('IntersectionObserver' in window)) return; const away = new WeakSet();
    const io = new IntersectionObserver((v) => v.forEach(({ target: e, isIntersecting: on, boundingClientRect: r }) => {
      if (!on) { if (r.top > 0 || !r.width) { away.add(e); if (e.tagName === 'DL') e.classList.add('is-wait'); } return; }
      io.unobserve(e); e.classList.remove('is-wait'); if (away.has(e)) spin(e);
    }));
    [...els].forEach((e) => io.observe(e));
  }

  /* ── 상단 메뉴: 묶음 펼치기, 휴대폰 드로어 ── */
  function header() {
    const nav = D.getElementById('nav'); if (!nav) return;
    const menu = nav.querySelector('.nav-menu'), gs = [...nav.querySelectorAll('.nav-g')]; let t = 0;
    const set = (g, on) => { g.classList.toggle('is-open', on); const b = g.querySelector('.nav-t'); if (b) b.setAttribute('aria-expanded', String(on)); };
    const only = (g) => gs.forEach((x) => set(x, x === g));
    gs.forEach((g) => {
      const b = g.querySelector('.nav-t');
      g.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; clearTimeout(t); t = setTimeout(() => only(g), gs.some((x) => x.classList.contains('is-open')) ? 0 : 70); });
      g.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'mouse') return; clearTimeout(t); t = setTimeout(() => only(null), 180); });
      b.addEventListener('click', (e) => { clearTimeout(t); const m = e.pointerType ? e.pointerType === 'mouse' : e.detail > 0 && fine.matches; only(m ? g : g.classList.contains('is-open') ? null : g); });
      g.addEventListener('keydown', (e) => {
        const ls = [...g.querySelectorAll('.nav-drop a')], i = ls.indexOf(D.activeElement);
        if (e.key === 'Escape' && g.classList.contains('is-open')) { only(null); b.focus(); e.stopPropagation(); }
        else if (e.key === 'ArrowDown') { e.preventDefault(); only(g); (ls[i + 1] || ls[0]).focus(); }
        else if (e.key === 'ArrowUp' && i >= 0) { e.preventDefault(); (i ? ls[i - 1] : b).focus(); }
      });
      g.addEventListener('focusout', (e) => { if (!g.contains(e.relatedTarget)) set(g, false); });
    });
    D.addEventListener('pointerdown', (e) => { if (!e.target.closest('.nav-g')) only(null); });
    D.addEventListener('keydown', (e) => { if (e.key === 'Escape') { clearTimeout(t); only(null); } }); // 마우스로 펼친 것도 Esc 로 닫힌다
    if (menu) ink(menu, { on: '.nav-g:has(a.is-active) > .nav-t, .nav-menu > a.is-active', hover: '.nav-t, .nav-menu > a' });
    // 휴대폰 드로어: 여닫기는 main.js, 어두운 바탕과 닫기 버튼만 여기서 잇는다
    const panel = D.querySelector('.nav-mobile-panel'), btn = nav.querySelector('.nav-mobile-toggle');
    if (panel && btn) {
      const scrim = one('<div class="k-scrim" aria-hidden="true"></div>'); panel.before(scrim);
      scrim.addEventListener('click', () => { if (panel.classList.contains('is-open')) btn.click(); });
      const x = panel.querySelector('.panel-x'); if (x) x.addEventListener('click', () => btn.click());
      const me = { close: () => { if (panel.classList.contains('is-open')) btn.click(); } };
      new MutationObserver(() => { const on = panel.classList.contains('is-open'); H.classList.toggle('k-lock', on || stack.length > 0); on ? held(me) : freed(me); }).observe(panel, { attributes: true, attributeFilter: ['class'] });
    }
    addEventListener('pageshow', (e) => { if (!e.persisted) return; clearTimeout(t); only(null); if (panel && btn && panel.classList.contains('is-open')) btn.click(); }); // 뒤로 가기로 돌아왔을 때 떠날 때 펼쳐 둔 메뉴가 그대로 남지 않게
  }

  /* ── 전화번호 칸: 적는 대로 010-0000-0000 모양으로 ── */
  function tel(v) {
    const n = String(v).replace(/[^\d]/g, ''); if (/^\+/.test(String(v).trim()) || (L !== 'ko' && !/^0\d{0,10}$/.test(n))) return v; // 해외 번호는 적은 그대로
    if (/^02/.test(n)) return n.replace(/^(02)(\d{0,4})(\d{0,4}).*$/, (m, a, b, c) => [a, n.length === 9 ? n.slice(2, 5) : b, n.length === 9 ? n.slice(5) : c].filter(Boolean).join('-'));
    if (/^050\d/.test(n)) return n.replace(/^(\d{4})(\d{0,4})(\d{0,4}).*$/, (m, a, b, c) => [a, b, c].filter(Boolean).join('-'));
    if (/^1\d{3}/.test(n) && !/^01/.test(n)) return n.replace(/^(\d{4})(\d{0,4}).*$/, (m, a, b) => [a, b].filter(Boolean).join('-'));
    return n.length === 10 && !/^010/.test(n) ? n.replace(/^(\d{3})(\d{3})(\d{4})$/, '$1-$2-$3') : n.replace(/^(\d{0,3})(\d{0,4})(\d{0,4}).*$/, (m, a, b, c) => [a, b, c].filter(Boolean).join('-'));
  }
  D.addEventListener('input', (e) => { const i = e.target; if (!(i instanceof HTMLInputElement) || i.type !== 'tel') return; const end = i.selectionStart === i.value.length, v = tel(i.value); if (end && v !== i.value) i.value = v; });

  /* 자릿수 확인: 010 은 11자리, 02 는 9~10자리, 다른 지역번호와 070 은 10~11자리, 050 은 11~12자리, 15xx·16xx·18xx 은 8자리. + 로 시작하는 해외 번호와 영어·일본어 페이지는 8~15자리면 받는다 */
  function telOk(v) {
    const t = String(v).trim(); if (!/^[0-9+\-\s().]{8,20}$/.test(t)) return false; let n = t.replace(/\D/g, '');
    if (/^\+82/.test(t)) n = '0' + n.slice(2).replace(/^0/, ''); else if (/^\+/.test(t) || L !== 'ko') return n.length >= (/^010/.test(n) ? 11 : 8) && n.length <= 15;
    return /^(?:010\d{8}|01[16-9]\d{7,8}|02\d{7,8}|050\d{8,9}|0[3-8]\d{8,9}|1[5-9]\d{6})$/.test(n);
  }

  /* ── 입력칸 안내: 빈칸·형식을 그 칸 바로 아래에 적는다 ── */
  function mark(field, msg) {
    if (!field) return; const box = field.closest('.lk-field,.form-row,.lk-consent,.form-consent,.lk-bar-ok') || field.parentElement;
    let e = box.querySelector(':scope > .k-err'); field.toggleAttribute('data-bad', !!msg);
    if (!msg) { field.removeAttribute('aria-invalid'); if (e) { e.remove(); field.removeAttribute('aria-describedby'); } return; }
    if (!e) { e = one(`<p class="k-err" id="k-err-${++seq}"></p>`); box.append(e); }
    e.textContent = msg; field.setAttribute('aria-invalid', 'true'); field.setAttribute('aria-describedby', e.id);
  }
  D.addEventListener('input', (e) => { if (e.target.hasAttribute && e.target.hasAttribute('data-bad')) mark(e.target, ''); });
  D.addEventListener('change', (e) => { if (e.target.hasAttribute && e.target.hasAttribute('data-bad')) mark(e.target, ''); });

  /* 상담 폼 공통 확인: 성함·연락처·동의. 빠진 곳을 모두 표시하고 첫 칸으로 옮겨 간다. 문제가 없으면 true */
  const F = {
    ko: ['성함을 적어 주세요.', '연락처를 적어 주세요.', '번호 자릿수를 확인해 주세요. 예: 010-1234-5678', '개인정보 수집·이용에 동의해 주셔야 접수할 수 있습니다.'],
    en: ['Please enter your name.', 'Please enter your phone number.', 'Please check the phone number.', 'Please agree to the privacy terms.'],
    ja: ['お名前を入力してください。', '電話番号を入力してください。', '電話番号をご確認ください。', '個人情報の取り扱いに同意してください。'],
  }[L];
  function check(form) {
    const f = form.elements, name = f.name.value.trim(), phone = f.phone.value.trim();
    const list = [[f.name, name ? '' : F[0]], [f.phone, !phone ? F[1] : telOk(phone) ? '' : F[2]], [f.consent, f.consent.checked ? '' : F[3]]];
    const bad = list.find((x) => x[1]), bar = form.closest('.lk-bar'); // 화면 아래 한 줄짜리 폼은 자리가 좁아 먼저 채울 칸 하나만 그 칸 위에 알린다
    list.forEach((x) => { if (!bar || x !== bad) mark(x[0], bar ? '' : x[1]); }); if (!bad) return true; if (bar) mark(bad[0], bad[1]);
    if (bar) { const e = form.querySelector('.k-err'); if (e && e.parentElement === form) e.style.left = bad[0].offsetLeft + 'px'; }
    bad[0].focus(); return false;
  }

  /* ── 상단 메뉴는 PC 에서 늘 떠 있다(2026-12-29). 좁거나 낮은 화면에서만 내려가는 동안 치우고(.k-down. 폭 641~1140px 이고 높이가 480px 를 넘으면 바로가기·찾기 판·목차처럼 둘째 줄이 있는 페이지만), 24px 넘게 올라가면 되돌린다. 많이 내려오면 '맨 위로' 버튼을 보인다 ── */
  function scrolls() {
    let y0 = null, up = 0, raf = 0, hold = 0; const small = matchMedia('(max-width:1140px),(max-height:480px)'); small.addEventListener('change', () => { if (!small.matches) H.classList.remove('k-down'); });
    const head = D.querySelector('main .page-header,.hero,.kv'); let past = 0; addEventListener('resize', () => { past = 0; }); // 머리 높이는 처음 필요할 때 잰다(여는 동안 배치 계산을 재촉하지 않게)
    const run = () => {
      raf = 0; const y = scrollY, now = performance.now(); if (y0 == null) { y0 = y; if (y > 200 && small.matches && now < hold) H.classList.add('k-down'); } const d = y - y0; if (!past) past = head ? Math.max(200, head.offsetTop + head.offsetHeight - 80) : 340; H.classList.toggle('k-far', y > innerHeight * 1.2); H.classList.toggle('k-past', y > past); if (Math.abs(d) < 2) return; y0 = y;
      if (D.querySelector('.nav-mobile-panel.is-open,.nav-g.is-open')) return; const jumping = now < hold; if (jumping) hold = Math.max(hold, now + 200); // 멀리 옮겨 갈 때는 1.1초를 넘긴다. 움직이는 동안에는 계속 붙잡는다
      if (d > 0) { up = 0; if (y > 200 && small.matches) H.classList.add('k-down'); } else if (!jumping) { up -= d; if (up > 24 || y < 120) H.classList.remove('k-down'); } if (y < 120 && (!jumping || d < 0)) H.classList.remove('k-down');
    };
    // #주소로 들어온 화면은 내려와 있는 것으로 본다. 글꼴과 그림이 자리를 잡으며 조금 되올라가도 메뉴바를 꺼내지 않는다(찾아온 자리를 가린다)
    const aimed = () => { if (location.hash.length > 1) hold = performance.now() + 1500; }; aimed(); addEventListener('load', aimed, { once: true }); addEventListener('hashchange', aimed);
    // 쪽 안 링크로 위쪽 구역에 갈 때 상단 메뉴가 되돌아와 제목을 가리지 않게 잠깐 붙잡는다
    D.addEventListener('click', (e) => { const a = e.target.closest && e.target.closest('a[href^="#"]:not(.skip-link)'); if (a && a.getAttribute('href').length > 1) { hold = performance.now() + 1100; if (small.matches && H.classList.contains('k-jump')) H.classList.add('k-down'); } });
    ['wheel', 'touchstart', 'keydown'].forEach((n) => addEventListener(n, () => { hold = 0; }, { passive: true })); // 손으로 움직이기 시작하면 놓는다
    // 입력칸이나 푸터가 보이는 동안에는 떠 있는 버튼을 감춘다(가림 방지)
    if ('IntersectionObserver' in window) { const on = new Set(), io = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? on.add(e.target) : on.delete(e.target))); H.classList.toggle('k-form', on.size > 0); }, { rootMargin: '-30% 0px -12% 0px' }); D.querySelectorAll('main [data-lead-form], main .consult-form, .footer').forEach((e) => io.observe(e)); }
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(run); }, { passive: true }); D.addEventListener('focusin', (e) => { if (e.target.closest && e.target.closest('.k-header')) H.classList.remove('k-down'); }); raf = requestAnimationFrame(run);
  }

  /* ── 사진 줄(자동 롤링) ── 쉬지 않고 이어서 천천히 흐른다. 이전·다음 버튼, 몇 번째인지, 멈춤 버튼, 끌어서 넘기기도 된다.
     끝에 닿으면 첫 칸이 이어진다. 칸을 복사하지 않고 화면 밖으로 나간 칸을 반대쪽 끝으로 옮긴다(같은 글이 두 번 읽히지 않고, 관리자에서 고친 값도 그대로 남는다).
     칸이 모자라 이을 수 없는 줄은 끝까지 흘러갔다가 잠시 쉬고 되돌아온다.
     저절로 흐르지 않는 때: 화면 밖, 다른 탭, 창이 떠 있을 때, 손가락이나 마우스가 줄을 움직일 때, 줄 안의 글을 골라 두었을 때, 화면을 확대해 볼 때, 키보드로 보는 중, 멈춤을 눌렀을 때.
     기기에서 '동작 줄이기'를 켠 사람에게는 재생 버튼을 누르기 전까지 움직이지 않는다.
     root 안의 track(넘치는 줄)과 그 자식들이 대상.
     o: { track, label(줄 이름), name(버튼 묶음에만 쓰는 이름), head(버튼을 넣을 곳. 없으면 줄 바로 아래), sec(빠르기. 한 칸이 sec×0.9초쯤에 지나간다. 숫자나 함수), each(보이는 것만 셀 때의 선택자) } */
  const mouse = { x: -1, y: -1, t: -1e4 }; // 페이지를 굴릴 때 멈춰 있는 마우스 밑으로 줄이 지나가면 움직인 것으로 치지 않는다
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && (e.clientX !== mouse.x || e.clientY !== mouse.y)) { mouse.x = e.clientX; mouse.y = e.clientY; mouse.t = performance.now(); } }, { capture: true, passive: true });
  let hand = false; // 마지막으로 줄을 만진 것이 손(마우스·손가락)인지. 마우스로 창을 열고 Esc 로 닫거나 누른 뒤 스페이스로 페이지를 내리면, 브라우저는 키보드로 보는 중으로 여겨 줄이 멈춰 있게 된다
  addEventListener('pointerdown', () => { hand = true; }, { capture: true, passive: true });
  addEventListener('keydown', (e) => { if (!stack.length && (e.key === 'Tab' || (/^Arrow(Left|Right)$/.test(e.key) && e.target.classList && e.target.classList.contains('k-rail')))) hand = false; }, true); // 창 안에서 누른 화살표는 치지 않는다
  function rail(root, o) {
    if (!root || root.dataset.kRail) return null; root.dataset.kRail = '1'; o = o || {};
    const track = typeof o.track === 'string' ? root.querySelector(o.track) : o.track || root; if (!track) return null;
    const name = o.name || o.label || track.getAttribute('aria-label') || '';
    const nav = one(`<div class="k-rail-nav" role="group" aria-label="${esc((name ? name + ' ' : '') + W.rail)}"><button type="button" aria-label="${W.prev}">${icon('left')}</button><span class="k-rail-no" aria-hidden="true"></span><button type="button" aria-label="${W.next}">${icon('right')}</button><button type="button" class="k-rail-p"></button></div>`);
    const [prev, no, next, sw] = nav.children; nav.hidden = true; track.classList.add('k-rail');
    if (o.head) o.head.append(nav); else { nav.classList.add('is-under'); track.after(nav); }

    let bound = false, loop = false, on = !calm.matches, asked = false, seen = false, near = false, down = false, was = null; // bound: 관리자 값이 제자리에 들어간 뒤(그 전에 칸 순서를 바꾸면 값이 옆 칸으로 간다)
    let held = 0, timer = 0, idle = 0, raf = 0, size = '', now = null, tw = null, way = 1, lastX = 0;
    let fl = null, mine = null, cache = null, dir = 1, fresh = false; // fl: 흐르는 중(fl.belt 가 있으면 그래픽카드가 옮기는 중), fresh: 방금 칸을 옮겼다(그 장면에는 줄을 세워 둔다), mine: 흐름이 마지막으로 놓은 자리(그대로 서 있으면 칸을 맞추려고 움직이지 않는다), dir: 이을 수 없는 줄이 가는 쪽
    const kids = () => [...track.children], items = () => kids().filter((e) => e.offsetWidth && (!o.each || e.matches(o.each))), ring = (l) => [...l].sort((a, b) => a.kNo - b.kNo);
    const pad = () => parseFloat(getComputedStyle(track).scrollPaddingLeft) || 0, at = (e) => e.getBoundingClientRect().left - track.getBoundingClientRect().left - pad(); // 0 이면 맨 앞자리
    const read = () => { const k = track.getBoundingClientRect().left, p = pad(); return { w: track.clientWidth, c: items().map((e) => { const r = e.getBoundingClientRect(); return { e, l: r.left - k, r: r.right - k, at: r.left - k - p }; }) }; };
    const end = () => track.scrollWidth - track.clientWidth - track.scrollLeft < 4;
    const lead = () => { const { c } = read(); if (!c.length) return null; return !loop && track.scrollLeft > 4 && end() ? c[c.length - 1].e : c.reduce((a, b) => (Math.abs(b.at) < Math.abs(a.at) ? b : a)).e; };
    const keys = () => { const a = D.activeElement; return !hand && !!a && track.contains(a) && a.matches(':focus-visible'); };
    const show = () => { const l = ring(items()); if (now) no.textContent = (l.indexOf(now) + 1) + ' / ' + l.length; };

    // 칸 하나를 반대쪽 끝으로 옮긴다. 눈에 보이는 자리는 그대로 둔다
    const put = (e, before) => { track.classList.add('is-roll'); /* 칸을 옮기는 동안 브라우저가 자리를 맞추려고 줄을 튕기지 않게 */ const ref = items().find((x) => x !== e), a = ref.getBoundingClientRect().left; if (track.moveBefore) track.moveBefore(e, before); else track.insertBefore(e, before); const d = ref.getBoundingClientRect().left - a; if (d) track.scrollLeft += d; cache = null; fresh = true; return d; };
    // 가는 쪽에 빈자리가 보이기 전에 채운다
    const feed = (d) => {
      let sum = 0; if (!loop) return sum;
      for (let n = 0; n < 20; n++) { const { w, c } = read(), a = c[0], z = c[c.length - 1]; if (d > 0 && z.r < w + 1 && a.r <= .5) sum += put(a.e, null); else if (d < 0 && a.l > -1 && z.l >= w - .5) sum += put(z.e, a.e); else break; }
      return sum;
    };
    // 갈 쪽에 칸을 미리 채운다. 줄이 움직이는 그 순간에 옮기면 브라우저가 화면이 밀린 것(CLS)으로 세므로, 옮기는 순간에는 줄을 세워 둔다
    const prep = (d) => { let sum = 0; if (loop) for (let n = 0; n < 20; n++) { const { w, c } = read(), a = c[0], z = c[c.length - 1]; if (d > 0 && z.r < w + d + 1 && a.r <= .5) sum += put(a.e, null); else if (d < 0 && a.l > d - 1 && z.l >= w - .5) sum += put(z.e, a.e); else break; } return sum; };
    // 서 있을 때는 양쪽에 숨은 칸 수를 고르게 해, 어느 쪽으로 밀어도 이어진다
    const even = () => {
      if (!loop || tw || fl || down || keys()) return;
      for (let n = 0; n < 20; n++) {
        const { w, c } = read(), a = c[0], z = c[c.length - 1], L = c.filter((k) => k.r <= .5).length, R = c.filter((k) => k.l >= w - .5).length;
        if ((a.l > c[1].l - a.r + 1 && R) || R > L + 1) put(z.e, a.e); else if ((z.r < w - 1 && L) || L > R + 1) put(a.e, null); else break;
      }
    };

    const soft = (p) => (p < .5 ? 4 * p * p * p : 1 - Math.pow(2 - 2 * p, 3) / 2), quick = (p) => 1 - Math.pow(1 - p, 3);
    const halt = (tip) => { if (tw) { cancelAnimationFrame(tw.raf); tw = null; } if (fl) { dock(tip); cancelAnimationFrame(fl.raf); fl = null; arm(300); } }, still = () => mine != null && Math.abs(track.scrollLeft - mine) < 1;
    const slide = (dist, ms, to, fix) => { // dist 만큼 움직여 to 를 맨 앞자리에 세운다
      halt(); mine = null; now = to; show(); track.classList.add('is-roll'); if (!fix) prep(dist);
      const me = tw = { to, left: dist, pos: track.scrollLeft, raf: 0 }, curve = ms > 600 ? soft : quick; let t0 = 0, t1 = 0, done = 0;
      const frame = (t) => {
        if (tw !== me) return; if (ms && !t0 && fresh) { fresh = false; me.raf = requestAnimationFrame(frame); return; } if (!t0) t0 = t1 = t - 16; const f = ms && !fix ? prep(me.left) : 0; if (f) { me.pos += f; t0 += t - t1; t1 = t; me.raf = requestAnimationFrame(frame); return; } t1 = t;
        const p = ms ? Math.min(1, (t - t0) / ms) : 1, go = dist * curve(p); me.pos += go - done; done = go; me.left = dist - go; track.scrollLeft = me.pos;
        const s = fix ? 0 : feed(dist); if (s) { me.pos += s; track.scrollLeft = me.pos; }
        if (p < 1) { me.raf = requestAnimationFrame(frame); return; }
        tw = null; const off = at(to); if (off && (loop || !end())) track.scrollLeft += off; track.classList.remove('is-roll'); lastX = track.scrollLeft; ask(); clearTimeout(idle); idle = setTimeout(settle, 180); // 끝자락은 1px 도 안 움직여 scroll 신호가 없을 수 있다
      };
      if (ms) me.raf = requestAnimationFrame(frame); else frame(performance.now());
    };
    const turn = (d, hand) => {
      if (fl) halt(); const { w, c } = read(), n = c.length; if (n < 2 || nav.hidden) return; const ms = calm.matches && !asked ? 0 : hand ? 420 : 900, s = tw ? tw.left : 0; way = d;
      if (loop) { const l = ring(c.map((k) => k.e)), from = tw ? tw.to : lead(), to = l[(l.indexOf(from) + d + n) % n]; slide((tw ? s : at(from)) + d * ((d > 0 ? from : to).getBoundingClientRect().width + c[1].l - c[0].r), ms, to); return; }
      const x = track.scrollLeft, max = track.scrollWidth - w, far = x + s > max - 4, t = d > 0 ? (!far && c.find((k) => k.at - s > 4)) || c[0] : (x + s > 4 && [...c].reverse().find((k) => k.at - s < -4)) || c[n - 1];
      const goal = d > 0 && t === c[0] ? 0 : d < 0 && x + s <= 4 ? max : Math.max(0, Math.min(max, x + t.at)); slide(goal - x, ms, goal > max - 4 ? c[n - 1].e : t.e);
    };
    // 손을 뗀 뒤 두 칸 사이에 걸쳐 있으면 가던 쪽 칸에 맞춘다
    const settle = () => {
      if (tw || fl || down || nav.hidden || still()) return; even(); const { c } = read(), t = way > 0 ? c.find((k) => k.at > -.2 * (k.r - k.l)) : [...c].reverse().find((k) => k.at < .2 * (k.r - k.l));
      if (!t || Math.abs(t.at) < 2 || (!loop && end())) { track.classList.remove('is-roll'); return; } if (keys()) return; /* 걸친 채로 자리 맞춤을 켜면 줄이 한 번에 튄다 */ slide(t.at, calm.matches && !asked ? 0 : 320, t.e);
    };

    // 쭉 이어지는 흐름. 떠날 때와 설 때 0.4초만 여기서 장면마다 옮기고, 흐르는 동안은 칸마다 건 움직임을 그래픽카드에 맡긴다(glide). 그래서 페이지가 바쁠 때도 멈칫거리지 않고, 빠르기도 화면의 점 단위에 묶이지 않는다
    const plan = () => cache || (cache = (() => { const { w, c } = read(), x = track.scrollLeft; return { w, c: c.map((k) => ({ e: k.e, l: k.l + x, r: k.r + x })) }; })()); // 칸 자리를 재어 두고 칸을 옮겼을 때만 다시 잰다
    const grain = () => { const r = 1 / (window.devicePixelRatio || 1), x = track.scrollLeft; track.scrollLeft = x > 2 ? x - r : x + r; const m = Math.abs(track.scrollLeft - x); track.scrollLeft = x; return Math.abs(m - r) < .1 ? r : 1; }; // 소수 자리로 옮기지 못하는 브라우저에서는 1px 씩
    const speed = () => { const { c } = plan(), v = (c.length > 1 ? c[1].l - c[0].l : 300) / (every() / 1000) * 1.1; return v > 90 ? 90 + (v - 90) * .4 : v; }; // 1초에 몇 px. 칸이 큰 줄이 너무 빨라 보이지 않게 90 위로는 눌러 준다
    // 지나간 칸을 뒤로 보낸다. 줄이 움직이는 장면에서 옮기면 화면이 밀린 것(CLS)으로 세므로, 옮기는 장면에서는 줄을 세워 두고 그만큼은 다음 장면에서 나아간다
    const swap = (x) => { const { w, c } = plan(), a = c[0], z = c[c.length - 1]; if (c.length < 3 || a.r - x > -.5) return false; let L = 0, R = 0; c.forEach((k) => { if (k.r - x <= .5) L++; else if (k.l - x >= w - .5) R++; }); if (L <= R + 1 && z.r - x > w + 120) return false; put(a.e, null); return true; };
    // 칸마다 '왼쪽으로 가다가 화면을 벗어나면 맨 오른쪽 뒤로 이어 붙는' 움직임을 건다. 모두 같은 때에 시작한 것으로 맞춰 칸 사이가 벌어지지 않는다
    const glide = (me, gap) => {
      const { c } = plan(), n = c.length, x0 = me.pos, room = loop ? 0 : (dir > 0 ? track.scrollWidth - track.clientWidth - x0 : x0) - 60; if (!c[0].e.animate || !D.timeline || D.timeline.currentTime == null || (loop ? n < 3 : room < 120)) return false; // 이을 수 없는 줄은 끝 60px 앞까지만 맡기고, 끝에서는 천천히 선다
      const L = loop ? c[n - 1].r - c[0].l + c[1].l - c[0].r : 0, T = (loop ? L : room) / me.v * 1000, t0 = D.timeline.currentTime - gap, to = (x, offset) => ({ transform: 'translateX(' + x.toFixed(2) + 'px)', offset });
      const b = me.belt = { L, t0, s0: track.scrollLeft, v: me.v, end: loop ? Infinity : room, pad: pad(), timer: 0, c: c.map((k) => {
        const l = k.l - x0; let d = l + k.r - k.l + 2, s = 0; if (loop) { s = d <= 0 ? L : d > L ? -L : 0; d += s; } // d: 화면을 벗어나기까지의 거리, s: 이미 벗어난 칸은 처음부터 맨 뒤에
        k.e.style.setProperty('--k-g', me.t); /* 크롬: 창을 열었다 닫은 뒤에 움직임을 걸면 칸이 '누를 수 없음'으로 남는다. 값을 바꿔 칸의 스타일을 새로 셈하게 한다 */ const a = k.e.animate(loop ? [to(s, 0), to(s - d, d / L), to(s - d + L, d / L), to(s, 1)] : [to(0, 0), to(-dir * room, 1)], { duration: T, iterations: loop ? Infinity : 1, fill: 'forwards' }); a.startTime = t0; return { e: k.e, l, s, d, a };
      }) };
      const watch = () => { // 1초에 몇 번만: 멈출 까닭이 있는지, 몇 번째 칸인지 본다
        if (fl !== me || me.belt !== b) return; const x = b.v * (performance.now() - b.t0) / 1000; if (x >= b.end || !ready() || busy() || held > performance.now() || Math.abs(track.scrollLeft - b.s0) > 2) { wake(); return; }
        const e = b.c.reduce((p, q) => (Math.abs(spot(b, q, x) - b.pad) < Math.abs(spot(b, p, x) - b.pad) ? q : p)).e; if (e !== now) { now = e; show(); } b.timer = setTimeout(watch, Math.min(160, (b.end - x) / b.v * 1000 + 1)); // 이을 수 없는 줄은 맡긴 움직임이 끝나는 때에 맞춰 이어받는다
      };
      b.timer = setTimeout(watch, 160); return true;
    };
    const spot = (b, k, x) => { if (!b.L) return k.l - dir * x; const m = x % b.L; return k.l + k.s - m + (m >= k.d ? b.L : 0); }; // 흐르기 시작해 x 만큼 갔을 때 그 칸의 왼쪽 자리
    // 그래픽카드가 옮겨 둔 만큼을 줄의 실제 자리(칸 순서와 scrollLeft)로 바꾼다. 눈에 보이는 자리는 그대로다. tip: 짚었거나 초점이 간 것. 그 칸은 문서에서 옮기지 않는다(누름이나 초점이 풀리지 않게)
    const dock = (tip) => {
      const me = fl, b = me && me.belt; if (!b) return; me.belt = null; clearTimeout(b.timer);
      const t = performance.now(), x = Math.min(b.end, Math.max(0, b.v * (t - b.t0) / 1000)), gone = track.scrollLeft - b.s0, c = b.c.map((k) => ({ e: k.e, l: spot(b, k, x) - gone })); b.c.forEach((k) => k.a.cancel()); if (!c[0].e.isConnected) return;
      if (b.L) {
        c.sort((p, q) => p.l - q.l); for (let n = c.length; n && c[0].l > -1; n--) { const z = c.pop(); z.l -= b.L; c.unshift(z); }
        while (c[c.length - 1].l + c[0].l > track.clientWidth) { const z = c.pop(); z.l -= b.L; c.unshift(z); } // 오른쪽에 더 많이 숨어 있는 동안만 한 칸씩 왼쪽으로 옮긴다. 방금 지나간 칸을 반대로 밀어 다시 볼 수 있고, 어느 쪽으로 밀어도 이어진다
        const l = items(), i = l.indexOf(c[0].e), head = l.slice(0, Math.max(0, i)), keep = tip && head.some((e) => e.contains(tip)); (keep ? l.slice(i) : head).forEach((e) => { const to = keep ? head[0] : null; if (track.moveBefore) track.moveBefore(e, to); else track.insertBefore(e, to); });
      }
      const off = c[0].e.getBoundingClientRect().left - track.getBoundingClientRect().left - c[0].l; if (off) track.scrollLeft += off; cache = null; fresh = true; me.pos = mine = track.scrollLeft; me.acc = 0; me.t = t;
    };
    const wake = () => { const me = fl; if (me && me.belt) { dock(); me.raf = requestAnimationFrame(me.frame); } }; // 흐름을 여기로 되찾아 와서 천천히 세우거나 이어 간다
    const flow = () => {
      if (tw || fl) return; track.classList.add('is-roll'); track.querySelectorAll('img[loading=lazy]').forEach((m) => { m.loading = 'eager'; }); // 곧 모두 지나가므로 미리 받아 둔다
      const me = fl = { g: 0, acc: 0, lost: 0, t: 0, tick: 0, u: grain(), v: speed(), raf: 0, stop: false, belt: null, frame: null }; me.pos = track.scrollLeft; mine = me.pos;
      const frame = me.frame = (t) => {
        if (fl !== me || me.belt) return; me.raf = requestAnimationFrame(frame); if (!me.t) { me.t = me.tick = t; return; }
        const gap = Math.max(0, Math.min(64, t - me.t)), x = track.scrollLeft; me.t = t; if (Math.abs(x - me.pos) > 2) me.pos = mine = x; // 찾기나 초점으로 줄이 옮겨졌으면 그 자리에서 이어 간다
        if (t - me.tick > 120) { me.tick = t; me.stop = busy(); now = lead(); show(); }
        const go = ready() && !me.stop && held <= performance.now(); me.g = Math.max(0, Math.min(1, me.g + (go ? gap : -gap) / 400));
        if (!me.g && !go) { fl = null; cancelAnimationFrame(me.raf); now = lead(); show(); arm(me.stop ? 600 : Math.max(60, held - performance.now())); return; }
        if (go && me.g === 1 && glide(me, gap)) { cancelAnimationFrame(me.raf); return; }
        if (fresh) { fresh = false; me.lost += me.v * gap / 1000 * me.g * me.g * (3 - 2 * me.g); return; } // 방금 칸을 옮긴 장면
        const max = loop ? 0 : track.scrollWidth - track.clientWidth, left = loop ? 99 : dir > 0 ? max - me.pos : me.pos, dx = me.v * gap / 1000 * me.g * me.g * (3 - 2 * me.g) * Math.min(1, .15 + left / 40);
        if (loop && swap(me.pos)) { fresh = false; me.pos = mine = track.scrollLeft; me.lost += dx; return; }
        if (left <= .6) { fl = null; cancelAnimationFrame(me.raf); dir = -dir; now = lead(); show(); arm(1500); return; } // 이을 수 없는 줄: 끝에서 쉬었다가 되돌아온다
        me.acc += (dx + me.lost) / me.u; me.lost = 0; const k = Math.floor(me.acc + 1e-6); if (!k) return;
        me.acc -= k; me.pos += (loop ? 1 : dir) * k * me.u; if (!loop) me.pos = Math.max(0, Math.min(max, me.pos)); mine = me.pos; track.scrollLeft = me.pos;
      };
      me.raf = requestAnimationFrame(frame);
    };

    // 언제 흐를지
    const rest = (ms) => { held = Math.max(held, performance.now() + ms); wake(); };
    const every = () => Math.max(2, Math.min(60, +(typeof o.sec === 'function' ? o.sec() : o.sec) || 4)) * 1000;
    const ready = () => on && seen && bound && !D.hidden && !nav.hidden, arm = (ms) => { clearTimeout(timer); timer = ready() ? setTimeout(start, ms == null ? 600 : ms) : 0; };
    const picked = () => { const s = getSelection(); return !!s && !s.isCollapsed && track.contains(s.anchorNode); }, zoomed = () => !!window.visualViewport && visualViewport.scale > 1.1;
    const busy = () => !!(down || stack.length || H.classList.contains('k-lock') || keys() || picked() || zoomed() || getComputedStyle(nav).visibility === 'hidden');
    const start = () => { const b = tw || busy() ? 600 : held - performance.now(); if (b > 0) arm(b); else flow(); };
    const paint = () => { sw.innerHTML = icon(on ? 'pause' : 'play'); sw.setAttribute('aria-label', on ? W.stop : W.play); };
    sw.onclick = () => { on = !on; asked = on; held = 0; paint(); arm(250); }; paint();
    prev.onclick = () => { rest(2500); turn(-1, true); arm(); }; next.onclick = () => { rest(2500); turn(1, true); arm(); };
    calm.addEventListener('change', () => { on = !calm.matches; asked = false; paint(); arm(); }); D.addEventListener('visibilitychange', () => arm());

    // 폭이나 칸 수가 달라지면 이어서 돌 수 있는지 다시 본다. 이을 수 없으면 원래 순서로 되돌린다
    const back = () => { const k = kids(); if (k.some((e, i) => i && k[i - 1].kNo > e.kNo)) { ring(k).forEach((e) => track.append(e)); track.scrollLeft = 0; now = null; } };
    const fit = () => {
      const k = kids(); if (k.some((e) => e.kNo == null)) { halt(); k.forEach((e, i) => { e.kNo = i; }); track.scrollLeft = 0; now = null; size = ''; } // 목록이 새로 채워졌다
      const l = items(), s = () => track.clientWidth + '/' + l.length + '/' + (l[0] ? l[0].offsetWidth : 0); if (down || s() === size) return; const was0 = size.split('/'), kept = mine != null && !!was0[2] && +was0[1] === l.length && +was0[2] === (l[0] ? l[0].offsetWidth : 0); /* 창이 열리고 닫히며 스크롤 막대만큼 폭이 달라진 것뿐이면 흐르던 자리를 지킨다 */ halt(); cache = null; if (!kept) { mine = null; track.classList.remove('is-roll'); }
      if (bound) { track.classList.add('is-loop'); const { w, c } = read(), a = c[0], z = c[c.length - 1]; loop = c.length > 2 && z.r - a.r > w + 2 && z.l - a.l > w + 2; if (!loop) { track.classList.remove('is-loop'); back(); } }
      size = s(); if (loop) { if (!kept && now && l.includes(now)) track.scrollLeft += at(now); even(); if (kept) mine = track.scrollLeft; } else if (now && !kept) { clearTimeout(idle); idle = setTimeout(settle, 180); } run(); arm();
    };
    const run = () => {
      raf = 0; if (tw || fl) return; nav.hidden = track.scrollWidth - track.clientWidth < 8;
      if (nav.hidden !== was) { was = nav.hidden; if (was) track.removeAttribute('tabindex'); else track.tabIndex = 0; if (o.label) { if (was) { track.removeAttribute('role'); track.removeAttribute('aria-label'); } else { track.setAttribute('role', 'group'); track.setAttribute('aria-label', o.label); } } } // 넘칠 것이 없는 폭에서는 Tab 이 서지 않게
      if (was) return; now = lead(); show(); ahead();
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(run); };
    // 옆에 숨은 사진은 브라우저가 화면에 들어와야 받는다. 줄이 화면 가까이 오면 다음 두 칸과 앞 한 칸을 미리 받아, 넘길 때 빈 칸이 보이지 않게 한다
    const ahead = () => {
      if (!near) return; const { w, c } = read(), v = c.filter((k) => k.r > 4 && k.l < w - 4); if (!v.length) return; const l = ring(c.map((k) => k.e)), n = l.length, i = l.indexOf(v[v.length - 1].e), j = l.indexOf(v[0].e);
      [i + 1, i + 2, j - 1 + n].forEach((x) => l[x % n].querySelectorAll('img[loading=lazy]').forEach((m) => { m.loading = 'eager'; }));
    };
    new IntersectionObserver((v) => { near = v[v.length - 1].isIntersecting; ahead(); }, { rootMargin: '200px 0px' }).observe(track);
    new IntersectionObserver((v) => { const e = v[v.length - 1], s = e.intersectionRatio >= .4 || e.intersectionRect.height > innerHeight * .4; if (s !== seen) { seen = s; arm(600); } }, { threshold: [0, .2, .4, .6] }).observe(track); // 화면에 들어오면 곧 흐르기 시작한다
    new ResizeObserver(fit).observe(track, { box: 'border-box' }); /* 넓은 창에서는 안쪽 여백만 늘어나므로 테두리까지의 폭을 본다 */ new MutationObserver(fit).observe(track, { childList: true });
    const bind = () => { if (!bound) { bound = true; size = ''; fit(); } }; cmsReady(bind); setTimeout(bind, 6000);

    track.addEventListener('scroll', () => { const x = track.scrollLeft; if (tw || fl || still()) { lastX = x; return; } mine = null; if (Math.abs(x - lastX) > 1) way = x > lastX ? 1 : -1; lastX = x; ask(); clearTimeout(idle); idle = setTimeout(settle, 180); }, { passive: true });
    track.addEventListener('wheel', (e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) { halt(); rest(2500); } }, { passive: true });
    track.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && performance.now() - mouse.t < 50) rest(4000); }, { passive: true }); track.addEventListener('pointerleave', (e) => { if (down || e.pointerType !== 'mouse') return; const t = performance.now(); if (held > t + 700) { held = t + 700; arm(700); } });
    // 손가락: 줄을 옆으로 밀었을 때만 오래 쉰다. 사진 위에서 페이지를 내린 것이면 곧 다시 움직인다
    let tx = 0, ty = 0, side = false;
    track.addEventListener('touchstart', (e) => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; side = false; down = true; halt(e.target); ['touchend', 'touchcancel'].forEach((n) => e.target.addEventListener(n, up, { once: true, passive: true })); }, { passive: true }); // 짚은 칸이 새 목록으로 바뀌어 사라지면 떼는 신호가 줄까지 올라오지 않는다. 짚은 것에도 걸어 둔다
    track.addEventListener('touchmove', (e) => { const x = Math.abs(e.touches[0].clientX - tx); if (x > 8 && x > Math.abs(e.touches[0].clientY - ty)) side = true; }, { passive: true });
    const up = () => { if (!down) return; down = false; rest(side ? 2500 : 700); clearTimeout(idle); idle = setTimeout(settle, 180); fit(); };
    ['touchend', 'touchcancel'].forEach((n) => track.addEventListener(n, up, { passive: true }));
    // 키보드: 줄에 들어올 때와 줄에서 칸으로 들어갈 때, 지금 보이는 칸이 첫 칸이 되게 돌려 놓는다. 탭으로 옮긴 칸이 걸쳐 있으면 다 보이게 넘긴다
    const land = (tip) => { if (fl) { halt(tip); now = lead(); show(); } if (tw) { const t = tw.to; halt(); track.scrollLeft += at(t); track.classList.remove('is-roll'); } }, front = () => { land(); const l = items(), i = l.indexOf(now); if (loop && i > 0) l.slice(0, i).forEach((x) => put(x, null)); };
    track.addEventListener('keydown', (e) => { if (e.target !== track) return; if (e.key === 'Tab' && !e.shiftKey) front(); if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return; e.preventDefault(); turn(e.key === 'ArrowRight' ? 1 : -1, true); });
    track.addEventListener('focusin', (e) => {
      if (!e.target.matches(':focus-visible')) return; land(e.target); if (e.target === track) { front(); if (now && Math.abs(at(now)) > 2) slide(at(now), calm.matches ? 0 : 320, now, true); return; }
      const it = items().find((x) => x.contains(e.target)); if (it) requestAnimationFrame(() => { const r = it.getBoundingClientRect(), k = track.getBoundingClientRect(); if (r.left < k.left + pad() - 2 || r.right > Math.min(k.right, H.clientWidth) + 2) slide(at(it), calm.matches ? 0 : 320, it, true); });
    });
    track.addEventListener('focusout', () => { rest(1500); clearTimeout(idle); idle = setTimeout(settle, 300); });
    // 마우스로 끌기: 6px 넘게 움직였을 때만 끌기로 보고, 그때 따라오는 누름은 무시한다(카드 누르기를 막지 않게)
    let x0 = null, s0 = 0, moved = false;
    track.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.button) return; halt(e.target); x0 = e.clientX; s0 = track.scrollLeft; moved = false; down = true; });
    addEventListener('pointermove', (e) => { if (x0 == null) return; if (!(e.buttons & 1)) { lift(); return; } /* 떼는 신호가 오지 않았다(맥의 Ctrl+클릭) */ const d = e.clientX - x0; if (!moved && Math.abs(d) < 6) return; if (!moved) { moved = true; mine = null; track.classList.add('is-drag'); } const x = track.scrollLeft; if (s0 - d !== x) way = s0 - d > x ? 1 : -1; track.scrollLeft = s0 - d; s0 += feed(way); });
    const lift = () => { if (x0 == null) return; x0 = null; down = false; if (moved) { rest(2500); track.classList.add('is-roll'); track.classList.remove('is-drag'); setTimeout(() => { moved = false; }, 0); } fit(); settle(); };
    addEventListener('pointerup', lift); addEventListener('pointercancel', lift);
    track.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true); track.addEventListener('dragstart', (e) => e.preventDefault());
    fit(); return { refresh: fit, go: (d) => turn(d, true) };
  }

  /* ── 사진을 누르면 크게: <button class="k-shot" data-cap="설명"><img></button>. 같은 [data-shots] 묶음끼리 넘겨 본다 ── */
  function shots(root) {
    root.addEventListener('click', (e) => {
      const b = e.target.closest('.k-shot'); if (!b || b.classList.contains('k-noimg')) return; const box = b.closest('[data-shots]') || b, list = box === b ? [b] : [...box.querySelectorAll('.k-shot:not(.k-noimg)')].filter((x) => x.offsetParent);
      photos(list.map((x) => { const im = x.querySelector('img'); return { src: x.dataset.full || im.currentSrc || im.src, alt: im.alt, cap: x.dataset.cap || im.alt, end: x.dataset.at === 'end' }; }), list.indexOf(b)); // data-at="end": 옆으로 긴 사진을 오른쪽 끝부터 보여 준다
    });
  }

  /* ── 펼친 답(.faq-item): 여닫을 때 높이는 main.js 가 적는다. 다 펴지면 높이를 풀어 두어, 글이 늦게 바뀌거나 화면을 돌려도 끝이 잘리지 않게 한다 ── */
  function answers() {
    D.addEventListener('click', (e) => {
      const q = e.target.closest && e.target.closest('.faq-q'), it = q && q.closest('.faq-item'), a = it && it.querySelector('.faq-a'); if (!a) return;
      if (it.classList.contains('is-open')) { a.style.maxHeight = a.scrollHeight + 'px'; void a.offsetHeight; return; }
      if (!a.style.maxHeight) a.style.maxHeight = '0px'; // 높이가 적혀 있지 않으면 펼쳐지는 움직임이 없다
      setTimeout(() => { if (it.classList.contains('is-open')) a.style.maxHeight = 'none'; }, 420); // 움직임을 줄인 화면에서는 transitionend 가 오지 않는다
    }, true);
    D.addEventListener('transitionend', (e) => { const a = e.target; if (e.propertyName === 'max-height' && a.classList && a.classList.contains('faq-a') && a.parentElement.classList.contains('is-open')) a.style.maxHeight = 'none'; });
  }

  /* ── 글자만 크게 쓰는 휴대폰(글자 크기 설정) ── CSS 의 px 는 그대로라, 20px 로 적은 글자의 실제 폭을 재서 안다. 묶은 말(.nb)을 풀고 아래 메뉴 글자를 칸에 맞춘다(ui-kit.css .k-big) */
  function big() {
    const t = '우동키노야 1551-8748', x = D.createElement('canvas').getContext('2d'), s = D.createElement('span'); if (!x) return; x.font = '20px sans-serif';
    s.textContent = t; s.setAttribute('aria-hidden', 'true'); s.style.cssText = 'position:absolute;left:0;top:0;visibility:hidden;white-space:nowrap;letter-spacing:0;font:20px/1 sans-serif'; D.body.append(s);
    H.classList.toggle('k-big', s.offsetWidth / x.measureText(t).width > 1.35); s.remove();
  }

  window.KUI = { dialog, photos, toast, copy, json, num, skel, skelAll, ink, spy, scroller, rail, tabs, reveal, lens, noren, tally, spin, mark, check, search, alt, place, icon, esc, one, frag, ready, calm, fine, base: BASE, lang: L, words: W, get open() { return stack.length; } };

  function start() {
    H.classList.toggle('k-jump', !!D.querySelector('main > .section-jump'));
    footer(); header(); logoTone(); scrolls(); shots(D); answers();
    D.querySelectorAll('[data-lens]').forEach(lens);
    D.querySelectorAll('.section-jump').forEach((n) => { const row = n.querySelector('.k-scroller') || n.querySelector('.section-jump-links'); spy(n); ink(row); scroller(row); });
    D.querySelectorAll('main > .section-jump,.fq-bar').forEach(stuck); D.querySelectorAll('.faq-category-tabs,.mobile-bottom-nav').forEach((n) => ink(n)); D.querySelectorAll('.k-chips.is-scroll').forEach(scroller);
    D.querySelectorAll('[data-k-tabs]').forEach((n) => tabs(n));
    skelAll(D); noren(D); tally(D.querySelectorAll('main :is(.k-num,.is-val:not(p),.is-val > b,.hm-up dl,.fc-bars,.gd-bars,.fc-spec b,.is-sum b)')); hashOpen(); addEventListener('hashchange', hashOpen);
    // 나중에 채워지는 목록(영상·소식·매장)도 같은 자리 표시를 쓴다
    let raf = 0; new MutationObserver((m) => { if (!raf && m.some((x) => x.addedNodes.length && x.addedNodes[0].kNo == null)) raf = requestAnimationFrame(() => { raf = 0; skelAll(D); noren(D); }); }).observe(D.querySelector('main') || D.body, { childList: true, subtree: true });
    if (innerWidth <= 900 || matchMedia('(pointer:coarse)').matches) addEventListener('load', () => setTimeout(big, 300), { once: true });
    D.dispatchEvent(new CustomEvent('kui:ready'));
  }
  ready(start);
})();
