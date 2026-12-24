/* 창업비용 쪽: 네 가지 창업 유형을 골라 보는 탭 (2026-12-24)
 * 스크립트가 없으면 네 묶음이 지금처럼 위에서 아래로 모두 보인다. 글은 하나도 지우지 않는다.
 * 다른 쪽에서 #concept-2030 처럼 들어오면 그 유형을 열고, 브라우저 찾기(Ctrl+F)로 찾은 글이 닫힌 묶음에 있으면 그 묶음을 연다. */
(function () {
  'use strict';
  var box = document.querySelector('.cost-concept-tabs');
  if (!box) return;
  var tabs = Array.prototype.slice.call(box.querySelectorAll('a[href^="#"]'));
  var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('href').slice(1)); });
  if (tabs.length < 2 || panels.some(function (p) { return !p; })) return;
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var now = -1;

  box.setAttribute('role', 'tablist');
  box.classList.add('is-tabs');
  tabs.forEach(function (t, i) {
    t.id = t.id || 'cost-tab-' + (i + 1);
    t.setAttribute('role', 'tab');
    t.setAttribute('aria-controls', panels[i].id);
    panels[i].setAttribute('role', 'tabpanel');
    panels[i].setAttribute('aria-labelledby', t.id);
    panels[i].classList.add('is-tab-panel');
    panels[i].addEventListener('beforematch', function () { open(i); });
    t.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault();
      open(i, true);
    });
  });
  box.addEventListener('keydown', function (e) {
    var to = { ArrowRight: now + 1, ArrowDown: now + 1, ArrowLeft: now - 1, ArrowUp: now - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (to === undefined) { if (e.key === ' ') { e.preventDefault(); } return; }
    e.preventDefault();
    to = (to + tabs.length) % tabs.length;
    open(to, true);
    tabs[to].focus();
  });

  function open(i, remember) {
    if (i !== now) {
      now = i;
      tabs.forEach(function (t, k) {
        t.setAttribute('aria-selected', String(k === i));
        t.tabIndex = k === i ? 0 : -1;
        if (k === i) { panels[k].removeAttribute('hidden'); panels[k].style.opacity = ''; panels[k].style.transform = ''; }
        else panels[k].setAttribute('hidden', 'until-found');
      });
    }
    if (remember && history.replaceState) history.replaceState(null, '', '#' + panels[i].id);
  }
  function indexOf(hash) { return panels.findIndex(function (p) { return '#' + p.id === hash; }); }
  function go(hash, smooth) { // 탭 줄이 화면 위쪽에 오게 옮긴다
    var i = indexOf(hash);
    if (i < 0) return false;
    open(i);
    box.scrollIntoView({ behavior: smooth && !calm ? 'smooth' : 'auto', block: 'start' });
    return true;
  }
  // 본문 안의 '업종전환 안내 보기' 같은 링크
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || box.contains(a) || indexOf(a.getAttribute('href')) < 0) return;
    e.preventDefault();
    history.pushState(null, '', a.getAttribute('href'));
    go(a.getAttribute('href'), true);
  });
  window.addEventListener('hashchange', function () { go(location.hash, true); });

  var first = indexOf(location.hash);
  open(first < 0 ? 0 : first);
  if (first >= 0) { // 앞쪽 내용이 다 놓인 뒤 한 번 더 맞춘다
    go(location.hash);
    window.addEventListener('load', function () { setTimeout(function () { go(location.hash); }, 60); });
  }
})();
