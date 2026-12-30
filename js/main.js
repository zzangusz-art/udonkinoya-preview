/* =========================================================
   우동키노야 공통 JavaScript
   - Nav 스크롤 상태 / 모바일 메뉴
   - FAQ 아코디언
   - 모바일 플로팅 CTA
   - 상담 폼 제출 (RESTful Table API)
   - Reveal on scroll
   ========================================================= */

// Shared progressive presentation, loaded independently of data services.
if (!document.getElementById('atelier-script')) {
  var atelierScript = document.createElement('script');
  atelierScript.id = 'atelier-script';
  atelierScript.src = new URL('atelier.js?v=a01aa903', document.currentScript.src).href;
  document.head.append(atelierScript);
}

// Load shared validation/API without replacing window.fetch or touching external requests.
if (!window.KinoyaRuntimeReady) {
  window.KinoyaRuntimeReady = window.KinoyaRuntime ? Promise.resolve(window.KinoyaRuntime) : new Promise(function(resolve,reject){
    var curSrc = document.currentScript ? document.currentScript.src : location.href;
    if (!window.__kinoyaFirebaseBridgeInstalled) {
      var bridge = document.createElement('script');
      bridge.async = false;
      bridge.src = new URL('firebase-bridge.js?v=bf068a75', curSrc).href;
      document.head.append(bridge);
    }
    var script=document.createElement('script');
    // Run the runtime after the bridge so its first table read can reach Firebase.
    script.async = false;
    script.src=new URL('site-runtime.js?v=f13524c7',curSrc).href;
    script.onload=function(){resolve(window.KinoyaRuntime);};script.onerror=function(){reject(new Error('공통 API를 불러오지 못했습니다.'));};document.head.append(script);
  });
}

// Subpages share this loader; the home page starts it earlier in the head.
if (!window.KinoyaLogo && !document.getElementById('logo-first-script')) {
  var logoScript = document.createElement('script');
  logoScript.id = 'logo-first-script';
  logoScript.src = new URL('logo-first.js?v=f4d3021f', document.currentScript.src).href;
  logoScript.async = true;
  document.head.appendChild(logoScript);
}

// Only hero pages need the mobile video composition helper.
if (document.querySelector('.hero > .hero-video') && !document.getElementById('hero-video-fit-script')) {
  var videoFitScript = document.createElement('script');
  videoFitScript.id = 'hero-video-fit-script';
  videoFitScript.src = new URL('hero-video-fit.js?v=93c9949b', document.currentScript.src).href;
  videoFitScript.async = true;
  document.head.appendChild(videoFitScript);
}

// Shared scroll/section navigation state for home and detail pages.
if (document.getElementById('nav') && !document.getElementById('nav-state-script')) {
  var navStateScript = document.createElement('script');
  navStateScript.id = 'nav-state-script';
  navStateScript.src = new URL('nav-state.js?v=9c5530ab', document.currentScript.src).href;
  navStateScript.async = true;
  document.head.appendChild(navStateScript);
}

// 메뉴 버튼과 질문 펼치기는 서버 응답(관리자에서 고친 내용)을 기다리지 않고 바로 쓸 수 있게 먼저 잇는다
function initKinoyaFirst() {
  /* ---------- Mobile menu toggle ---------- */
  var toggle = document.querySelector('.nav-mobile-toggle');
  var panel = document.querySelector('.nav-mobile-panel');
  if (toggle && panel) {
    var openLabel = toggle.getAttribute('aria-label') || '메뉴 열기';
    panel.id = panel.id || 'site-mobile-menu';
    toggle.setAttribute('aria-controls', panel.id);
    panel.inert = true;
    function setMenuOpen(open, restoreFocus) {
      panel.classList.toggle('is-open', open);
      toggle.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? (document.documentElement.lang === 'ko' ? '메뉴 닫기' : 'Close menu') : openLabel);
      panel.inert = !open;
      if (open) (panel.querySelector('.panel-x') || panel.querySelector('a'))?.focus({ preventScroll: true });
      else if (restoreFocus) toggle.focus();
    }
    toggle.addEventListener('click', function () { setMenuOpen(!panel.classList.contains('is-open'), true); });
    panel.querySelectorAll('a').forEach(function (a) {
      // 다른 자리로 옮겨 가는 링크는 이동이 시작된 다음에 닫는다. 먼저 닫으면 그때 부르는 '뒤로 가기'가 이동을 취소해 제자리에 머문다
      a.addEventListener('click', function () { if (/^https?:$/.test(a.protocol)) setTimeout(setMenuOpen, 0, false, true); else setMenuOpen(false, true); });
    });
    document.addEventListener('keydown', function (event) {
      if (!panel.classList.contains('is-open') || document.querySelector('dialog[open]')) return; // 메뉴 위에 찾기 창이 떠 있으면 글쇠는 그 창의 것이다
      if (event.key === 'Escape') { event.preventDefault(); setMenuOpen(false, true); }
      if (event.key === 'Tab') {
        var items = (panel.querySelector('.panel-x') ? [] : [toggle]).concat(Array.from(panel.querySelectorAll('a[href],button:not([disabled]),summary')).filter(function (el) { return el.getClientRects().length; }));
        var first = items[0], last = items[items.length - 1];
        if (event.shiftKey && (document.activeElement === first || !items.includes(document.activeElement))) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && (document.activeElement === last || !items.includes(document.activeElement))) { event.preventDefault(); first.focus(); }
      }
    });
    window.addEventListener('resize', function () {
      if (panel.classList.contains('is-open') && getComputedStyle(toggle).display === 'none') setMenuOpen(false, false);
    });
  }

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll('.faq-item').forEach(function (item) {
    var q = item.querySelector('.faq-q');
    var a = item.querySelector('.faq-a');
    if (!q || !a) return;
    // set initial max-height for open items (server-rendered open state none by default)
    q.addEventListener('click', function () {
      var isOpen = item.classList.contains('is-open');
      // close siblings within same list (accordion behavior optional: allow multi-open)
      item.classList.toggle('is-open', !isOpen);
      if (!isOpen) {
        a.style.maxHeight = a.scrollHeight + 40 + 'px';
        q.setAttribute('aria-expanded', 'true');
      } else {
        a.style.maxHeight = '0px';
        q.setAttribute('aria-expanded', 'false');
      }
    });
  });
}

function initKinoyaPage() {
  function fetch(url,options){return window.KinoyaRuntimeReady.then(function(R){return R.fetch(url,options);});}

  /* ---------- Autoplay loop videos ---------- */
  function away(v) { var r = v.getBoundingClientRect(); return r.bottom < 0 || r.top > window.innerHeight; } // 화면 밖 영상은 쉬게 둔다
  function keepAutoplayVideosRunning() {
    document.querySelectorAll('video[autoplay]').forEach(function (v) {
      v.muted = true;
      v.defaultMuted = true;
      v.loop = true;
      v.playsInline = true;
      v.setAttribute('playsinline', '');
      v.setAttribute('webkit-playsinline', '');
      if (v.paused && !away(v)) {
        var p = v.play();
        if (p && typeof p.catch === 'function') p.catch(function () {});
      }
      if (!v.dataset.autoplayLoopBound) {
        v.dataset.autoplayLoopBound = 'true';
        v.addEventListener('ended', function () {
          v.currentTime = 0;
          var p2 = v.play();
          if (p2 && typeof p2.catch === 'function') p2.catch(function () {});
        });
        v.addEventListener('pause', function () {
          if (!document.hidden && !v.controls && !away(v)) {
            var p3 = v.play();
            if (p3 && typeof p3.catch === 'function') p3.catch(function () {});
          }
        });
      }
    });
  }
  keepAutoplayVideosRunning();
  setInterval(keepAutoplayVideosRunning, 1500);
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) keepAutoplayVideosRunning();
  });

  /* ---------- FAQ category tabs ---------- */
  var tabs = document.querySelectorAll('.faq-category-tabs button');
  if (tabs.length) {
    tabs.forEach(function (btn) {
      btn.addEventListener('click', function () {
        tabs.forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        var cat = btn.getAttribute('data-cat');
        document.querySelectorAll('.faq-list [data-cat]').forEach(function (item) {
          if (cat === 'all' || item.getAttribute('data-cat') === cat) {
            item.style.display = '';
          } else {
            item.style.display = 'none';
          }
        });
      });
    });

    /* 상단 메뉴 드롭다운(#cat-브랜드 등)으로 진입 시 해당 카테고리 탭 자동 선택 */
    var applyCatHash = function () {
      var hash = window.location.hash;
      if (hash && hash.indexOf('#cat-') === 0) {
        var wantedCat = hash.slice(5);
        var targetTab = document.querySelector('.faq-category-tabs button[data-cat="' + wantedCat + '"]');
        if (targetTab) {
          targetTab.click();
          var tabsEl = document.querySelector('.faq-category-tabs');
          if (tabsEl) {
            setTimeout(function () { tabsEl.scrollIntoView({ block: 'start' }); }, 60);
          }
        }
      }
    };
    applyCatHash();
    window.addEventListener('hashchange', applyCatHash);
  }

  /* ---------- 모바일 하단 내비게이션: 현재 위치 강조 ---------- */
  var bottomNav = document.querySelector('.mobile-bottom-nav');
  if (bottomNav) {
    var stripIndex = function (pathname) {
      return pathname.replace(/\/index\.html$/, '/');
    };
    var curPath = stripIndex(new URL(document.baseURI).pathname);
    var homeLink = bottomNav.querySelector('a[data-match="/"]');
    var homeAbsPath = homeLink ? stripIndex(new URL(homeLink.getAttribute('href'), document.baseURI).pathname) : null;

    bottomNav.querySelectorAll('a[data-match]').forEach(function (a) {
      var match = a.getAttribute('data-match');
      if (match === '/') {
        if (homeAbsPath && curPath === homeAbsPath) { a.classList.add('is-active'); }
      } else if (curPath.indexOf(match) !== -1) {
        a.classList.add('is-active');
      }
    });
  }

  /* ---------- Footer: SNS 링크 통합 관리 (관리자 페이지에서 입력한 URL을 자동 반영 · 미입력 시 숨김) ----------
     관리자 페이지(/admin)의 "SNS 링크 관리" 항목(social.sns.*)에 URL을 입력·저장해두면,
     모든 페이지의 footer에 있는 SNS/지도 아이콘이 자동으로 표시되어 실제 링크로 연결됩니다.
     링크가 입력되지 않았거나 비워둔 항목은 화면에 노출되지 않습니다(display:none). */
  (function () {
    var snsItems = document.querySelectorAll('.footer-sns-item[data-label]:not(.footer-share-btn)');
    if (!snsItems.length) return;

    var snsKeyByLabel = {
      naver_map: 'social.sns.navermap',
      google_map: 'social.sns.googlemap',
      kakao_map: 'social.sns.kakaomap',
      tmap: 'social.sns.tmap',
      blog: 'social.sns.blog',
      youtube: 'social.sns.youtube',
      instagram: 'social.sns.instagram',
      tiktok: 'social.sns.tiktok',
      threads: 'social.sns.threads',
      facebook: 'social.sns.facebook',
      kakao_channel: 'social.sns.kakaochannel',
      kakao_story: 'social.sns.kakaostory'
    };

    function applySnsRows(byKey) {
      [['youtube', '#social [data-sns="youtube"]'], ['blog', '#social [data-sns="blog"]']].forEach(function (entry) {
        var row = byKey['social.sns.' + entry[0]];
        var target = document.querySelector(entry[1]);
        if (!target || !row) return;
        var value = String(row.value == null ? '' : row.value).trim();
        try {
          var url = value && window.KinoyaRuntime ? window.KinoyaRuntime.safeURL(value) : value;
          if (/^https?:\/\//i.test(url)) target.setAttribute('href', url);
          else target.removeAttribute('href');
        } catch (e) { target.removeAttribute('href'); }
      });
      snsItems.forEach(function (el) {
        var label = el.getAttribute('data-label');
        var key = snsKeyByLabel[label];
        var hasCustomRow = Boolean(key && Object.prototype.hasOwnProperty.call(byKey, key));
        var rawUrl = hasCustomRow ? String(byKey[key].value == null ? '' : byKey[key].value).trim() : null;

        if (rawUrl !== null) {
          if (!rawUrl || rawUrl === '#') {
            el.removeAttribute('href');
            el.classList.add('is-placeholder');
            el.style.display = 'none';
            return;
          }
          try {
            var safe = window.KinoyaRuntime ? window.KinoyaRuntime.safeURL(rawUrl) : rawUrl;
            el.setAttribute('href', safe);
            el.setAttribute('target', '_blank');
            el.setAttribute('rel', 'noopener');
            el.setAttribute('data-event', 'footer_sns_click');
            el.classList.remove('is-placeholder');
            el.style.display = '';
          } catch (e) {
            el.removeAttribute('href');
            el.classList.add('is-placeholder');
            el.style.display = 'none';
          }
        } else {
          // DB에 별도 저장값이 없을 때: 기본 href가 '#'이거나 is-placeholder이면 숨김 유지
          var curHref = (el.getAttribute('href') || '').trim();
          if (!curHref || curHref === '#' || el.classList.contains('is-placeholder')) {
            el.classList.add('is-placeholder');
            el.style.display = 'none';
          } else {
            el.classList.remove('is-placeholder');
            el.style.display = '';
          }
        }
      });
    }

    // 초기 즉시 동기화 (캐시 우선 적용 후 서버 값 반영)
    applySnsRows({});
    try {
      var cached = JSON.parse(localStorage.getItem('cms_cache') || '{}');
      if (cached && typeof cached === 'object') applySnsRows(cached);
    } catch (e) {}

    ['kinoya:cms-ready', 'home-cms-loaded'].forEach(function (evName) {
      document.addEventListener(evName, function (e) {
        if (e.detail && e.detail.rows) applySnsRows(e.detail.rows);
      });
    });

    if (window.KinoyaRuntimeReady) {
      window.KinoyaRuntimeReady.then(function (R) { return R.all('site_content'); })
        .then(function (rows) {
          var byKey = {};
          (rows || []).forEach(function (r) { if (r && r.key) byKey[r.key] = r; });
          applySnsRows(byKey);
        })
        .catch(function (err) {
          console.warn('[sns] SNS 링크를 불러오지 못했습니다(기본 상태 유지):', err);
        });
    }
  })();

  /* ---------- 협력사 로고 (홈페이지에만 존재) ----------
     관리자 페이지(/admin)의 "협력사 로고 관리"에서 등록한 로고를 partner_logos
     테이블에서 읽어와 상단/중간/하단 3줄로 놓습니다. 저절로 흐르지 않습니다.
     등록된 로고가 하나도 없으면 섹션 자체를 숨깁니다. */
  (function () {
    var partnerSection = document.getElementById('partner-logos-section');
    if (!partnerSection) return; // 홈페이지가 아니면 아예 없음

    var rowContainers = {
      top: document.getElementById('partner-row-top'),
      middle: document.getElementById('partner-row-middle'),
      bottom: document.getElementById('partner-row-bottom')
    };

    var pEscapeHtml = function (value) {
      return String(value == null ? '' : value).replace(/&/g, '&amp;')
        .replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    };

    window.KinoyaRuntimeReady.then(function(R){return R.all('partner_logos');}).then(function(rows){return {data:rows};})
      .then(function (json) {
        var rows = (json && json.data) || [];
        if (!rows.length) return; // 등록된 로고가 없으면 섹션을 숨긴 채로 유지

        var byRow = { top: [], middle: [], bottom: [] };
        rows.forEach(function (r) {
          if (byRow[r.row] && r.image) byRow[r.row].push(r);
        });

        var anyRendered = false;
        ['top', 'middle', 'bottom'].forEach(function (rowKey) {
          var container = rowContainers[rowKey];
          var items = byRow[rowKey];
          if (!container || !items.length) return;

          items.sort(function (a, b) { return (a.sort_order || 0) - (b.sort_order || 0); });

          var itemHtml = items.map(function (item) {
            var img = '<img src="' + pEscapeHtml(item.image) + '" alt="' + pEscapeHtml(item.name || '') + '" loading="lazy">';
            var inner = item.link_url
              ? '<a href="' + pEscapeHtml((function(){try{return window.KinoyaRuntime.safeURL(item.link_url);}catch(e){return '#';}})()) + '" target="_blank" rel="noopener">' + img + '</a>'
              : img;
            return '<div class="partner-logo-item">' + inner + '</div>';
          }).join('');

          container.innerHTML = '<div class="partner-logo-track">' + itemHtml + '</div>';
          anyRendered = true;
        });

        if (anyRendered) { partnerSection.style.display = ''; }
      })
      .catch(function (err) {
        console.warn('[partner] 협력사 로고를 불러오지 못했습니다(숨김 상태 유지):', err);
      });
  })();

  /* ---------- Footer: 공유하기 버튼 (Web Share API, 미지원 시 URL 복사) ---------- */
  document.querySelectorAll('.footer-share-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var shareData = {
        title: document.title,
        text: '우동키노야 · 木ノ屋',
        url: window.location.href
      };
      if (navigator.share) {
        navigator.share(shareData).catch(function () {});
      } else if (window.KUI) {
        window.KUI.copy(window.location.href, document.documentElement.lang === 'ko' ? '페이지 주소를 복사했습니다.' : '');
      } else {
        window.prompt('', window.location.href);
      }
    });
  });

  /* ---------- Floating mobile CTA ---------- */
  var floatingCta = document.querySelector('.floating-cta');
  var heroEl = document.querySelector('.hero, .page-header');
  if (floatingCta) {
    var showFloating = function () {
      var triggerY = heroEl ? heroEl.offsetHeight * 0.6 : 300;
      floatingCta.classList.toggle('is-visible', window.scrollY > triggerY);
    };
    window.addEventListener('scroll', showFloating, { passive: true });
    showFloating();
  }

  /* ---------- Consultation & Contact Unified Form submit (Table API + FormSubmit email relay) ---------- */
  var DEFAULT_CONSULT_EMAIL = 'delhi1984@naver.com';
  var consultNotifyEmail = DEFAULT_CONSULT_EMAIL;
  var consultSubmitting = false;
  var pendingConsult = null;
  var pendingConsultKey = '';

  // 상담 페이지는 한국어·영어·일본어가 같은 코드를 쓴다
  var CONSULT_TEXT = {
    ko: { sending: '보내는 중…', fail: '전송하지 못했습니다. 잠시 뒤 다시 시도하시거나 대표번호로 전화해 주세요.', call: '전화 걸기' },
    en: { sending: 'Sending…', fail: 'We could not send your request. Please try again shortly or call 1551-8748.', call: 'Call' },
    ja: { sending: '送信中…', fail: '送信できませんでした。しばらくしてからもう一度お試しいただくか、1551-8748までお電話ください。', call: '電話する' }
  }[document.documentElement.lang.slice(0, 2)] || null;

  function bindConsultForm() {
    var consultForm = document.getElementById('consult-form');
    if (!consultForm || consultForm.dataset.bound === 'true') return;
    consultForm.dataset.bound = 'true';
    consultForm.inert = false;
    var readySubmit = consultForm.querySelector('.form-submit');
    if (readySubmit) readySubmit.disabled = false;

    var explicitEmailAttr = (consultForm.getAttribute('data-notify-email') || '').trim();
    if (explicitEmailAttr && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(explicitEmailAttr)) {
      consultNotifyEmail = explicitEmailAttr;
    }

    var notifyEmailReady = fetch('tables/site_content?search=contact.notify.email&limit=100')
      .then(function (r) { return r && r.ok ? r.json() : null; })
      .then(function (j) {
        if (!j || !Array.isArray(j.data)) return;
        var row = j.data.find(function (item) { return item && item.key === 'contact.notify.email' && !item.deleted; });
        var configured = row && typeof row.value === 'string' ? row.value.trim() : '';
        if (configured && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(configured)) {
          consultNotifyEmail = configured;
        }
      })
      .catch(function () {});

    function sendConsultEmailNotification(payload, targetEmail) {
      var email = (targetEmail || DEFAULT_CONSULT_EMAIL).trim();
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return Promise.resolve(false);
      var endpoint = 'https://formsubmit.co/ajax/' + encodeURIComponent(email);
      var submittedAt = new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' });
      var emailBody = {
        _subject: '[우동키노야 상담·문의] ' + payload.name + '님 (' + payload.startup_type + ' / ' + payload.region + ')',
        _template: 'table',
        _captcha: 'false',
        '신청자 성함': payload.name,
        '연락처': payload.phone,
        '희망지역': payload.region,
        '문의·상담 구분': payload.startup_type || '미정',
        '문의 내용': payload.message || '(없음)',
        '접수 페이지': payload.source_page || window.location.pathname,
        '접수 일시(KST)': submittedAt
      };
      return window.fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(emailBody)
      })
        .then(function (res) { return Boolean(res && res.ok); })
        .catch(function () { return false; });
    }

    consultForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (consultSubmitting) return;
      var submitBtn = consultForm.querySelector('.form-submit');
      var origBtnText = submitBtn ? submitBtn.textContent : '상담 · 문의 신청하기';
      var name = consultForm.querySelector('[name="name"]').value.trim();
      var phone = consultForm.querySelector('[name="phone"]').value.trim();
      var rawRegion = consultForm.querySelector('[name="region"]') ? consultForm.querySelector('[name="region"]').value.trim() : '';
      var consent = consultForm.querySelector('[name="consent"]').checked;
      var startupTypeEl = consultForm.querySelector('[name="startup_type"]:checked');
      var startupType = startupTypeEl ? startupTypeEl.value : '미정';
      var region = rawRegion || ('[' + startupType + ']');
      var budget = consultForm.querySelector('[name="budget"]') ? consultForm.querySelector('[name="budget"]').value : '';

      if (window.KUI) { if (!window.KUI.check(consultForm)) return; }
      else if (!name || !phone || !consent) { consultForm.reportValidity(); return; }

      // 2026-12-01: Firestore 규칙은 정해진 10개 항목만 받는다(그 밖의 항목이 섞이면 저장 거부).
      // 유입 경로는 별도 항목 대신 '문의 내용' 끝에 붙이고, 볼륨 저장(/api/consult)에는 따로도 보낸다.
      var leadSourceText = (window.KinoyaLeadSource && window.KinoyaLeadSource.text()) || '';
      var userMessage = consultForm.querySelector('[name="message"]') ? consultForm.querySelector('[name="message"]').value.trim() : '';
      var payload = {
        name: name,
        phone: phone,
        region: region,
        startup_type: startupType,
        message: [userMessage, budget ? '예상 예산: ' + budget : '', leadSourceText ? '[유입] ' + leadSourceText : ''].filter(Boolean).join('\n\n').slice(0, 9000),
        consent: consent,
        source_page: window.location.pathname,
        status: 'new'
      };
      var payloadKey = JSON.stringify(payload);
      if (pendingConsultKey !== payloadKey) {
        pendingConsultKey = payloadKey;
        pendingConsult = Object.assign({ id: crypto.randomUUID(), created_at: Date.now() }, payload);
      }
      payload = pendingConsult;

      consultSubmitting = true; var oldFail = consultForm.querySelector('.lk-fail'); if (oldFail) oldFail.remove();
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = (CONSULT_TEXT || {}).sending || '보내는 중…'; }

      // 운영 서버(/api/consult)에 저장하고, 안 될 때만 예전 길(/tables/consultations)로 한 번 더 보낸다(2026-12-28: 함께 보내면 유입 칸이 없는 쪽이 먼저 저장되기도 했다)
      function post(url, body) {
        return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), keepalive: true })
          .then(function (res) { if (!res.ok) throw new Error('submit failed'); });
      }
      (window.KINOYA_PREVIEW ? Promise.reject(new Error('preview')) : post('/api/consult', Object.assign({ form_name: 'consultation', lead_source: leadSourceText, budget: budget }, payload)))
        .catch(function (err) { if (window.KINOYA_PREVIEW) throw err; return post('/tables/consultations', payload); })
        .then(function () {
          consultForm.style.display = 'none';
          var success = document.getElementById('consult-success');
          if (success) {
            var L = { en: ['Name', 'Contact', 'Desired Area'], ja: ['お名前', 'ご連絡先', '希望地域'] }[document.documentElement.lang.slice(0, 2)] || ['성함', '연락처', '희망 지역'], got = document.createElement('dl');
            got.className = 'lk-got'; // 적은 연락처를 그대로 보여 준다(잘못 적었는지 바로 확인)
            [name, phone, rawRegion].forEach(function (v, i) { if (!v) return; var row = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = L[i]; dd.textContent = v; row.appendChild(dt); row.appendChild(dd); got.appendChild(row); });
            var link = success.querySelector('a'); success.insertBefore(got, link && link.parentNode === success ? link : null);
            success.classList.add('is-visible');
          }
          try { if (typeof window.gtag === 'function') window.gtag('event', 'generate_lead', { form_name: 'consultation', startup_type: payload.startup_type, budget: budget }); } catch (e) {}
          return notifyEmailReady.then(function () {
            return sendConsultEmailNotification(payload, consultNotifyEmail);
          }).then(function (emailSent) {
            if (window.dataLayer) {
              window.dataLayer.push({
                event: 'form_submit',
                form_name: 'consultation',
                startup_type: payload.startup_type,
                notify_email: consultNotifyEmail,
                email_dispatched: emailSent
              });
            }
          });
        })
        .catch(function () {
          var say = CONSULT_TEXT || {}, failMsg = say.fail || '전송하지 못했습니다. 잠시 뒤 다시 시도하시거나 대표번호로 전화해 주세요.';
          var act = consultForm.querySelector('.ct-act'); if (act) { // 버튼 바로 위에 글로 남긴다
            var p = document.createElement('p'); p.className = 'k-err lk-fail'; p.setAttribute('role', 'alert'); act.parentNode.insertBefore(p, act); var a = document.createElement('a'), cut = failMsg.split('1551-8748'); a.href = 'tel:1551-8748'; a.className = 'nb'; a.textContent = '1551-8748'; p.append(cut.length > 1 ? cut[0] : failMsg + ' ', a, cut.length > 1 ? cut.slice(1).join('') : ''); /* 글에 번호가 있으면 그 자리를 누르게 */
          } else if (window.KUI) window.KUI.toast(failMsg, { tone: 'warn', ms: 8000, action: { label: say.call || '전화 걸기', run: function () { location.href = 'tel:1551-8748'; } } }); else alert(failMsg);
        })
        .finally(function () {
          consultSubmitting = false;
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = origBtnText; }
        });
    });
  }
  bindConsultForm();
  if (window.homeContentReady) {
    Promise.resolve(window.homeContentReady).then(bindConsultForm).catch(bindConsultForm);
  }

  /* ---------- Analytics event hooks (no-op if no analytics loaded) ---------- */
  // 2026-12-02: 이름을 trackEvent 로 — 같은 함수 안의 var track(매장 슬라이더 요소)이 덮어써 [data-event] 클릭마다 TypeError 가 났다
  function trackEvent(eventName, params) {
    if (window.gtag) { window.gtag('event', eventName, params || {}); }
    if (window.dataLayer) { window.dataLayer.push(Object.assign({ event: eventName }, params || {})); }
    logVisitorEvent('click', eventName, (params && params.label) || '');
  }
  document.querySelectorAll('[data-event]').forEach(function (el) {
    el.addEventListener('click', function () {
      trackEvent(el.getAttribute('data-event'), { label: el.getAttribute('data-label') || '' });
    });
  });

  /* ---------- 방문자 통계 로깅 (자체 수집, visitor_logs 테이블) ----------
     관리자 페이지(/admin)의 "방문자 통계 리포트"에서 확인할 수 있도록, 페이지뷰(1회/페이지 로드)와
     [data-event] 클릭을 visitor_logs 테이블에 기록합니다. 세션ID는 로그인 없이 sessionStorage에
     저장해 "같은 방문(탭이 열려있는 동안)"을 구분하는 용도로만 사용하며, 개인을 식별하지 않습니다. */
  var VISITOR_SESSION_KEY = 'kinoya_visitor_session_id';
  function getVisitorSessionId() {
    try {
      var sid = sessionStorage.getItem(VISITOR_SESSION_KEY);
      if (!sid) {
        sid = 'v_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
        sessionStorage.setItem(VISITOR_SESSION_KEY, sid);
      }
      return sid;
    } catch (e) {
      return 'v_nosession';
    }
  }
  function logVisitorEvent(eventType, labelOrEventName, extraLabel) {
    // 2026-12-01: Firestore 규칙상 방문 기록은 관리자만 쓸 수 있어 일반 방문자는 매번 403 이었다.
    // 방문 집계는 운영 서버(/api/t, js/lead-kit.js)가 맡으므로 일반 방문에서는 보내지 않는다.
    if (document.documentElement.dataset.kinoyaAdmin !== 'authorized') return;
    try {
      var payload = {
        session_id: getVisitorSessionId(),
        event_type: eventType,
        page_path: window.location.pathname,
        label: eventType === 'click' ? (labelOrEventName + (extraLabel ? (':' + extraLabel) : '')) : '',
        referrer: eventType === 'pageview' ? (document.referrer || '') : '',
        device_type: /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? 'mobile' : 'desktop'
      };
      fetch('/tables/visitor_logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).catch(function () {}); // 통계 수집 실패는 화면에 영향을 주지 않도록 무시합니다.
    } catch (e) { /* 통계 수집 오류가 사이트 동작에 영향을 주지 않도록 무시합니다. */ }
  }
  logVisitorEvent('pageview');

  /* 유튜브 쇼츠·영상 줄은 홈 화면에만 있다(js/ui-home.js). */

    /* Admin navigation only. Authentication is enforced by platform route rules. */
    var footerLogo = document.querySelector('.footer-brand .footer-logo-img');
    if (footerLogo) {
      footerLogo.setAttribute('role','link');footerLogo.setAttribute('tabindex','0');footerLogo.setAttribute('aria-label',{en:'Open the admin page',ja:'管理者ページへ'}[document.documentElement.lang]||'관리자 페이지로 이동');
      var openAdmin=function(){window.KinoyaRuntimeReady.then(function(R){window.location.href=new URL('admin/',R.root).href;}).catch(function(){alert('관리자 링크를 불러오지 못했습니다.');});};
      footerLogo.addEventListener('click',openAdmin);
      footerLogo.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();openAdmin();}});
    }
  }

  function readyKinoyaPage(){ initKinoyaFirst(); Promise.resolve(window.homeContentReady).then(initKinoyaPage); }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',readyKinoyaPage,{once:true});
  else readyKinoyaPage();

// The managed brochure also powers the franchise download buttons.
(function(){
  var brochure;
  function applyBrochure(){
    if(!brochure)return;
    document.querySelectorAll('[data-cms-href="franchise.start7000.url"], a.company-download').forEach(function(a){
      if(brochure.is_published===false){a.hidden=true;return;}
      try{a.href=window.KinoyaRuntime.safeURL(brochure.file_url);a.download=brochure.file_name||'kinoya_company.pdf';}catch(e){}
    });
    if(window.__kinoyaHydrateFiles)window.__kinoyaHydrateFiles();
  }
  ['kinoya:cms-ready','home-cms-loaded'].forEach(function(name){document.addEventListener(name,applyBrochure);});
  Promise.all([window.KinoyaRuntimeReady,Promise.resolve(window.homeContentReady)]).then(function(values){return values[0].all('resources');}).then(function(rows){brochure=rows.find(function(row){return row.id==='kinoya-company-brochure-pdf';});applyBrochure();}).catch(function(){});
})();
