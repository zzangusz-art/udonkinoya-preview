/* 첫 화면: 영상이 먼저 보이고, 아래로 내리면 문구가 차례로 나타난다 (2026-12-01).
 * - 스크립트가 없거나 '움직임 줄이기' 설정이면 문구를 처음부터 모두 보여 준다(.kv.is-seq 일 때만 숨김).
 * - 진행도(0~1)는 CSS 변수 --kv-p 로도 넘겨 어둡게 깔리는 정도를 함께 바꾼다.
 * - 주소에 #구역이 있거나 이미 내려와 있으면 바로 모두 보여 준다. */
(function () {
  'use strict';
  var kv = document.querySelector('.kv');
  if (!kv) return;
  var video = kv.querySelector('.kv-video');
  var steps = Array.prototype.slice.call(kv.querySelectorAll('[data-seq]'));
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  // 영상: 자동재생이 막혀도 첫 장면(poster)이 보이도록. 화면 밖이면 멈춰 전력·데이터를 아낀다.
  function play() { if (!video) return; video.muted = true; var p = video.play(); if (p && p.catch) p.catch(function () {}); }
  if (video && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) play(); else video.pause(); }); }, { threshold: 0 }).observe(kv);
  }
  play();

  // 영상 위 로고(2026-12-02): 영상이 돌 때마다 앞부분 몇 초 동안 떠올랐다가 사라진다. 스크롤해 문구가 나오면 CSS 가 숨긴다.
  var logo = kv.querySelector('.kv-logo');
  var pic = logo && logo.querySelector('img'), shade = logo && logo.querySelector('i');
  if (pic && shade) { // 그림자 판은 로고 그림을 본뜬다. 관리자에서 로고를 바꾸거나 비우면 따라간다
    var follow = function () { shade.hidden = !pic.getAttribute('src'); if (!shade.hidden) logo.style.setProperty('--logo', 'url("' + pic.src.replace(/["\\\n]/g, encodeURIComponent) + '")'); };
    follow(); new MutationObserver(follow).observe(pic, { attributes: true, attributeFilter: ['src'] });
  }
  if (logo && video && !reduce.matches) {
    var ON = [0.3, 4.3]; // 영상 시각(초) — 이 구간에서만 보임
    var sync = function () { var t = video.currentTime; logo.classList.toggle('is-on', t >= ON[0] && t < ON[1]); };
    video.addEventListener('timeupdate', sync);
    // 자동재생이 막혀 영상이 멈춰 있으면(저전력 모드 등) 한 번만 보여 준다
    setTimeout(function () {
      if (video.paused || video.readyState < 2) { logo.classList.add('is-on'); setTimeout(function () { if (video.paused) logo.classList.remove('is-on'); }, 3800); }
    }, 700);
  }

  if (reduce.matches || !steps.length) { kv.classList.add('is-static'); return; }

  // 각 문구가 나타나는 진행도(앞에서부터). 마지막 문구 이후에도 잠시 머물러 읽을 여유를 둔다.
  var at = [0.10, 0.24, 0.34, 0.46];
  kv.classList.add('is-seq');
  var ticking = false, last = -1, forced = !!(location.hash && location.hash !== '#top');
  function update() {
    ticking = false;
    var r = kv.getBoundingClientRect();
    var run = Math.max(1, r.height - window.innerHeight);
    var p = Math.min(1, Math.max(0, -r.top / run));
    if (Math.abs(p - last) < 0.002) return;
    last = p;
    kv.style.setProperty('--kv-p', p.toFixed(3));
    steps.forEach(function (el, i) { el.classList.toggle('is-in', forced || p >= (at[i] != null ? at[i] : at[at.length - 1] + 0.1 * (i - at.length + 1))); });
    kv.classList.toggle('is-started', p > 0.04);
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  // 다른 구역 주소(#faq-preview 등)로 들어왔으면 문구를 모두 보여 준다(forced). 새로고침으로 아래에 있으면 진행도대로.
  update();
  // 문구를 키보드로 지나갈 때(Tab) 숨은 버튼에 초점이 가면 그 자리까지 내려 보여 준다
  kv.addEventListener('focusin', function (e) {
    var step = e.target.closest('[data-seq]');
    if (step && !step.classList.contains('is-in')) { forced = true; last = -1; update(); }
  });
})();
