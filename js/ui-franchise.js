/* 창업안내·창업비용(2026-12-28): 견적표 펼치기(휴대폰), 대표 말씀 창, 리뉴얼 사례 넘겨 보기 */
(function () {
  'use strict';
  var K = window.KUI, D = document; if (!K) return;
  K.ready(function () { swipe(); costRows(); renewals(); plainTables(); keepDots(); settle(); });

  // 휴대폰에서는 모델마다 사진과 배치 그림이 한 줄로 서고, 저절로 넘어간다
  function swipe() { D.querySelectorAll('.fc-see').forEach(function (s) { K.rail(s, { label: '매장 사진과 배치 그림', sec: 6 }); }); }

  // 견적표: 휴대폰에서는 이름 아래로 포함 내역이 이어지고, 이름을 누르면 접힌다. 넓은 화면으로 바뀌면 원래 표로 되돌린다
  function costRows() {
    var t = D.querySelector('.fc-cost-t'); if (!t) return; var body = t.tBodies[0], mq = matchMedia('(max-width:760px)'), n = 0, busy = false;
    function wrap(tr) {
      var th = tr.cells[0], td = tr.cells[1]; if (!th || !td || th.querySelector('.fc-more')) return;
      var b = K.one('<button type="button" class="fc-more" aria-expanded="true"></button>'), w = K.one('<div class="fc-more-b"><div></div></div>'); w.id = 'fc-more-' + (++n); b.setAttribute('aria-controls', w.id);
      var name = D.createElement('span'); while (th.firstChild) name.append(th.firstChild); b.append(name); th.append(b); while (td.firstChild) w.firstChild.append(td.firstChild); td.append(w); tr.classList.add('is-open');
      b.onclick = function () { var on = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', String(on)); tr.classList.toggle('is-open', on); w.inert = !on; };
    }
    function open(tr) {
      var b = tr.querySelector('.fc-more'), w = tr.querySelector('.fc-more-b'); if (!b || !w) return;
      var name = b.firstChild; while (name.firstChild) b.parentNode.insertBefore(name.firstChild, b); b.remove(); var td = w.parentNode; while (w.firstChild.firstChild) td.insertBefore(w.firstChild.firstChild, w); w.remove(); tr.classList.remove('is-open');
    }
    function run() { if (busy) return; busy = true; [].forEach.call(body.rows, mq.matches ? wrap : open); roles(t, mq.matches); Promise.resolve().then(function () { busy = false; }); }
    run();
    mq.addEventListener('change', run); new MutationObserver(run).observe(body, { childList: true }); // 관리자 글이 나중에 채워져도 다시 맞춘다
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

  // 리뉴얼 사례: 좁은 화면에서는 한 줄로 서서 저절로 넘어간다
  function renewals() {
    var box = D.querySelector('.fc-ren'), row = box && box.querySelector('.fc-ren-l'); if (!row) return;
    K.rail(box.querySelector('.container'), { track: row, label: '리뉴얼 사례', head: box.querySelector('.k-h'), sec: 5 });
  }
})();
