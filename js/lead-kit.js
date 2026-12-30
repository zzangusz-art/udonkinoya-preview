/* 우동키노야 창업 리드 키트 (2026-11-26)
 * 1) 유입 경로 기록: 첫 방문 랜딩·외부 유입처·UTM 을 이 브라우저에 30일 보관 → 상담 접수에 함께 남긴다.
 * 2) 빠른 상담 폼: [data-lead-form] 자리에 폼을 그린다. 휴대폰에서는 세 단계로 나눠 한 단계씩 보여 준다. 접수는 기존 상담 폼과 같은 길
 *    (tables/consultations → 관리자 '상담 신청', 알림 메일)로 보낸다.
 * 3) 창업비용 도우미: [data-cost-helper] 자리에 모델별 공개 금액을 보여 주고 상담으로 이어 준다.
 * 4) 전환 측정: 전화 클릭·상담 버튼·상담 창 열림·접수 완료를 gtag/dataLayer 이벤트로 보내고, 운영 서버(/api/t)에도 숫자만 보낸다(쿠키 없음).
 * 7) 하단 상담 바: 창업안내(/franchise/ 와 그 아래 페이지)와 홈(PC)에서 화면 아래에 늘 보인다(2026-12-24, 홈은 2026-12-30).
 * 5) 미리보기(window.KINOYA_PREVIEW): 모든 폼 제출을 막고 안내만 띄운다 — 운영 DB·메일로 아무것도 나가지 않는다.
 * 금액·문구는 src/data.mjs 와 사이트 게시 내용 그대로다. 바뀌면 둘 다 고친다.
 */
(function () {
  'use strict';
  if (window.KinoyaLeadKit) return;
  var script = document.currentScript;
  var ROOT = script ? new URL('../', script.src) : new URL('/', location.href);
  var PREVIEW = !!window.KINOYA_PREVIEW;
  var TEL = '1551-8748';
  var NOTIFY_DEFAULT = 'delhi1984@naver.com';
  var KEY = 'kinoya_lead_src_v1';
  var TTL = 30 * 24 * 3600 * 1000;

  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function path(rel) { return new URL(rel.replace(/^\//, ''), ROOT).href; }

  /* ---------- 1) 유입 경로 ---------- */
  var UTM = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
  function captureSource() {
    var q = new URLSearchParams(location.search);
    var utm = {};
    UTM.forEach(function (k) { var v = q.get(k); if (v) utm[k] = v.slice(0, 80); });
    var ref = '';
    try { if (document.referrer && new URL(document.referrer).host !== location.host) ref = new URL(document.referrer).host; } catch (e) {}
    var now = Date.now();
    var cur = store(KEY);
    if (cur && now - (cur.ts || 0) > TTL) cur = null;
    var touch = { landing: location.pathname, ref: ref, utm: utm, ts: now };
    if (!cur) cur = { first: touch, last: null, ts: now, pages: 0 };
    else if (Object.keys(utm).length || ref) cur.last = touch;
    cur.pages = (cur.pages || 0) + 1;
    store(KEY, cur);
    return cur;
  }
  function sourceText() {
    var s = store(KEY);
    if (!s || !s.first) return '';
    function one(t) {
      var parts = ['랜딩 ' + t.landing];
      parts.push('유입 ' + (t.ref || (t.utm && t.utm.utm_source) || '직접·북마크'));
      var u = t.utm || {};
      if (u.utm_source || u.utm_medium || u.utm_campaign) parts.push('UTM ' + [u.utm_source, u.utm_medium, u.utm_campaign, u.utm_term].filter(Boolean).join('/'));
      return parts.join(' · ');
    }
    var txt = '첫 방문: ' + one(s.first);
    if (s.last) txt += ' | 최근 유입: ' + one(s.last);
    txt += ' | 본 페이지 수 ' + (s.pages || 1) + ' | 접수 페이지 ' + location.pathname;
    return txt;
  }
  captureSource();

  /* ---------- 방문 집계(쿠키 없음): 운영 서버 볼륨에 하루 단위 숫자만 남긴다 ----------
   * 쪽·유입처 + (2026-12-14) 들어온 주소(호스트+경로)·검색어(검색엔진이 넘겨줄 때만)·UTM·처음 본 쪽. 이름·연락처 같은 개인 정보는 없다. */
  var BEACON = !PREVIEW && /(^|\.)udonkinoya\.com$/.test(location.hostname);
  function beacon(o) {
    if (!BEACON) return;
    try {
      var body = JSON.stringify(o);
      if (navigator.sendBeacon) navigator.sendBeacon(path('api/t'), new Blob([body], { type: 'application/json' }));
      else fetch(path('api/t'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body, keepalive: true }).catch(function () {});
    } catch (e) {}
  }
  function bare(h) { return String(h || '').toLowerCase().replace(/^www\./, ''); }
  function srcKey() { // 이 브라우저가 마지막으로 들어온 곳(유입 경로 기록 기준)
    var s = store(KEY); var t = s && (s.last || s.first); if (!t) return '';
    return t.ref ? bare(t.ref) : (t.utm && t.utm.utm_source ? 'utm:' + String(t.utm.utm_source).slice(0, 40) : '');
  }
  if (BEACON) {
    try {
      var ru = null; try { if (document.referrer) ru = new URL(document.referrer); } catch (e) {}
      var ext = !!ru && bare(ru.hostname) !== bare(location.hostname);
      var kw = '';
      if (ext) { var sp = ru.searchParams; kw = sp.get('query') || sp.get('q') || sp.get('wd') || sp.get('keyword') || sp.get('search_query') || ''; }
      var qs = new URLSearchParams(location.search);
      var utm = ['utm_source', 'utm_medium', 'utm_campaign'].map(function (k) { return (qs.get(k) || '').slice(0, 40); }).filter(Boolean).join(' / ');
      var land = 0; try { if (!sessionStorage.getItem('kinoya_sess_v1')) { sessionStorage.setItem('kinoya_sess_v1', '1'); land = 1; } } catch (e) {}
      if (ext || utm) land = 1;
      beacon({ p: location.pathname, r: ext ? ru.hostname : '', rp: ext ? (bare(ru.hostname) + ru.pathname).slice(0, 120) : '', q: kw.slice(0, 40), u: utm, l: land,
        s: ext ? bare(ru.hostname) : (qs.get('utm_source') ? 'utm:' + qs.get('utm_source').slice(0, 40) : srcKey()) });
    } catch (e) {}
  }

  /* ---------- 4) 전환 측정 ---------- */
  function track(name, params) {
    params = params || {};
    params.page_path = location.pathname;
    try { if (typeof window.gtag === 'function') window.gtag('event', name, params); } catch (e) {}
    try { (window.dataLayer = window.dataLayer || []).push(Object.assign({ event: name }, params)); } catch (e) {}
    beacon({ e: name, l: String(params.label || params.form_name || params.model || '').slice(0, 40), p: location.pathname, s: srcKey() });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a,button');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (/^tel:/i.test(href)) track('phone_call_click', { phone: href.slice(4), label: a.getAttribute('data-label') || '' });
    else if (/contact\/?(#|$)/.test(href)) track('consult_cta_click', { label: a.getAttribute('data-label') || (a.textContent || '').trim().slice(0, 30) });
    else if (/franchise\/cost\/?/.test(href)) track('cost_cta_click', { label: a.getAttribute('data-label') || (a.textContent || '').trim().slice(0, 30) });
    else if (/^guide_[a-z]+_hero$/.test(a.getAttribute('data-label') || '')) track(href === '#quick-consult' ? 'consult_cta_click' : 'cost_cta_click', { label: a.getAttribute('data-label') }); // 2026-12-24 창업 안내 쪽 맨 위 버튼
    else if (a.hasAttribute('data-label') && /(^|\/)(store|menu)\/?(#|$)/.test(href)) track('store_cta_click', { label: a.getAttribute('data-label') + (/menu/.test(href) ? ':menu' : ':store') }); // 2026-12-21 글 중간 매장·메뉴 버튼
  }, true);

  /* ---------- 토스트 ---------- */
  function toast(msg, o) { // 앞서 뜬 알림은 지운다. 빈 글이면 지우기만 한다(모양·동작은 js/ui-kit.js)
    if (window.KUI) window.KUI.toast(msg, o);
    else if (msg) window.alert(msg);
  }
  function failed(form) { // 신청 버튼 바로 위에 글로 남긴다. 한 줄짜리 하단 상담 줄은 자리가 없어 알림으로 띄운다
    var act = form.querySelector('.lk-actions'), p; if (act) {
      p = document.createElement('p'); p.className = 'k-err lk-fail'; p.setAttribute('role', 'alert'); form.insertBefore(p, act);
      p.innerHTML = '보내지 못했습니다. 잠시 뒤 다시 누르시거나 <a class="nb" href="tel:' + TEL + '" data-label="lead_fail">' + TEL + '</a>로 전화해 주세요.'; p.scrollIntoView({ block: 'nearest' }); return;
    }
    toast(FAIL, { tone: 'warn', ms: 9000, action: { label: '전화 걸기', run: function () { location.href = 'tel:' + TEL; } } });
  }

  /* ---------- 5) 미리보기: 제출 차단 ---------- */
  if (PREVIEW) {
    document.addEventListener('submit', function (e) {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (window.KUI && e.target.elements.consent && !window.KUI.check(e.target)) return; // 빈칸 안내는 미리보기에서도 그대로 보인다
      toast('미리보기 화면입니다. 상담 신청은 운영 사이트에서만 접수됩니다.', { tone: 'info' });
    }, true);
    var nativeFetch = window.fetch;
    window.fetch = function (input, opts) {
      var url = String(input && input.url || input || '');
      var method = String((opts && opts.method) || 'GET').toUpperCase();
      if (/formsubmit\.co/.test(url) || (method !== 'GET' && /tables\/|\/api\//.test(url))) return Promise.resolve(new Response('{"preview":true}', { status: 503, headers: { 'Content-Type': 'application/json' } }));
      return nativeFetch.apply(this, arguments);
    };
  }

  /* ---------- 2) 빠른 상담 폼 ---------- */
  var TYPES = [['신규창업', '신규 창업'], ['업종전환', '업종변경(운영 중인 매장)'], ['기존점포보유', '점포 보유'], ['미정', '아직 미정']];
  var BUDGETS = ['8천만원 이하', '8천만~1억원', '1억~1억 5천만원', '1억 5천만원 이상', '미정'];
  var STEPS = ['지역·상담 구분', '예상 예산', '연락처'];

  function picks(name, list, on) {
    return list.map(function (t) { return '<label><input type="radio" name="' + name + '" value="' + t[0] + '"' + (t[0] === on ? ' checked' : '') + '><span>' + t[1] + '</span></label>'; }).join('');
  }
  function formHTML(opt) {
    var full = !opt.short; // 짧은 폼(하단 상담 바)은 성함·연락처·지역 세 칸뿐이라 단계를 나누지 않는다
    function step(n, body) { return '<div class="lk-step' + (n ? '' : ' is-on') + '" role="group" aria-label="' + STEPS[n] + '" tabindex="-1">' + body + '</div>'; }
    var who = '<div class="lk-row2">' +
      '<label class="lk-field"><span>성함 <em>*</em></span><input name="name" autocomplete="name" required maxlength="30" placeholder="홍길동"></label>' +
      '<label class="lk-field"><span>연락처 <em>*</em></span><input name="phone" type="tel" inputmode="tel" autocomplete="tel" required maxlength="20" placeholder="010-0000-0000"></label></div>';
    var region = '<div class="lk-row2 is-one"><label class="lk-field"><span>희망 지역</span><input name="region" maxlength="40" placeholder="예: 경기 고양시 일산"></label></div>';
    var consent = '<label class="lk-consent"><input type="checkbox" name="consent" required> <span>개인정보(성함, 연락처, 희망 지역, ' + (full ? '상담 구분, 예산, 문의 내용' : '관심 모델') + ', 방문 경로) 수집·이용에 동의합니다. 상담 안내에만 쓰고 처리 후 파기합니다. <a href="' + path('contact/') + '#consult-form" data-privacy>자세히 보기</a></span></label>';
    return '' +
      '<div class="lk-card">' +
      (opt.compact ? '' : '<div class="lk-head"><p class="lk-eyebrow">창업 상담</p>' +
      '<p class="lk-title">' + esc(opt.title || '출점할 수 있는 지역인지 먼저 확인해 드립니다') + '</p>' +
      '<p class="lk-sub">' + esc(opt.sub || '성함과 연락처를 남겨 주시면 본사 창업 담당자가 연락드립니다. 상담을 신청해도 계약 의무는 없습니다.') + '</p></div>') +
      '<form class="lk-form' + (full ? ' is-steps" data-step="0' : '') + '" novalidate data-lk-form>' +
      '<p class="lk-pick" hidden><span>관심 모델</span><b></b><button type="button" aria-label="관심 모델 빼기" title="빼기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg></button></p>' +
      (full ? '<ol class="lk-steps" aria-hidden="true">' + STEPS.map(function (t, i) { return '<li' + (i ? '' : ' class="is-on"') + '>' + t + '</li>'; }).join('') + '</ol>' +
        step(0, region + '<fieldset class="lk-types"><legend>상담 구분</legend>' + picks('startup_type', TYPES, opt.type || '미정') + '</fieldset>') +
        step(1, '<fieldset class="lk-types"><legend>예상 예산 <small>점포 보증금·권리금 제외</small></legend>' + picks('budget', BUDGETS.map(function (b) { return [b, b]; })) + '</fieldset>') +
        step(2, who + consent)
        : who + region + consent) +
      '<input type="hidden" name="memo" value="' + esc(opt.memo || '') + '">' +
      '<div class="lk-actions">' + (full ? '<button type="button" class="lk-prev">이전</button><button type="button" class="lk-next">다음</button>' : '') +
      '<button type="submit" class="lk-submit">창업 상담 신청</button>' +
      (opt.compact ? '' : '<a class="lk-tel" href="tel:' + TEL + '" data-label="lead_form">전화 ' + TEL + '</a>') + '</div>' +
      (PREVIEW ? '<p class="lk-preview">미리보기 화면에서는 접수되지 않습니다.</p>' : '') +
      '</form>' +
      '<div class="lk-done" tabindex="-1" hidden><p class="lk-title">상담 신청이 접수되었습니다.</p><p class="lk-sub">담당자가 확인 후 남겨 주신 연락처로 연락드립니다. 급하시면 ' + TEL + '로 전화 주세요.</p>' +
        '<dl class="lk-got"><div><dt>성함</dt><dd></dd></div><div><dt>연락처</dt><dd></dd></div><div><dt>희망 지역</dt><dd></dd></div></dl></div>' +
      '</div>';
  }
  // 계산기나 모델 버튼으로 온 사람에게 무엇을 골랐는지 폼에 보인다. 모델이 아닌 말(페이지 이름 등)은 접수 내용에만 적는다
  function setMemo(form, memo, base) {
    var p = form.querySelector('.lk-pick'), m = String(memo || '').match(/(?:^|: )((?:10평대|20~30평대|30평형|리뉴얼|업종변경)(?! 안내).*)$/);
    form.elements.memo.value = memo || base || ''; if (!p) return;
    p.hidden = !m; p.querySelector('b').textContent = m ? m[1] : '';
    p.querySelector('button').onclick = function () { form.elements.memo.value = base || ''; p.hidden = true; };
  }
  function typeOf(t) { return /업종변경|업종전환/.test(t) ? '업종전환' : /리뉴얼|바석|결합형/.test(t) ? '신규창업' : ''; } // 고른 모델에 맞는 상담 구분
  function pickType(form, v) { var r = v && form.querySelector('[name="startup_type"][value="' + v + '"]'); if (r) r.checked = true; }
  // 휴대폰에서 한 단계씩: 화면 나눔은 css/ui-kit.css 가 640px 이하에서만 한다. 넓은 화면은 세 단계가 모두 펼쳐져 있다
  var narrow = window.matchMedia('(max-width:640px)');
  function steps(host, form) {
    var parts = [].slice.call(form.querySelectorAll('.lk-step')), dots = form.querySelectorAll('.lk-steps li'); if (!parts.length) return;
    function go(n) {
      var old = form.querySelector('.lk-fail'); if (old) old.remove(); // 앞 단계로 돌아가면 '보내지 못했습니다'는 지운다
      form.dataset.step = n;
      parts.forEach(function (p, i) { p.classList.toggle('is-on', i === n); });
      dots.forEach(function (d, i) { d.classList.toggle('is-on', i === n); d.classList.toggle('is-done', i < n); });
      parts[n].focus({ preventScroll: true });
      if (host.getBoundingClientRect().top < 64) host.scrollIntoView({ block: 'start', behavior: window.KUI && window.KUI.calm.matches ? 'auto' : 'smooth' });
    }
    form.querySelector('.lk-next').addEventListener('click', function () { go(Math.min(parts.length - 1, +form.dataset.step + 1)); });
    form.querySelector('.lk-prev').addEventListener('click', function () { go(Math.max(0, +form.dataset.step - 1)); });
    form.addEventListener('keydown', function (e) { // 자판의 '이동'은 접수가 아니라 다음 단계
      if (e.key !== 'Enter' || e.isComposing || !narrow.matches || e.target.localName !== 'input' || +form.dataset.step >= parts.length - 1) return;
      e.preventDefault(); go(+form.dataset.step + 1);
    });
  }

  // 알림 메일 주소(관리자 설정 contact.notify.email)는 제출할 때 조회한다 — 페이지를 열자마자 조회하면 CMS 연결 전이라 404 가 났다(2026-12-01)
  var notifyEmail = NOTIFY_DEFAULT, notifyLooked = false;
  function lookupNotify() {
    if (notifyLooked || PREVIEW) return Promise.resolve(notifyEmail);
    notifyLooked = true;
    var t = new Promise(function (res) { setTimeout(res, 2500); });
    var q = fetch(path('tables/site_content?search=contact.notify.email&limit=100')).then(function (r) { return r && r.ok ? r.json() : null; }).then(function (j) {
      var row = j && Array.isArray(j.data) && j.data.find(function (x) { return x && x.key === 'contact.notify.email' && !x.deleted; });
      var v = row && typeof row.value === 'string' ? row.value.trim() : '';
      if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) notifyEmail = v;
    }).catch(function () {});
    return Promise.race([q, t]).then(function () { return notifyEmail; });
  }

  // 페이지를 바로 닫아도 끝까지 보낸다(keepalive). 이를 못 쓰는 브라우저는 보통으로 한 번 더 보낸다
  function keep(url, o) { return fetch(url, Object.assign({ keepalive: true }, o)).catch(function () { return fetch(url, o); }); }
  function sendMail(p) {
    return lookupNotify().then(function () { return keep('https://formsubmit.co/ajax/' + encodeURIComponent(notifyEmail), {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        _subject: '[우동키노야 빠른 창업상담] ' + p.name + '님 (' + p.startup_type + ' / ' + p.region + ')',
        _template: 'table', _captcha: 'false',
        '신청자 성함': p.name, '연락처': p.phone, '희망지역': p.region, '상담 구분': p.startup_type,
        '예상 예산': p.budget || '(미선택)', '문의 내용': p.message, '유입 경로': p.lead_source || '(기록 없음)', '접수 페이지': p.source_page,
        '접수 일시(KST)': new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' })
      })
    }).then(function (r) { return !!(r && r.ok); }).catch(function () { return false; }); });
  }
  // Firestore 상담 규칙(kinoya_consultations)이 허용하는 항목만 — 그 밖의 항목이 섞이면 저장이 거부된다
  var FS_KEYS = ['id', 'name', 'phone', 'region', 'startup_type', 'message', 'consent', 'source_page', 'status', 'created_at'];
  function forFirestore(p) { var o = {}; FS_KEYS.forEach(function (k) { o[k] = p[k]; }); o.message = String(o.message || '').slice(0, 9000); return o; }

  // 빈칸·전화번호·동의를 확인하고, 문제가 있으면 그 칸 아래에 적고 그리로 보낸다
  function checkLead(form) {
    var f = form.elements;
    if (window.KUI ? !window.KUI.check(form) : !form.reportValidity()) return null;
    return { name: f.name.value.trim(), phone: f.phone.value.trim(), region: f.region.value.trim() };
  }
  // 접수 한 건을 보낸다(본문 폼·상담 창·하단 상담 바 공용). 접수됐으면 true
  // 운영 서버(/api/consult)에 저장하고, 안 될 때만 예전 길(/tables/consultations)로 한 번 더 보낸다. 둘 다 안 되면 메일이라도 간 경우만 접수로 본다
  // 2026-12-28: 두 길로 함께 보내면 예산·유입 칸이 없는 쪽이 먼저 저장되기도 해 한 길씩 보낸다
  function deliver(v, o) {
    var src = sourceText();
    var p = {
      id: (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()),
      created_at: Date.now(), name: v.name, phone: v.phone, region: v.region || ('[' + o.type + ']'),
      startup_type: o.type, message: [o.tag, o.budget ? '예상 예산: ' + o.budget : '', o.memo ? '관심: ' + o.memo : '', src ? '유입: ' + src : ''].filter(Boolean).join('\n'),
      consent: true, source_page: location.pathname, status: 'new', budget: o.budget || '', lead_source: src, form_name: o.form
    };
    function post(url, body) {
      return fetch(path(url), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), keepalive: true })
        .then(function (r) { if (!r.ok) throw new Error('save ' + r.status); });
    }
    return post('api/consult', p)
      .catch(function () { return post('tables/consultations', forFirestore(p)); })
      .then(function () { // 저장됐으면 바로 끝을 알리고, 알림 메일은 뒤에서 보낸다(메일 서버가 느려도 기다리지 않게)
        track('generate_lead', { form_name: p.form_name, startup_type: p.startup_type, budget: p.budget });
        sendMail(p); return true;
      }, function () {
        return sendMail(p).then(function (mailed) {
          if (mailed) track('generate_lead', { form_name: p.form_name, startup_type: p.startup_type, fallback: 'email_only' });
          return mailed;
        });
      });
  }
  var FAIL = '전송에 실패했습니다. ' + TEL + '로 전화 주시면 바로 안내해 드립니다.';

  function bind(host) {
    if (host.dataset.lkBound) return;
    host.dataset.lkBound = '1';
    host.classList.add('lk-host');
    host.innerHTML = formHTML({ title: host.getAttribute('data-title'), sub: host.getAttribute('data-sub'), type: host.getAttribute('data-type'), memo: host.getAttribute('data-memo'), compact: host.hasAttribute('data-compact'), short: host.hasAttribute('data-short') });
    var form = host.querySelector('[data-lk-form]');
    var busy = false;
    steps(host, form);
    function finish(v) { // 접수가 끝나면 앞의 안내 글을 걷고, 적은 연락처를 그대로 보여 준다(잘못 적었는지 바로 확인)
      var done = host.querySelector('.lk-done'), to = done.querySelectorAll('dd');
      to[0].textContent = v.name; to[1].textContent = v.phone; to[2].textContent = v.region; to[2].parentNode.hidden = !v.region;
      form.hidden = true; done.hidden = false; host.classList.add('is-done'); done.focus({ preventScroll: true });
      var r = done.getBoundingClientRect(); if (r.top < 80 || r.bottom > innerHeight) done.scrollIntoView({ block: 'center', behavior: window.KUI && window.KUI.calm.matches ? 'auto' : 'smooth' });
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (busy || PREVIEW) return;
      var f = form.elements;
      var v = checkLead(form);
      if (!v) return;
      var typeEl = form.querySelector('[name="startup_type"]:checked'), pick = form.querySelector('.lk-pick:not([hidden]) b'); // 세 칸짜리 폼에는 상담 구분이 없어, 화면에 보이는 관심 모델로 적는다
      busy = true; var old = form.querySelector('.lk-fail'); if (old) old.remove();
      var btn = form.querySelector('.lk-submit');
      btn.disabled = true; btn.textContent = '보내는 중…';
      deliver(v, { type: typeEl ? typeEl.value : (pick && typeOf(pick.textContent)) || '미정', budget: f.budget ? f.budget.value : '', memo: f.memo.value, tag: host.getAttribute('data-tag') || '[빠른 상담 폼]', form: host.getAttribute('data-form') || 'quick_consult' })
        .then(function (ok) { if (ok) { toast(''); finish(v); } else failed(form); })
        .finally(function () { busy = false; btn.disabled = false; btn.textContent = '창업 상담 신청'; });
    });
  }

  /* ---------- 3) 창업비용 도우미 ---------- */
  var MODELS = [
    { k: 'compact', t: '10평대 바석(다찌)형', amt: '약 8천만원 전후', inc: '가맹비·교육비·인테리어·설비·간판·가구 포함 (본사 지원을 적용한 금액)', type: '신규창업', note: '1인 바석 13~20석. 실제 사례는 정자역점 13평 22석입니다.' },
    { k: 'std30', t: '30평형 홀·바석 결합형', amt: '1억 2,485만원', inc: '가맹비·교육비·인테리어·주방설비·간판·부가세 포함 (본사 지원을 적용하기 전 금액)', type: '신규창업', note: '가맹 100호점까지 가맹비 30%·교육비 40% 지원(계약 시점 적용 여부 확인).' },
    { k: 'renewal', t: '리뉴얼(권리금 없는 점포)', amt: '7,200만~8,200만원 사례', inc: '기존 바닥·천장·설비를 살리고 외관·바석·간판 위주로 시공 (가맹비·교육비 포함 여부는 상담 때 확인)', type: '신규창업', note: '건대점 7,400만원, 일산차병원점 7,200만원, 중앙대점 8,200만원.' },
    { k: 'conversion', t: '업종변경(운영 중인 식당)', amt: '약 4천만원 사례', inc: '기존 주방·홀 설비를 다시 쓰고 면 삶는 기계(우동면기)·숙성고·간판 보강 (가맹비·교육비 포함 여부는 상담 때 확인)', type: '업종전환', note: '합정점 월 4,000만원에서 9,500만원(약 2.4배), 금천구청역점 월 1,900만원에서 8,000만원(약 4.2배). 본사 제공 전후 매출이며 전 매장 평균이 아니고 매출을 보장하지 않습니다.' }
  ];
  function bindCost(host) {
    if (host.dataset.lkBound) return;
    host.dataset.lkBound = '1';
    host.classList.add('lk-host');
    host.innerHTML = '<div class="lk-card lk-cost"><div class="lk-head"><p class="lk-eyebrow">창업비용 도우미</p>' +
      '<p class="lk-title">모델을 고르면 공개된 참고 금액을 보여 드립니다</p>' +
      '<p class="lk-sub">점포 보증금·권리금·현장별 별도공사를 뺀 참고 금액입니다. 확정 견적은 상담에서 안내해 드립니다.</p></div>' +
      '<div class="lk-models" role="radiogroup" aria-label="창업 모델">' + MODELS.map(function (m, i) {
        return '<button type="button" role="radio" aria-checked="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '" class="lk-model' + (i === 0 ? ' is-on' : '') + '" data-k="' + m.k + '">' + m.t + '</button>';
      }).join('') + '</div><div class="lk-result" aria-live="polite"></div></div>';
    var out = host.querySelector('.lk-result');
    function show(k) {
      var m = MODELS.filter(function (x) { return x.k === k; })[0];
      out.innerHTML = '<p class="lk-amt">' + m.amt + '</p><p class="lk-inc">' + m.inc + '</p><p class="lk-note">' + m.note + '</p>' +
        '<button type="button" class="lk-submit lk-go" data-type="' + m.type + '" data-memo="' + esc(m.t) + '">이 모델로 상담 신청</button>';
    }
    host.querySelectorAll('.lk-model').forEach(function (b) {
      b.addEventListener('click', function () {
        host.querySelectorAll('.lk-model').forEach(function (x) { x.classList.remove('is-on'); x.setAttribute('aria-checked', 'false'); x.tabIndex = -1; });
        b.classList.add('is-on'); b.setAttribute('aria-checked', 'true'); b.tabIndex = 0; show(b.dataset.k);
        if (!b.parentElement.dataset.quiet) track('cost_helper_select', { model: b.dataset.k }); // 손님이 직접 고른 것만 센다
      });
      b.addEventListener('keydown', function (e) { // 화살표로 고르기
        var d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return;
        e.preventDefault(); var all = Array.prototype.slice.call(host.querySelectorAll('.lk-model')), n = all[(all.indexOf(b) + d + all.length) % all.length]; n.click(); n.focus();
      });
    });
    out.addEventListener('click', function (e) {
      var go = e.target.closest('.lk-go');
      if (!go) return;
      var target = document.querySelector('[data-lead-form]');
      if (!target) { location.href = path('contact/'); return; }
      var form = target.querySelector('[data-lk-form]');
      if (form) {
        pickType(form, go.dataset.type); setMemo(form, go.dataset.memo, target.getAttribute('data-memo'));
      }
      (target.closest('.k-close-f') || target).scrollIntoView({ behavior: window.KUI && window.KUI.calm.matches ? 'auto' : 'smooth', block: 'start' }); // 폼 제목까지 보이게
      setTimeout(function () { var n = target.querySelector('[name="region"]'); if (n && !narrow.matches) n.focus({ preventScroll: true }); }, 600);
      track('cost_helper_cta', { model: go.dataset.memo });
    });
    show(MODELS[0].k);
  }

  /* ---------- 6) 바로 상담 창 (2026-12-02) ----------
   * PC: 오른쪽 가운데 [전화 상담][상담 신청] 버튼 → 본사 전화번호와 빠른 상담 폼이 든 창.
   * 휴대폰: 화면을 가리지 않게 붙박이 버튼은 숨기고, 하단 메뉴의 '창업 상담'이 같은 창을 연다(전화는 하단 메뉴 '전화').
   * 창(dialog)을 못 쓰는 오래된 브라우저는 원래대로 상담 페이지로 간다. */
  var modals = {};
  function openModal(label, focusForm, kind, memo, tag) { // kind 'short' = 하단 상담 바와 홈의 상담 버튼에서 여는 세 칸짜리 창, memo = 고른 모델이나 연 자리(접수 내용의 '관심'), tag = 누른 자리
    var K = window.KUI; kind = kind || 'full';
    if (!K || !window.HTMLDialogElement) { location.href = path('contact/'); return; }
    var m = modals[kind], short = kind === 'short';
    if (!m) {
      m = modals[kind] = K.dialog({ kind: 'modal', cls: 'k-lead', keep: true, title: '창업 상담', body:
        '<p class="k-lead-t">전화로 바로 묻거나, 연락처를 남겨 주세요.</p>' +
        '<a class="k-lead-call" href="tel:' + TEL + '" data-label="consult_modal">' + K.icon('phone') + '<span>본사 창업 상담 전화</span><b>' + TEL + '</b><em>전화 걸기</em></a>' +
        '<p class="k-lead-or">연락처를 남겨 주시면 본사 창업 담당자가 연락드립니다. <span>상담을 신청해도 계약 의무는 없습니다.</span></p>' +
        '<div data-lead-form data-compact ' + (short ? 'data-short data-form="consult_bar" data-tag="[하단 상담 바]" data-memo="' + esc(pageMemo()) + '"' : 'data-memo="바로 상담 창"') + '></div>' +
        (short ? '<a class="k-lead-tel" href="tel:' + TEL + '" data-label="consult_modal">전화로 묻기 <b>' + TEL + '</b></a>' : '') });
      bind(m.body.querySelector('[data-lead-form]'));
    }
    if (m.el.open) return;
    if (short) { var lh = m.body.querySelector('[data-lead-form]'); lh.setAttribute('data-form', label || 'consult_bar'); lh.setAttribute('data-tag', '[' + (tag || memo || '하단 상담 바') + ']'); } // 같은 창을 여러 자리에서 여니, 접수 내용에 어느 자리였는지 남긴다
    var mf = m.body.querySelector('[data-lk-form]'); if (mf && mf.elements.memo) setMemo(mf, memo, short ? pageMemo() : '바로 상담 창');
    // 고른 모델(또는 업종변경 안내 페이지)에 맞는 상담 구분을 미리 골라 둔다
    var ty = memo ? typeOf(memo) : /\/franchise\/conversion\//.test(location.pathname) ? '업종전환' : /\/franchise\/beginner\//.test(location.pathname) ? '신규창업' : '';
    if (mf) pickType(mf, ty);
    m.el.classList.toggle('is-form', short && !!focusForm); // 신청 버튼으로 연 세 칸짜리 창은 적는 칸이 먼저 나오고 전화는 아래 한 줄이다. [전화 상담]으로 열면 전화번호가 먼저다
    m.open();
    track('consult_modal_open', { label: label || '' });
    var f = m.body.querySelector(focusForm ? (short ? '[name="name"]' : '[name="region"]') : '.k-lead-call');
    if (f && (!focusForm || K.fine.matches)) f.focus({ preventScroll: true }); // 휴대폰은 열자마자 자판이 올라오지 않게 둔다
  }
  /* 개인정보 수집·이용 안내: 동의 칸 옆 '자세히 보기'. 폼이 실제로 받는 항목만 적는다 */
  function openPrivacy() {
    window.KUI.dialog({ kind: 'modal', cls: 'k-privacy', title: '개인정보 수집·이용 안내', body:
      '<dl><dt>수집 항목</dt><dd>성함, 연락처(필수)<br>희망 지역, 관심 모델, 예상 예산, 상담 구분, 문의 내용(고르거나 적으신 경우)<br>신청하신 페이지와 홈페이지 방문 경로</dd>' +
      '<dt>이용 목적</dt><dd>창업 상담과 문의 안내</dd>' +
      '<dt>전달 방법</dt><dd>접수 알림은 메일 전송 서비스(FormSubmit)를 거쳐 본사 메일로 전달됩니다.</dd>' +
      '<dt>보유 기간</dt><dd>상담 처리가 끝나면 관련 법령에 따라 파기합니다.</dd>' +
      '<dt>동의하지 않을 때</dt><dd>동의하지 않으셔도 됩니다. 온라인 신청은 접수되지 않으며, 대표번호 ' + TEL + '로 전화하시면 상담받으실 수 있습니다.</dd></dl>' }).open();
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-privacy]');
    if (!a || !window.KUI || !window.HTMLDialogElement) return;
    e.preventDefault(); openPrivacy();
  });
  function pageMemo() { // 어느 페이지에서 남겼는지: 본문 폼의 관심 메모 → 홈 → 없으면 페이지 제목
    var h = document.querySelector('main [data-lead-form]');
    var t = document.querySelector('main h1');
    return (h && h.getAttribute('data-memo')) || (document.documentElement.hasAttribute('data-home-layout') ? '홈' : t ? t.textContent.replace(/\s+/g, ' ').trim().slice(0, 40) : '');
  }
  function dock() {
    if (!window.HTMLDialogElement || document.querySelector('.lk-dock')) return;
    var d = document.createElement('div');
    d.className = 'lk-dock';
    d.setAttribute('role', 'complementary');
    d.setAttribute('aria-label', '바로 상담');
    d.innerHTML =
      '<a class="lk-dock-btn" href="tel:' + TEL + '" data-label="dock_tel" data-lk-call><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 3.5h3l1.4 4.1-2 1.4a12 12 0 0 0 6 6l1.4-2 4.1 1.4v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z"/></svg><span>전화 상담</span></a>' +
      '<button type="button" class="lk-dock-btn" data-lk-open><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5h14v10H9l-4 4z"/><path d="M9 9h6M9 12h4"/></svg><span>상담 신청</span></button>';
    document.body.appendChild(d);
    document.documentElement.classList.add('lk-dock-on');
    // 마우스로 쓰는 PC 에서는 전화 버튼도 창을 연다(번호를 크게 보여 줌). 휴대폰·태블릿은 바로 전화가 걸린다.
    var finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    document.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('[data-lk-open], [data-lk-call], .mobile-bottom-nav a[href$="contact/"], [data-home-layout] :is(.nav-cta,.panel-cta)');
      if (!t || (t.localName === 'a' && (e.ctrlKey || e.metaKey || e.shiftKey))) return; // 새 탭으로 여는 누름은 링크 그대로
      if (t.hasAttribute('data-lk-call') && !finePointer) return; // 휴대폰: tel: 그대로
      e.preventDefault();
      // 홈에서는 어느 상담 버튼이든 세 칸짜리 창을 연다. 예산과 상담 구분까지 적는 폼은 홈 맨 아래와 창업 상담 페이지에 있다
      var home = document.documentElement.hasAttribute('data-home-layout'), spot = home && (t.closest('.mobile-bottom-nav') ? '홈 아래 메뉴' : t.closest('.lk-dock') ? '홈 오른쪽 버튼' : t.closest('.nav-cta') ? '홈 상단 버튼' : t.closest('.panel-cta') ? '홈 메뉴 버튼' : '');
      openModal(t.getAttribute('data-label') || (t.hasAttribute('data-lk-open') ? 'dock_form' : t.closest('.panel-cta') ? 'nav' : 'bottom_nav'), !t.hasAttribute('data-lk-call'), t.getAttribute('data-lk-open') || (home ? 'short' : ''), t.getAttribute('data-lk-memo'), t.getAttribute('data-lk-tag') || spot);
    });
  }

  /* ---------- 7) 하단 상담 바 (2026-12-24) ----------
   * 창업안내(/franchise/ 와 그 아래 페이지)와 홈에서 화면 아래에 늘 보인다. 홈은 PC 에서만, 첫 화면 영상을 지난 뒤부터 보인다.
   * 넓은 화면: 전화번호와 세 칸(성함·연락처·희망 지역)이 한 줄. 900px 이하: 하단 메뉴 자리에 [비용][전화][상담 신청] 세 버튼.
   * 본문 상담 폼이 화면에 들어오면 내려가 있고, 닫거나 접수하면 이번 방문 동안 접혀 오른쪽 버튼(.lk-dock)으로 돌아간다. */
  var BAR_OFF = 'kinoya_bar_off';
  function bar() {
    if (!window.HTMLDialogElement || !window.IntersectionObserver || document.querySelector('.lk-bar')) return;
    var home = document.documentElement.hasAttribute('data-home-layout') && window.matchMedia('(min-width: 901px)').matches; // 홈은 PC 에서만. 휴대폰 홈은 매장 찾기·메뉴가 든 아래 메뉴를 그대로 둔다
    if (!(home || /\/franchise\//.test(location.pathname)) || /\/(en|ja)\//.test(location.pathname)) return;
    var html = document.documentElement, b = document.createElement('div');
    b.className = 'lk-bar';
    b.setAttribute('role', 'region');
    b.setAttribute('aria-label', '창업 상담 신청');
    b.innerHTML = '<div class="lk-bar-in">' +
      '<a class="lk-bar-tel" href="tel:' + TEL + '" data-label="consult_bar" data-lk-call><span>본사 창업 상담</span><b>' + TEL + '</b></a>' +
      '<form class="lk-bar-form" novalidate>' +
      '<input name="name" autocomplete="name" maxlength="30" aria-label="성함" placeholder="성함" required>' +
      '<input name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" aria-label="연락처" placeholder="연락처" required>' +
      '<input name="region" maxlength="40" aria-label="희망 지역" placeholder="희망 지역">' +
      '<span class="lk-bar-ok"><label><input type="checkbox" name="consent" required> 개인정보 수집·이용 동의</label> <a href="' + path('contact/') + '#consult-form" data-label="consult_bar_terms" data-privacy>자세히</a></span>' +
      '<button type="submit">상담 신청</button></form>' +
      '<p class="lk-bar-done" role="status" hidden>상담 신청이 접수되었습니다. 담당자가 확인 후 남겨 주신 연락처로 연락드립니다.</p>' +
      '<button type="button" class="lk-bar-x" aria-label="상담 신청 줄 닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>' +
      '<div class="lk-bar-m">' + (/\/cost\/(index\.html)?$/.test(location.pathname) ? '<a class="is-cost" href="' + path('franchise/faq/') + '" data-label="consult_bar">질문</a>' : '<a class="is-cost" href="' + path('franchise/cost/') + '" data-label="consult_bar">비용</a>') +
      '<a class="is-tel" href="tel:' + TEL + '" data-label="consult_bar">전화</a><button type="button" data-lk-open="short" data-label="consult_bar">상담 신청</button></div>';
    document.body.appendChild(b);
    html.classList.add('lk-bar-on');
    var closed = false; try { closed = !!sessionStorage.getItem(BAR_OFF); } catch (e) {}
    function fold() { html.classList.add('lk-bar-folded'); try { sessionStorage.setItem(BAR_OFF, '1'); } catch (e) {} }
    if (closed) html.classList.add('lk-bar-folded');
    b.querySelector('.lk-bar-x').addEventListener('click', fold);
    // 본문 상담 폼이 보이는 동안에는 내려가 있다
    var seen = new Set();
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) { if (x.isIntersecting) seen.add(x.target); else seen.delete(x.target); });
      var away = seen.size > 0 && !b.contains(document.activeElement); // 적는 중에는 치우지 않는다
      b.classList.toggle('is-away', away);
      if ('inert' in b) b.inert = away;
    }, { rootMargin: '0px 0px -120px 0px' });
    document.querySelectorAll('main [data-lead-form]').forEach(function (h) { io.observe(h); });
    var form = b.querySelector('form'), busy = false;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (busy || PREVIEW) return;
      var v = checkLead(form);
      if (!v) return;
      busy = true;
      var btn = form.querySelector('button');
      btn.disabled = true; btn.textContent = '보내는 중…';
      deliver(v, { type: '미정', memo: pageMemo(), tag: '[하단 상담 바]', form: 'consult_bar' })
        .then(function (ok) {
          if (!ok) { failed(form); return; }
          toast(''); form.hidden = true; b.querySelector('.lk-bar-done').hidden = false;
          try { sessionStorage.setItem(BAR_OFF, '1'); } catch (e2) {}
        })
        .finally(function () { busy = false; btn.disabled = false; btn.textContent = '상담 신청'; });
    });
  }

  function init() {
    document.querySelectorAll('[data-lead-form]').forEach(bind);
    document.querySelectorAll('[data-cost-helper]').forEach(bindCost);
    dock();
    bar();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  window.KinoyaLeadKit = { track: track, sourceText: sourceText, toast: toast };
  window.KinoyaLeadSource = { text: sourceText };
})();
