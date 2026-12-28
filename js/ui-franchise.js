/* 창업안내·창업비용(2026-12-28): 모델 탭 기억, 견적표 펼치기(휴대폰), 대표 말씀 창, 리뉴얼 사례 넘겨 보기 */
(function () {
  'use strict';
  var K = window.KUI, D = document; if (!K) return;
  K.ready(function () { tabs(); swipe(); costRows(); letter(); renewals(); plainTables(); models(); keepDots(); settle(); });

  // 고른 모델을 기억해 새로 고치거나 뒤로 돌아와도 그대로 보인다. 다른 칸의 사진은 탭에 손이 가면 미리 받는다
  function tabs() {
    var list = D.querySelector('.fc-model [data-k-tabs]'); if (!list) return;
    var panes = [].slice.call(D.querySelectorAll('.fc-pane'));
    var warm = function (p) { if (p) p.querySelectorAll('img[loading="lazy"]').forEach(function (im) { im.loading = 'eager'; }); };
    list.addEventListener('pointerover', function (e) { var t = e.target.closest('[role="tab"]'); if (t) warm(D.getElementById(t.getAttribute('aria-controls'))); });
    list.addEventListener('kui:tab', function (e) {
      var p = e.detail.panel; warm(p); p.querySelectorAll('.k-photo > img').forEach(function (im) { K.skel(im.parentElement, im); });
      var see = p.querySelector('.fc-see'); if (see) see.scrollLeft = 0;
      try { history.replaceState(Object.assign({}, history.state, { fcModel: p.id }), ''); } catch (x) {}
    });
    var last = history.state && history.state.fcModel;
    if (last && !location.hash && panes.some(function (p) { return p.id === last; })) K.tabs(list).pick(last);
  }

  // 휴대폰에서 옆으로 넘기는 사진과 그림: 키보드로도 넘길 수 있게 초점을 받게 한다
  function swipe() {
    var ss = D.querySelectorAll('.fc-see'), mq = matchMedia('(max-width:600px)'); if (!ss.length) return;
    var run = function () { ss.forEach(function (s) { if (mq.matches) { s.tabIndex = 0; s.setAttribute('role', 'group'); s.setAttribute('aria-label', '사진과 그림, 옆으로 넘겨 보기'); } else ['tabindex', 'role', 'aria-label'].forEach(function (a) { s.removeAttribute(a); }); }); };
    run(); mq.addEventListener('change', run);
  }

  // 견적표: 휴대폰에서는 이름을 누르면 포함 내역이 펼쳐진다. 넓은 화면으로 바뀌면 원래 표로 되돌린다
  function costRows() {
    var t = D.querySelector('.fc-cost-t'); if (!t) return; var body = t.tBodies[0], mq = matchMedia('(max-width:760px)'), n = 0, busy = false;
    function wrap(tr) {
      var th = tr.cells[0], td = tr.cells[1]; if (!th || !td || th.querySelector('.fc-more')) return;
      var b = K.one('<button type="button" class="fc-more" aria-expanded="false"></button>'), w = K.one('<div class="fc-more-b"><div></div></div>'); w.id = 'fc-more-' + (++n); b.setAttribute('aria-controls', w.id);
      var name = D.createElement('span'); while (th.firstChild) name.append(th.firstChild); b.append(name); th.append(b); while (td.firstChild) w.firstChild.append(td.firstChild); td.append(w); w.inert = true;
      b.onclick = function () { var on = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', String(on)); tr.classList.toggle('is-open', on); w.inert = !on; };
    }
    function open(tr) {
      var b = tr.querySelector('.fc-more'), w = tr.querySelector('.fc-more-b'); if (!b || !w) return;
      var name = b.firstChild; while (name.firstChild) b.parentNode.insertBefore(name.firstChild, b); b.remove(); var td = w.parentNode; while (w.firstChild.firstChild) td.insertBefore(w.firstChild.firstChild, w); w.remove(); tr.classList.remove('is-open');
    }
    function run() { if (busy) return; busy = true; [].forEach.call(body.rows, mq.matches ? wrap : open); roles(t, mq.matches); Promise.resolve().then(function () { busy = false; }); }
    run(); if (mq.matches) { var f = body.querySelector('.fc-more'); if (f) f.click(); } // 첫 줄은 펼쳐 두어 누르면 열린다는 것을 보여 준다
    mq.addEventListener('change', run); new MutationObserver(run).observe(body, { childList: true }); // 관리자 글이 나중에 채워져도 다시 맞춘다
  }

  // 대표가 드리는 말씀: 화면에는 세 문장, 전문은 창에서
  function letter() {
    var b = D.querySelector('[data-fc-letter]'), src = D.querySelector('.fc-letter-b'), h = D.querySelector('.fc-letter h3'); if (!b || !src) return; b.hidden = false;
    b.addEventListener('click', function () {
      var c = src.cloneNode(true); c.removeAttribute('data-cms'); c.removeAttribute('data-cms-label');
      var box = D.createElement('div'); if (h) { var t = D.createElement('h3'); t.innerHTML = h.innerHTML; box.append(t); } box.append(c); box.append(K.one('<p class="fc-letter-n">우동키노야 대표 김민찬</p>'));
      var d = K.dialog({ kind: 'modal', title: '대표가 드리는 말씀', body: box, cls: 'fc-letter-d', foot: '<a class="k-btn" href="' + new URL('contact/', K.base).href + '" data-lk-open data-lk-memo="창업안내 페이지, 대표 말씀을 읽고 문의" data-label="franchise_letter" data-k-close>창업 상담 신청</a>' }).open();
      d.el.querySelector('.k-dlg-f [data-lk-open]').addEventListener('click', function () { d.el.close(); }); // 먼저 닫아 두어야 상담 창을 닫은 뒤 초점이 이 단추로 돌아온다
    });
  }

  // 휴대폰에서 줄 배치를 바꾸면 표의 뜻이 사라지므로 역할을 적어 둔다
  function roles(t, on) {
    var set = function (sel, r) { t.querySelectorAll(sel).forEach(function (e) { on ? e.setAttribute('role', r) : e.removeAttribute('role'); }); };
    on ? t.setAttribute('role', 'table') : t.removeAttribute('role'); set('thead,tbody,tfoot', 'rowgroup'); set('tr', 'row'); set('thead th', 'columnheader'); set('tbody th,tfoot th', 'rowheader'); set('td', 'cell');
  }
  function plainTables() {
    var ts = D.querySelectorAll('.fc-t'), mq = matchMedia('(max-width:760px)'); if (!ts.length) return;
    var run = function () { ts.forEach(function (t) { roles(t, mq.matches); }); }; run(); mq.addEventListener('change', run);
  }

  // 창업비용의 모델 네 줄: 휴대폰에서는 처음에 모두 접어 금액부터 한눈에 보인다. 주소로 부른 칸은 열어 둔다
  function models() {
    var d = D.querySelector('.fc-four .k-acc[open]'); if (d && matchMedia('(max-width:760px)').matches && location.hash !== '#' + d.id) d.open = false;
  }

  // 관리자가 저장한 모델 설명은 빌드의 줄바꿈 정리를 거치지 않는다. '직장인·가족'이 가운뎃점부터 다음 줄로 넘어가지 않게 묶는다
  function keepDots() {
    var RE = /[가-힣A-Za-z0-9)]+(?:·[가-힣A-Za-z0-9(]+)+/g;
    D.querySelectorAll('.fc-say p[data-cms]').forEach(function (p) {
      var run = function () {
        var w = D.createTreeWalker(p, NodeFilter.SHOW_TEXT), todo = [], n;
        while ((n = w.nextNode())) if (n.data.indexOf('·') > 0 && !n.parentElement.closest('.nb')) todo.push(n);
        todo.forEach(function (t) { t.replaceWith(K.frag(K.esc(t.data).replace(RE, function (m) { return m.length <= 14 ? '<span class="nb">' + m + '</span>' : m.replace(/[^·\s]+·/g, '<span class="nb">$&</span>'); }))); });
      };
      run(); new MutationObserver(run).observe(p, { childList: true });
    });
  }

  // #주소로 들어오면 긴 페이지를 훑고 내려가지 않고 바로 그 자리에서 시작한다. 글꼴이 늦게 와 줄 수가 달라지면 제목이 밀리므로, 손대기 전이면 한 번 더 맞춘다
  function settle() {
    var id = location.hash.slice(1); try { id = decodeURIComponent(id); } catch (e) { /* 잘못된 % 표기는 적힌 그대로 찾는다 */ }
    var el = id && D.getElementById(id), root = D.documentElement, nav = performance.getEntriesByType('navigation')[0]; if (!el || !D.fonts) return;
    var used = nav && nav.type !== 'navigate', use = function () { used = true; }; // 새로 고침·뒤로 가기는 브라우저가 되돌린 자리를 따른다
    root.style.scrollBehavior = 'auto'; ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(function (t) { addEventListener(t, use, { once: true, passive: true }); });
    addEventListener('load', function () { D.fonts.ready.then(function () { setTimeout(function () { if (!used) el.scrollIntoView({ block: 'start', behavior: 'instant' }); root.style.scrollBehavior = ''; }, 80); }); });
  }

  // 리뉴얼 사례: 좁은 화면에서는 옆으로 넘겨 본다
  function renewals() {
    var box = D.querySelector('.fc-ren'), row = box && box.querySelector('.fc-ren-l'); if (!row) return;
    K.rail(box.querySelector('.container'), { track: row, label: '리뉴얼 사례', head: box.querySelector('.k-h') });
  }
})();
