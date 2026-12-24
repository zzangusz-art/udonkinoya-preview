/* 우동키노야 창업 리드 키트 (2026-11-26)
 * 1) 유입 경로 기록: 첫 방문 랜딩·외부 유입처·UTM 을 이 브라우저에 30일 보관 → 상담 접수에 함께 남긴다.
 * 2) 빠른 상담 폼: [data-lead-form] 자리에 4칸짜리 폼을 그린다. 접수는 기존 상담 폼과 같은 길
 *    (tables/consultations → 관리자 '상담 신청', 알림 메일)로 보낸다.
 * 3) 창업비용 도우미: [data-cost-helper] 자리에 모델별 공개 금액을 보여 주고 상담으로 이어 준다.
 * 4) 전환 측정: 전화 클릭·상담 버튼·상담 창 열림·접수 완료를 gtag/dataLayer 이벤트로 보내고, 운영 서버(/api/t)에도 숫자만 보낸다(쿠키 없음).
 * 7) 하단 상담 바: 창업안내(/franchise/ 와 그 아래 쪽)에서만 화면 아래에 늘 보인다(2026-12-24).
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
  function toast(msg) { // 앞서 뜬 말풍선은 지운다. 빈 글이면 지우기만 한다
    document.querySelectorAll('.lk-toast').forEach(function (x) { x.remove(); });
    if (!msg) return;
    var el = document.createElement('div');
    el.className = 'lk-toast';
    el.setAttribute('role', 'status');
    el.textContent = msg;
    document.body.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('is-on'); });
    setTimeout(function () { el.classList.remove('is-on'); setTimeout(function () { el.remove(); }, 400); }, 3800);
  }

  /* ---------- 5) 미리보기: 제출 차단 ---------- */
  if (PREVIEW) {
    document.addEventListener('submit', function (e) {
      e.preventDefault();
      e.stopImmediatePropagation();
      toast('미리보기 화면입니다. 상담 신청은 운영 사이트에서만 접수됩니다.');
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
  var TYPES = [['신규창업', '신규 창업'], ['업종전환', '업종전환(운영 중인 매장)'], ['기존점포보유', '점포 보유'], ['미정', '아직 미정']];
  var BUDGETS = ['8천만원 이하', '8천만~1억원', '1억~1억 5천만원', '1억 5천만원 이상', '미정'];
  var uid = 0;

  function formHTML(opt) {
    var id = 'lk' + (++uid);
    var type = opt.type || '신규창업';
    return '' +
      '<div class="lk-card">' +
      (opt.compact ? '' : '<div class="lk-head"><p class="lk-eyebrow">창업 상담</p>' +
      '<p class="lk-title">' + esc(opt.title || '내 지역 출점 가능 여부부터 확인해 보세요') + '</p>' +
      '<p class="lk-sub">' + esc(opt.sub || '이름과 연락처만 남기면 본사 창업 담당자가 연락드립니다. 상담은 계약 의무가 없습니다.') + '</p></div>') +
      '<form class="lk-form" novalidate data-lk-form>' +
      '<div class="lk-row2">' +
      '<label class="lk-field"><span>성함 <em>*</em></span><input name="name" autocomplete="name" required maxlength="30" placeholder="홍길동"></label>' +
      '<label class="lk-field"><span>연락처 <em>*</em></span><input name="phone" type="tel" inputmode="tel" autocomplete="tel" required maxlength="20" placeholder="010-0000-0000"></label>' +
      '</div><div class="lk-row2' + (opt.short ? ' is-one' : '') + '">' +
      '<label class="lk-field"><span>희망 지역</span><input name="region" maxlength="40" placeholder="예: 경기 고양시 일산"></label>' +
      (opt.short ? '' : '<label class="lk-field"><span>예상 예산</span><select name="budget"><option value="">선택</option>' + BUDGETS.map(function (b) { return '<option>' + b + '</option>'; }).join('') + '</select></label>') +
      '</div>' +
      (opt.short ? '' : '<fieldset class="lk-types"><legend>상담 구분</legend>' + TYPES.map(function (t) {
        return '<label><input type="radio" name="startup_type" value="' + t[0] + '"' + (t[0] === type ? ' checked' : '') + '><span>' + t[1] + '</span></label>';
      }).join('') + '</fieldset>') +
      '<label class="lk-consent"><input type="checkbox" name="consent" required> <span>개인정보(성함·연락처·지역) 수집·이용에 동의합니다. 상담 안내에만 쓰고 처리 후 파기합니다. <a href="' + path('contact/') + '#consult-form">전문 보기</a></span></label>' +
      '<input type="hidden" name="memo" value="' + esc(opt.memo || '') + '">' +
      '<div class="lk-actions"><button type="submit" class="lk-submit">무료 창업 상담 신청</button>' +
      (opt.compact ? '' : '<a class="lk-tel" href="tel:' + TEL + '" data-label="lead_form">전화 ' + TEL + '</a>') + '</div>' +
      (PREVIEW ? '<p class="lk-preview">미리보기 화면에서는 접수되지 않습니다.</p>' : '') +
      '</form>' +
      '<div class="lk-done" hidden><p class="lk-title">상담 신청이 접수되었습니다.</p><p class="lk-sub">담당자가 확인 후 남겨 주신 연락처로 연락드립니다. 급하시면 ' + TEL + '로 전화 주세요.</p></div>' +
      '</div>';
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

  function sendMail(p) {
    return lookupNotify().then(function () { return fetch('https://formsubmit.co/ajax/' + encodeURIComponent(notifyEmail), {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        _subject: '[우동키노야 빠른 창업상담] ' + p.name + '님 (' + p.startup_type + ' / ' + p.region + ')',
        _template: 'table', _captcha: 'false',
        '신청자 성함': p.name, '연락처': p.phone, '희망지역': p.region, '상담 구분': p.startup_type,
        '예상 예산': p.budget || '(미선택)', '문의 내용': p.message, '유입 경로': p.lead_source || '(기록 없음)',
        '접수 일시(KST)': new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' })
      })
    }).then(function (r) { return !!(r && r.ok); }).catch(function () { return false; }); });
  }
  // Firestore 상담 규칙(kinoya_consultations)이 허용하는 항목만 — 그 밖의 항목이 섞이면 저장이 거부된다
  var FS_KEYS = ['id', 'name', 'phone', 'region', 'startup_type', 'message', 'consent', 'source_page', 'status', 'created_at'];
  function forFirestore(p) { var o = {}; FS_KEYS.forEach(function (k) { o[k] = p[k]; }); o.message = String(o.message || '').slice(0, 9000); return o; }

  // 빈칸·전화번호·동의를 확인하고, 문제가 있으면 그 칸으로 보낸다
  function checkLead(f) {
    var name = f.name.value.trim(), phone = f.phone.value.trim();
    if (!name || !phone) { toast('성함과 연락처를 입력해 주세요.'); (name ? f.phone : f.name).focus(); return null; }
    if (!/^[0-9+\-\s()]{8,20}$/.test(phone)) { toast('연락처를 숫자로 입력해 주세요.'); f.phone.focus(); return null; }
    if (!f.consent.checked) { toast('개인정보 수집·이용에 동의해 주세요.'); f.consent.focus(); return null; }
    return { name: name, phone: phone, region: f.region.value.trim() };
  }
  // 접수 한 건을 보낸다(본문 폼·상담 창·하단 상담 바 공용). 접수됐으면 true
  // 운영 서버 볼륨(/api/consult)에도 함께 저장 — 둘 중 하나라도 저장되면 접수 완료, 둘 다 안 되면 메일이라도 간 경우만 접수로 본다
  function deliver(v, o) {
    var src = sourceText();
    var p = {
      id: (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()),
      created_at: Date.now(), name: v.name, phone: v.phone, region: v.region || ('[' + o.type + ']'),
      startup_type: o.type, message: [o.tag, o.budget ? '예상 예산: ' + o.budget : '', o.memo ? '관심: ' + o.memo : '', src ? '유입: ' + src : ''].filter(Boolean).join('\n'),
      consent: true, source_page: location.pathname, status: 'new', budget: o.budget || '', lead_source: src, form_name: o.form
    };
    var apiSave = fetch(path('api/consult'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(p), keepalive: true })
      .then(function (r) { return !!(r && r.ok); }).catch(function () { return false; });
    return fetch(path('tables/consultations'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(forFirestore(p)) })
      .then(function (r) { if (!r.ok) throw new Error('save ' + r.status); })
      .catch(function (err) { return apiSave.then(function (ok) { if (!ok) throw err; }); })
      .then(function () { return sendMail(p); })
      .then(function (mailed) { track('generate_lead', { form_name: p.form_name, startup_type: p.startup_type, budget: p.budget, email_dispatched: mailed }); return true; })
      .catch(function () {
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
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (busy || PREVIEW) return;
      var f = form.elements;
      var v = checkLead(f);
      if (!v) return;
      var typeEl = form.querySelector('[name="startup_type"]:checked');
      busy = true;
      var btn = form.querySelector('.lk-submit');
      btn.disabled = true; btn.textContent = '보내는 중…';
      deliver(v, { type: typeEl ? typeEl.value : '미정', budget: f.budget ? f.budget.value : '', memo: f.memo.value, tag: host.getAttribute('data-tag') || '[빠른 상담 폼]', form: host.getAttribute('data-form') || 'quick_consult' })
        .then(function (ok) { if (ok) { toast(''); form.hidden = true; host.querySelector('.lk-done').hidden = false; } else toast(FAIL); })
        .finally(function () { busy = false; btn.disabled = false; btn.textContent = '무료 창업 상담 신청'; });
    });
  }

  /* ---------- 3) 창업비용 도우미 ---------- */
  var MODELS = [
    { k: 'compact', t: '10평대 바석(닷지)형', amt: '약 8천만원 전후', inc: '가맹·교육·인테리어·설비·간판·가구 포함 (본사 FAQ 기준)', type: '신규창업', note: '13~20석 1인 바 좌석. 실제 사례: 정자역점 13평 22석.' },
    { k: 'std30', t: '30평형 표준(홀+바석)', amt: '1억 2,485만원', inc: '가맹비·교육비·인테리어·주방설비·간판 (부가세 포함, 본사 표준 견적표)', type: '신규창업', note: '가맹 100호점까지 가맹비 30%·교육비 40% 지원(계약 시점 적용 여부 확인).' },
    { k: 'renewal', t: '리뉴얼(무권리 점포)', amt: '7,200만~8,200만원 사례', inc: '기존 바닥·천장·설비를 살리고 외관·다찌석·사인물 위주 시공', type: '기존점포보유', note: '건대점 7,400만원 · 일산차병원점 7,200만원 · 중앙대점 8,200만원.' },
    { k: 'conversion', t: '업종전환(운영 중인 식당)', amt: '약 4천만원 사례', inc: '기존 주방·홀 설비 재활용, 면기·숙성고·간판 등 필수 설비 보강', type: '업종전환', note: '합정점 월 4,000→9,500만원(약 2.4배) · 금천구청역점 월 1,900→8,000만원(약 4.2배), 본사 제공 전후 매출.' }
  ];
  function bindCost(host) {
    if (host.dataset.lkBound) return;
    host.dataset.lkBound = '1';
    host.classList.add('lk-host');
    host.innerHTML = '<div class="lk-card lk-cost"><div class="lk-head"><p class="lk-eyebrow">창업비용 도우미</p>' +
      '<p class="lk-title">내 상황에 맞는 모델을 고르면 공개된 기준 금액을 바로 보여 드립니다</p>' +
      '<p class="lk-sub">점포 보증금·권리금·현장별 별도공사는 제외된 참고 금액입니다. 확정 견적은 상담으로 받으세요.</p></div>' +
      '<div class="lk-models" role="radiogroup" aria-label="창업 모델">' + MODELS.map(function (m, i) {
        return '<button type="button" role="radio" aria-checked="' + (i === 0) + '" class="lk-model' + (i === 0 ? ' is-on' : '') + '" data-k="' + m.k + '">' + m.t + '</button>';
      }).join('') + '</div><div class="lk-result" aria-live="polite"></div></div>';
    var out = host.querySelector('.lk-result');
    function show(k) {
      var m = MODELS.filter(function (x) { return x.k === k; })[0];
      out.innerHTML = '<p class="lk-amt">' + m.amt + '</p><p class="lk-inc">' + m.inc + '</p><p class="lk-note">' + m.note + '</p>' +
        '<button type="button" class="lk-submit lk-go" data-type="' + m.type + '" data-memo="' + esc(m.t) + '">이 조건으로 견적 상담받기</button>';
      track('cost_helper_select', { model: m.k });
    }
    host.querySelectorAll('.lk-model').forEach(function (b) {
      b.addEventListener('click', function () {
        host.querySelectorAll('.lk-model').forEach(function (x) { x.classList.remove('is-on'); x.setAttribute('aria-checked', 'false'); });
        b.classList.add('is-on'); b.setAttribute('aria-checked', 'true'); show(b.dataset.k);
      });
    });
    out.addEventListener('click', function (e) {
      var go = e.target.closest('.lk-go');
      if (!go) return;
      var target = document.querySelector('[data-lead-form]');
      if (!target) { location.href = path('contact/'); return; }
      var form = target.querySelector('[data-lk-form]');
      if (form) {
        var r = form.querySelector('[name="startup_type"][value="' + go.dataset.type + '"]'); if (r) r.checked = true;
        form.elements.memo.value = go.dataset.memo;
      }
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(function () { var n = target.querySelector('[name="name"]'); if (n) n.focus({ preventScroll: true }); }, 600);
      track('cost_helper_cta', { model: go.dataset.memo });
    });
    show(MODELS[0].k);
  }

  /* ---------- 6) 바로 상담 창 (2026-12-02) ----------
   * PC: 오른쪽 가운데 [전화 상담][빠른 신청] 버튼 → 본사 전화번호와 빠른 상담 폼이 든 창.
   * 휴대폰: 화면을 가리지 않게 붙박이 버튼은 숨기고, 하단 메뉴의 '창업신청'이 같은 창을 연다(전화는 하단 메뉴 '전화').
   * 창(dialog)을 못 쓰는 오래된 브라우저는 원래대로 상담 페이지로 간다. */
  var modals = {};
  function ensureModal(kind) { // kind 'short' = 하단 상담 바에서 여는 세 칸짜리 창
    kind = kind || 'full';
    if (modals[kind]) return modals[kind];
    var modal = document.createElement('dialog');
    var short = kind === 'short', tid = 'lk-modal-title' + (short ? '-s' : '');
    modal.className = 'lk-modal';
    modal.setAttribute('aria-labelledby', tid);
    modal.innerHTML = '<div class="lk-modal-in">' +
      '<button type="button" class="lk-modal-x" aria-label="닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' +
      '<p class="lk-eyebrow">창업 상담</p>' +
      '<p class="lk-title" id="' + tid + '">전화로 바로 묻거나, 연락처를 남겨 주세요</p>' +
      '<a class="lk-modal-call" href="tel:' + TEL + '" data-label="consult_modal"><span class="lk-modal-call-l">본사 창업 상담 전화</span><b>' + TEL + '</b><span class="lk-modal-call-r">전화 걸기</span></a>' +
      '<p class="lk-modal-or">또는 연락처를 남기면 본사 창업 담당자가 연락드립니다. 상담은 계약 의무가 없습니다.</p>' +
      '<div data-lead-form data-compact ' + (short ? 'data-short data-form="consult_bar" data-tag="[하단 상담 바]" data-memo="' + esc(pageMemo()) + '"' : 'data-memo="바로 상담 창"') + '></div></div>';
    document.body.appendChild(modal);
    bind(modal.querySelector('[data-lead-form]'));
    modal.querySelector('.lk-modal-x').addEventListener('click', function () { modal.close(); });
    modal.addEventListener('click', function (e) { if (e.target === modal) modal.close(); }); // 바깥(어두운 곳) 누르면 닫기
    modal.addEventListener('close', function () { document.documentElement.classList.remove('lk-modal-open'); });
    return (modals[kind] = modal);
  }
  function openModal(label, focusForm, kind) {
    var m = ensureModal(kind);
    if (m.open) return;
    m.showModal();
    document.documentElement.classList.add('lk-modal-open');
    track('consult_modal_open', { label: label || '' });
    var f = focusForm ? m.querySelector('[name="name"]') : m.querySelector('.lk-modal-call');
    if (f) f.focus({ preventScroll: true });
  }
  function pageMemo() { // 어느 쪽에서 남겼는지: 본문 폼의 관심 메모 → 없으면 쪽 제목
    var h = document.querySelector('main [data-lead-form]');
    var t = document.querySelector('main h1');
    return (h && h.getAttribute('data-memo')) || (t ? t.textContent.replace(/\s+/g, ' ').trim().slice(0, 40) : '');
  }
  function dock() {
    if (!window.HTMLDialogElement || document.querySelector('.lk-dock')) return;
    var d = document.createElement('div');
    d.className = 'lk-dock';
    d.setAttribute('role', 'complementary');
    d.setAttribute('aria-label', '바로 상담');
    d.innerHTML =
      '<a class="lk-dock-btn" href="tel:' + TEL + '" data-label="dock_tel" data-lk-call><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 3.5h3l1.4 4.1-2 1.4a12 12 0 0 0 6 6l1.4-2 4.1 1.4v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z"/></svg><span>전화 상담</span></a>' +
      '<button type="button" class="lk-dock-btn" data-lk-open><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5h14v10H9l-4 4z"/><path d="M9 9h6M9 12h4"/></svg><span>빠른 신청</span></button>';
    document.body.appendChild(d);
    document.documentElement.classList.add('lk-dock-on');
    // 마우스로 쓰는 PC 에서는 전화 버튼도 창을 연다(번호를 크게 보여 줌). 휴대폰·태블릿은 바로 전화가 걸린다.
    var finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    document.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('[data-lk-open], [data-lk-call], .mobile-bottom-nav a[href$="contact/"]');
      if (!t) return;
      if (t.hasAttribute('data-lk-call') && !finePointer) return; // 휴대폰: tel: 그대로
      e.preventDefault();
      openModal(t.getAttribute('data-label') || (t.hasAttribute('data-lk-open') ? 'dock_form' : 'bottom_nav'), !t.hasAttribute('data-lk-call'), t.getAttribute('data-lk-open'));
    });
  }

  /* ---------- 7) 하단 상담 바 (2026-12-24) ----------
   * 창업안내(/franchise/ 와 그 아래 쪽)에서만 화면 아래에 늘 보인다.
   * 넓은 화면: 전화번호와 세 칸(성함·연락처·희망 지역)이 한 줄. 900px 이하: 하단 메뉴 자리에 [전화][창업 상담 신청] 두 버튼.
   * 본문 상담 폼이 화면에 들어오면 내려가 있고, 닫거나 접수하면 이번 방문 동안 접혀 오른쪽 버튼(.lk-dock)으로 돌아간다. */
  var BAR_OFF = 'kinoya_bar_off';
  function bar() {
    if (!window.HTMLDialogElement || !window.IntersectionObserver || document.querySelector('.lk-bar')) return;
    if (!/\/franchise\//.test(location.pathname) || /\/(en|ja)\//.test(location.pathname)) return;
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
      '<span class="lk-bar-ok"><label><input type="checkbox" name="consent" required> 개인정보 수집·이용 동의</label> <a href="' + path('contact/') + '#consult-form" data-label="consult_bar_terms">전문</a></span>' +
      '<button type="submit">상담 신청</button></form>' +
      '<p class="lk-bar-done" role="status" hidden>상담 신청이 접수되었습니다. 담당자가 확인 후 남겨 주신 연락처로 연락드립니다.</p>' +
      '<button type="button" class="lk-bar-x" aria-label="상담 신청 줄 닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>' +
      '<div class="lk-bar-m"><a href="tel:' + TEL + '" data-label="consult_bar">전화</a><button type="button" data-lk-open="short" data-label="consult_bar">창업 상담 신청</button></div>';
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
      var v = checkLead(form.elements);
      if (!v) return;
      busy = true;
      var btn = form.querySelector('button');
      btn.disabled = true; btn.textContent = '보내는 중…';
      deliver(v, { type: '미정', memo: pageMemo(), tag: '[하단 상담 바]', form: 'consult_bar' })
        .then(function (ok) {
          if (!ok) { toast(FAIL); return; }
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
