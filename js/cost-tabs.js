/* 창업비용(2026-12-28): 위쪽 비용 도우미의 버튼을 이름과 금액이 함께 보이는 탭으로 다듬고, 고른 모델의 내역 열기와 복사를 더한다.
 * 도우미의 금액·상담 연결은 js/lead-kit.js 가 맡는다. 탭에 적는 금액은 아래 아코디언에 있는 글을 그대로 가져온다.
 * 스크립트가 없으면 금액 목록과 아코디언이 그대로 보인다. */
(function () {
  'use strict';
  var D = document, TO = { compact: 'concept-10', std30: 'concept-2030', renewal: 'concept-renewal', conversion: 'renewal' };
  function run() {
    var K = window.KUI, host = D.querySelector('.fc-calc [data-cost-helper]'), row = host && host.querySelector('.lk-models'), out = host && host.querySelector('.lk-result');
    if (!K || !row || !out || row.dataset.fc) return; row.dataset.fc = '1';
    var block = function (k) { return D.getElementById(TO[k]); };
    // 아래 접는 줄에 적힌 금액. 관리자에서 고치면 그 값이 된다. '30평형'은 이름에 이미 있어 뺀다
    var val = function (k) {
      var d = block(k), v = d && d.querySelector('.is-val'); if (!v) return null;
      var c = v.cloneNode(true); c.querySelectorAll('i').forEach(function (i) { i.remove(); }); c.querySelectorAll('[data-cms]').forEach(function (e) { e.removeAttribute('data-cms'); });
      return c;
    };
    row.querySelectorAll('.lk-model').forEach(function (b) {
      var c = val(b.dataset.k); if (!c) return;
      b.dataset.name = b.textContent.trim();
      b.innerHTML = '<b>' + b.innerHTML.replace(/^([^(]+)\(([^)]+)\)$/, '$1 <small>$2</small>').replace(/\)(?=[가-힣])/g, ')\u2060') + '</b><strong>' + c.innerHTML.trim() + '</strong>'; // 괄호 안 조건은 작게
    });
    K.ink(row, { on: '.is-on' });
    var acts = K.one('<div class="fc-calc-a"><button type="button" class="k-btn is-line">금액과 조건 복사</button><a class="k-link" href="#concept-10">항목별 내역 보기</a></div>'); out.after(acts);
    var copy = acts.firstElementChild, link = acts.lastElementChild, txt = function (s) { var e = host.querySelector(s); return e ? e.textContent.trim() : ''; };
    function sync() {
      var on = row.querySelector('.is-on'), a = out.querySelector('.lk-amt'); if (!on || !a) return;
      link.href = '#' + TO[on.dataset.k];
      var c = val(on.dataset.k); if (c) a.textContent = c.textContent.replace(/\s+/g, ' ').trim();
      a.innerHTML = a.innerHTML.replace(/^(약 )/, '<small>$1</small>').replace(/( 전후| 사례)$/, '<small>$1</small>'); // 앞뒤 말은 작게
      var i = out.querySelector('.lk-inc'); if (i) i.innerHTML = i.innerHTML.replace(/(\([^()]*\))$/, '<span class="nb">$1</span>'); // 괄호 안은 줄 가운데에서 갈라지지 않게
    }
    new MutationObserver(sync).observe(out, { childList: true }); sync();
    ['kinoya:cms-cached', 'kinoya:cms-ready'].forEach(function (n) { D.addEventListener(n, function () { // 관리자 값이 들어온 뒤
      row.querySelectorAll('.lk-model').forEach(function (b) { var s = b.querySelector('strong'), c = val(b.dataset.k); if (s && c) s.innerHTML = c.innerHTML.trim(); }); sync();
    }); });
    copy.addEventListener('click', function () {
      K.copy(['우동키노야 창업비용 참고 금액', row.querySelector('.is-on').dataset.name + ': ' + txt('.lk-amt'), txt('.lk-inc'), txt('.lk-note'), txt('.lk-sub'), '상담 1551-8748', location.href.split('#')[0]].filter(Boolean).join('\n'), '금액과 조건을 복사했습니다');
    });
    // 고른 모델은 방문 기록에 남겨, 새로 고치거나 뒤로 와도 그대로 보인다(되살린 것은 통계에 세지 않는다)
    row.addEventListener('click', function (e) { var b = e.target.closest('.lk-model'); if (b) try { history.replaceState(Object.assign({}, history.state, { fcCost: b.dataset.k }), ''); } catch (x) {} });
    var last = history.state && history.state.fcCost, was = last && [].filter.call(row.querySelectorAll('.lk-model:not(.is-on)'), function (b) { return b.dataset.k === last; })[0];
    if (was) { row.dataset.quiet = '1'; was.click(); delete row.dataset.quiet; }
    // 이미 그 주소에 와 있을 때 다시 눌러도 닫힌 내역이 열리게
    link.addEventListener('click', function () { var d = D.getElementById(link.hash.slice(1)); if (d) d.open = true; });
  }
  // 도우미는 DOMContentLoaded 에서 그려지므로 그 다음 차례에 다듬는다
  function next() { setTimeout(run, 0); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', next); else next();
})();
