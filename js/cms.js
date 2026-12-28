/*
 * KINOYA CMS Loader (공개 페이지용)
 * ------------------------------------------------------------
 * data-cms="키" 속성이 붙은 요소를 찾아, site_content 테이블에
 * 저장된 값이 있으면 그 값으로 텍스트/이미지를 덮어씁니다.
 * 저장된 값이 없으면 원래 페이지에 적힌 기본 텍스트/이미지를 그대로 둡니다.
 *
 * data-cms-type:
 *   (없음)    : innerHTML 텍스트 교체 (기본값)
 *   "img"     : <img> 태그의 src 교체
 *   "bg"      : style.backgroundImage 교체. data-cms-bg-template 안의
 *               '__IMG__' 자리를 실제 이미지 URL로 치환해서 사용
 *   "meta"    : <meta> 태그의 content 속성 교체 (카카오톡/SNS 공유 썸네일 제목·설명 등)
 *   "favicon" : <link rel="icon"> 태그의 href 속성 교체 (브라우저 탭/즐겨찾기 아이콘)
 */
(function () {
  const runtimeReady=window.KinoyaRuntimeReady || (window.KinoyaRuntime ? Promise.resolve(window.KinoyaRuntime) : new Promise(function(resolve,reject){
    const script=document.createElement('script');script.src=new URL('site-runtime.js?v=f13524c7',document.currentScript.src).href;
    script.onload=()=>resolve(window.KinoyaRuntime);script.onerror=()=>reject(new Error('CMS 공통 API 로드 실패'));document.head.append(script);
  }));
  function applyValue(el, row) {
    var type = el.getAttribute('data-cms-type') || 'text';
    if (!row || row.value === undefined || row.value === null) return;
    if (row.value === '' && type === 'bg' && /^menu\.(?:item\d+|catalog\.[a-z0-9_-]+\.[a-z0-9_-]+|food\.\d+)\.bg$/i.test(el.getAttribute('data-cms') || '')) {
      el.style.backgroundImage = 'none';
      el.classList.remove('has-menu-photo');
      return;
    }
    if (row.value === '' && /^menu\.item\d+\.title$/.test(el.getAttribute('data-cms') || '')) {
      el.innerHTML = '';
      return;
    }
    if (row.value === '' && /^(people\.|store\.(?:\d+|gallery\.\d+)\.photo$)/.test(el.getAttribute('data-cms') || '')) {
      if (type === 'img') { el.removeAttribute('src'); el.hidden = true; }
      else el.innerHTML = '';
      return;
    }
    if (row.value === '') {
      if(type==='img'){el.removeAttribute('src');el.hidden=true;}
      else if(type==='video'){var s0=el.querySelector('source');if(s0)s0.removeAttribute('src');el.removeAttribute('src');el.hidden=true;if(el.load)el.load();}
      else if(type==='bg')el.style.backgroundImage='none';
      else if(type==='meta')el.setAttribute('content','');
      else if(type==='favicon')el.removeAttribute('href');
      else el.innerHTML='';
      return;
    }
    if (type === 'img' && /^(people\.|store\.(?:\d+|gallery\.\d+)\.photo$)/.test(el.getAttribute('data-cms') || '')) el.hidden = false;

    if (type === 'img') {
      if (window.KinoyaLogo && /^global\.logo\.(header|footer)$/.test(el.getAttribute('data-cms'))) return;
      try{
        var cachedImg = window.__kinoyaGetCachedFileDataUrl ? window.__kinoyaGetCachedFileDataUrl(row.value) : '';
        el.setAttribute('src', cachedImg || KinoyaRuntime.safeURL(row.value,true,true));
        el.removeAttribute('srcset'); // 목록 줄의 작은 사진(원래 사진에서 만든 것)
        var big = el.closest('[data-full]'); if (big) big.removeAttribute('data-full'); // 크게 보기도 바꾼 사진으로
        el.hidden=false;
      }catch(e){el.removeAttribute('src');el.hidden=true;}
    } else if (type === 'video') {
      try{
        var vUrl=KinoyaRuntime.safeURL(row.value,true,true);
        var srcEl=el.querySelector('source');
        if(srcEl)srcEl.setAttribute('src',vUrl);else el.setAttribute('src',vUrl);
        el.hidden=false;
        if(typeof el.load==='function'){
          el.load();
          if(el.hasAttribute('autoplay')){el.muted=true;el.loop=true;var p=el.play();if(p&&p.catch)p.catch(function(){});}
        }
      }catch(e){el.removeAttribute('src');el.hidden=true;}
    } else if (type === 'bg') {
      var tpl = el.getAttribute('data-cms-bg-template');
      var cachedBg = window.__kinoyaGetCachedFileDataUrl ? window.__kinoyaGetCachedFileDataUrl(row.value) : '';
      var safe;try{safe=(cachedBg || KinoyaRuntime.safeURL(row.value,true,true)).replace(/["'\\\n\r]/g,encodeURIComponent);}catch(e){el.style.backgroundImage='none';return;}
      var css = tpl ? tpl.replace('__IMG__', safe) : ("url('" + safe + "')");
      el.style.backgroundImage = css;
      if (/^menu\.(?:item\d+|catalog\.[a-z0-9_-]+\.[a-z0-9_-]+|food\.\d+)\.bg$/i.test(el.getAttribute('data-cms') || '')) el.classList.add('has-menu-photo');
    } else if (type === 'meta') {
      var metaKey = el.getAttribute('data-cms') || '';
      if (/\.image$/.test(metaKey)) {
        try { el.setAttribute('content', KinoyaRuntime.safeURL(row.value, true, true)); } catch (e) {}
      } else {
        el.setAttribute('content', row.value);
      }
    } else if (type === 'favicon') {
      try{el.setAttribute('href',KinoyaRuntime.safeURL(row.value,true,true));}catch(e){el.removeAttribute('href');}
    } else {
      var textVal = row.value || '';
      if (el.getAttribute('data-cms') === 'noodle.techcard.1' && /키노야\s*자체\s*제면공장/.test(textVal)) {
        textVal = '자가제면 방식 그대로,<br>매일 반죽부터 숙성까지.';
      }
      // 예전에 저장한 영업시간·한 줄 설명 앞에는 그림 글자가 붙어 있다
      if (/^store\.\d+\.(?:hours|meta)$/.test(el.getAttribute('data-cms'))) textVal = textVal.replace(/^\s*(?:[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]\uFE0F?\s*)+/u, '');
      // 관리자 칸에는 글자만 있다. 뜻풀이 낱말(.k-term)과 여러 페이지가 함께 쓰는 금액(cost.amount.*)은 고친 글에 같은 말이 있으면 그 자리에 다시 넣는다
      var parts = Array.from(el.querySelectorAll('.k-term,[data-cms^="cost.amount."]'));
      parts.forEach(function (b) { b.kinoyaWord = b.kinoyaWord || b.textContent; });
      el.innerHTML = KinoyaRuntime.cleanHTML(textVal.replace(/(\S)(<br\s*\/?>)/gi, '$1 $2')); // 줄바꿈을 끄는 화면 폭에서 앞뒤 낱말이 붙지 않게
      parts.forEach(function (b) {
        var walk = document.createTreeWalker(el, 4), word = b.kinoyaWord, n, i;
        while ((n = walk.nextNode())) {
          if ((i = n.data.indexOf(word)) < 0 || n.parentElement.closest('a,button,[data-cms^="cost.amount."]')) continue;
          var rest = n.splitText(i); rest.data = rest.data.slice(word.length); rest.parentNode.insertBefore(b, rest);
          return;
        }
      });
    }
  }

  // 사진류(img/bg) 요소는 kinoya.css가 기본적으로 visibility:hidden 처리해둡니다.
  // 최종적으로 보여줄 사진이 정해진 "직후" 이 클래스를 붙여서 한 번에 공개합니다.
  // (기본 사진이 잠깐 보였다가 바뀐 사진으로 전환되는 깜빡임을 원천적으로 제거)
  function revealPhotos(scopeNodes) {
    (scopeNodes || document.querySelectorAll('[data-cms-type="img"],[data-cms-type="bg"]'))
      .forEach(function (el) { el.classList.add('cms-revealed'); });
  }

  async function loadCms() {
    try{await runtimeReady;}catch(e){revealPhotos();console.warn('[cms]',e.message);return;}
    if (window.homeCmsManaged) return; // 메인은 전용 모델이 기존/확장 필드를 함께 적용
    // 매장 카드의 사진·전화·지도 링크를 관리자 값과 잇는다. 버튼과 글은 HTML 에 있다.
    var MAPS = [
      ['naver', /naver\.(?:com|me)/i, '네이버 지도', 'https://map.naver.com/p/search/', 'naver_map_url'],
      ['kakao', /kakao\.com/i, '카카오맵', 'https://map.kakao.com/link/search/', 'kakao_map_url'],
      ['google', /google\.com\/maps/i, '구글 지도', 'https://www.google.com/maps/search/', 'google_map_url'],
      ['tmap', /tmap\.life/i, '티맵', 'https://tmap.life/search?query=', 'tmap_url']
    ];
    function bindStore(card, prefix) {
      var nameEl = card.querySelector('[data-cms$=".name"]') || card.querySelector('h3');
      var labelName = (nameEl ? nameEl.textContent : '매장').replace(/\s*→\s*$/, '').trim();
      var thumb = card.querySelector('.store-thumb');
      if (thumb) {
        var img = thumb.querySelector('img');
        if (!img) {
          img = document.createElement('img');
          img.className = 'store-cms-photo';
          img.alt = labelName + ' 사진';
          img.loading = 'lazy';
          img.hidden = true;
          thumb.prepend(img);
        }
        img.setAttribute('data-cms', prefix + '.photo');
        img.setAttribute('data-cms-type', 'img');
        img.setAttribute('data-cms-label', labelName + ' 매장 사진');
        if (img.getAttribute('src')) img.classList.add('cms-revealed'); // 이미 보이는 사진을 숨겼다 다시 보이지 않게
      }
      card.querySelectorAll('.store-actions a[href], h3 a[href]').forEach(function (a) {
        var h = a.getAttribute('href') || '';
        if (/^tel:/i.test(h)) { a.setAttribute('data-cms-tel', prefix + '.phone'); return; }
        var map = MAPS.find(function (m) { return m[1].test(h); });
        if (map) {
          a.setAttribute('data-map-type', map[0]);
          a.setAttribute('data-cms-href', prefix + '.' + map[4]);
          a.setAttribute('data-cms-label', labelName + ' ' + map[2]);
        } else if (/^store-\d+$/.test(card.id) && document.getElementById('seoul')) { // 매장 찾기 목록에서만
          a.setAttribute('data-cms-href', prefix + '.detail_url');
          a.setAttribute('data-cms-label', labelName + ' 상세페이지');
        }
      });
    }
    var detailStoreMap = { guri: '1', yongsan: '2', magok: '3', songdo: '4', euljiro: '5', hapjeong: '6', hanammisa: '10', guro: '15', seomyeon: '19', yeomchang: '40', gayang: 'gayang' };
    document.querySelectorAll('.store-card[id]').forEach(function (card) {
      var m = card.id.match(/^store-(\d+)$/), num = m ? m[1] : Object.prototype.hasOwnProperty.call(detailStoreMap, card.id) ? detailStoreMap[card.id] : '';
      if (!num) return;
      if (!m) card.classList.add('is-photo-large');
      bindStore(card, num === 'gayang' ? 'storydetail.gayang' : 'store.' + num);
    });
    // 우리동네 키노야 단독 페이지(store/index.html)에서 store_items 테이블의 추가 매장 렌더링
    if (document.getElementById('seoul') && document.querySelector('.store-list')) {
      KinoyaRuntime.all('store_items').then(function (items) {
        items = (items || []).filter(function (r) { return r.is_published !== false; })
          .sort(function (a, b) { return (a.sort_order || 0) - (b.sort_order || 0); });
        if (!items.length) return;
        var regionNames = { seoul: '서울', gyeonggi: '경기', incheon: '인천', chungcheong: '충청', daegu: '대구', busan: '부산', jeju: '제주' };
        items.forEach(function (item) {
          var region = regionNames[item.region] ? item.region : 'seoul';
          var sec = document.getElementById(region);
          var list = sec && sec.querySelector('.store-list');
          if (!list) return;
          var cardId = 'store-custom-' + String(item.id || '').replace(/[^a-zA-Z0-9_-]/g, '');
          if (document.getElementById(cardId)) return;
          var card = document.createElement('article');
          card.className = 'store-card';
          card.id = cardId;
          var thumb = document.createElement('div');
          thumb.className = 'store-thumb';
          if (window.KUI) thumb.appendChild(window.KUI.one(window.KUI.icon('bowl', 'store-icon')));
          if (item.photo) {
            try {
              var photoUrl = KinoyaRuntime.safeURL(item.photo, true, true);
              var img = document.createElement('img');
              img.className = 'store-cms-photo cms-revealed';
              img.src = photoUrl;
              img.alt = (item.name || '매장') + ' 사진';
              img.loading = 'lazy';
              thumb.insertBefore(img, thumb.firstChild);
            } catch (e) {}
          }
          var body = document.createElement('div');
          body.className = 'store-body';
          var h3 = document.createElement('h3');
          var detailUrl = '';
          if (item.detail_url) { try { detailUrl = KinoyaRuntime.safeURL(item.detail_url); } catch (e) {} }
          var a = document.createElement('a');
          a.href = detailUrl || '#' + cardId; // 매장 페이지가 없어도 줄을 누르면 매장 창이 열린다
          a.textContent = item.name || '';
          h3.appendChild(a);
          body.appendChild(h3);
          var addr = document.createElement('address');
          addr.textContent = item.address || '';
          body.appendChild(addr);
          if (item.hours || item.closed_days || item.meta) {
            var meta = document.createElement('div');
            meta.className = 'store-meta';
            if (item.hours || item.closed_days) {
              var hSpan = document.createElement('span');
              hSpan.className = 'is-hours';
              var hText = String(item.hours || '').replace(/^\u{1F552}\s*/u, '').trim();
              var cText = String(item.closed_days || '').trim();
              hSpan.textContent = hText && cText ? (hText + ' · ' + cText) : (hText || cText);
              meta.appendChild(hSpan);
            }
            if (item.meta) {
              var span = document.createElement('span');
              span.className = 'is-note';
              span.textContent = item.meta;
              meta.appendChild(span);
            }
            body.appendChild(meta);
          }
          var actions = document.createElement('div');
          actions.className = 'store-actions';
          if (item.phone) {
            var tel = document.createElement('a');
            tel.className = 'primary';
            tel.href = 'tel:' + String(item.phone).replace(/[^0-9+-]/g, '');
            tel.textContent = '전화하기';
            actions.appendChild(tel);
          }
          if (detailUrl) {
            var det = document.createElement('a');
            det.href = detailUrl;
            det.textContent = '매장 정보 보기';
            actions.appendChild(det);
          }
          var q = encodeURIComponent(item.name || '우동키노야');
          MAPS.forEach(function (m) {
            var link = document.createElement('a'), href = m[3] + q;
            if (item[m[4]]) { try { href = KinoyaRuntime.safeURL(item[m[4]]); } catch (e) {} }
            link.href = href; link.target = '_blank'; link.rel = 'noopener'; link.setAttribute('data-map-type', m[0]); link.textContent = m[2];
            actions.appendChild(link);
          });
          body.appendChild(actions);
          card.appendChild(thumb);
          card.appendChild(body);
          list.appendChild(card);
        });
        Object.keys(regionNames).forEach(function (rKey) {
          var sec = document.getElementById(rKey);
          var list = sec && sec.querySelector('.store-list');
          var heading = sec && sec.querySelector('.store-group-heading');
          if (list && heading) {
            var count = list.querySelectorAll('.store-card').length;
            heading.textContent = regionNames[rKey] + ' ' + count + '개 매장';
            var chip = document.querySelector('.st-chips a[href="#' + rKey + '"] small');
            if (chip) chip.textContent = count;
          }
        });
        document.dispatchEvent(new CustomEvent('kinoya:stores-added')); // js/ui-store.js 가 목록을 다시 읽는다
      }).catch(function () {});
    }
    var nodes = document.querySelectorAll('[data-cms]');
    if (!nodes.length) { revealPhotos(); return; }

    // 깜빡임 방지: 로컬 스토리지에 캐시된 값이 있으면 먼저 즉시 적용 (화면 전환 시 로고 깜빡임 완벽 제거)
    var hadCache = false;
    try {
      ['cms_cache', 'cms_cache_v2'].forEach(function (k) { localStorage.removeItem(k); });
      var cached = localStorage.getItem('cms_cache_v3');
      if (cached) {
        var cachedData = JSON.parse(cached);
        hadCache = true;
        nodes.forEach(function (el) {
          var key = el.getAttribute('data-cms');
          if (key && cachedData[key]) applyValue(el, cachedData[key]);
        });
        document.dispatchEvent(new CustomEvent('kinoya:cms-cached'));
      }
    } catch (e) {}
    if (window.MenuPhotos) MenuPhotos.apply(document);

    // 캐시된 값이 있으면 그 시점에 바로 사진을 공개합니다(= 기본 사진이 화면에
    // 그려지는 순간 자체가 없으므로 깜빡임 없음). 캐시가 없는 최초 방문 시에도
    // 최대 280ms 안에 사진을 즉시 공개해 사진 로딩 지연을 방지합니다.
    if (hadCache) revealPhotos();
    var fastTimer = setTimeout(function () { revealPhotos(); }, 280);

    // 캐시 무효화: 브라우저/CDN이 예전 응답을 재사용해 "저장했는데 반영 안 됨" 문제가
    // 생기지 않도록, 매 요청마다 캐시를 강제로 건너뛰고 새 요청으로 취급시킵니다.
    KinoyaRuntime.all('site_content').then(function(rows){return {data:rows};})
      .then(function (json) {
        var rows = (json && json.data) || [];
        var byKey = {};
        rows.forEach(function (r) { byKey[r.key] = r; });
        if (window.KinoyaLogo) window.KinoyaLogo.accept(byKey);
        else window.__kinoyaLogoRows = byKey;
        
        // 최신 데이터 적용 (상세페이지 전용 사진 storydetail.<slug>.photo 가 있으면 최우선 적용, 없으면 메인 매장 사진 store.<N>.photo 자동 적용)
        nodes.forEach(function (el) {
          var key = el.getAttribute('data-cms');
          if (!key) return;
          var row = byKey[key];
          // A detail-specific edit takes precedence; otherwise use its shared store record.
          if (!row && /^storydetail\.[^.]+\.(name|addr)$/.test(key)) {
            var detailsCard = el.closest('.store-card');
            var sharedHours = detailsCard && detailsCard.querySelector('[data-search-hours][data-cms]');
            var storeNumber = sharedHours && sharedHours.getAttribute('data-cms').match(/^store\.(\d+)\.hours$/);
            if (storeNumber) row = byKey['store.' + storeNumber[1] + '.' + key.split('.').pop()];
          }
          if (/^store\.\d+\.photo$/.test(key)) {
            var cardEl = el.closest('.store-card[id]');
            var detailKey = cardEl && cardEl.id ? ('storydetail.' + cardEl.id + '.photo') : '';
            if (detailKey && byKey[detailKey] && byKey[detailKey].value) {
              row = byKey[detailKey];
            }
          }
          if (row) applyValue(el, row);
        });
        document.querySelectorAll('[data-cms-href]').forEach(function (el) {
          var hrefKey = el.getAttribute('data-cms-href');
          if (hrefKey && byKey[hrefKey] && byKey[hrefKey].value) {
            try { el.setAttribute('href', KinoyaRuntime.safeURL(byKey[hrefKey].value, false, true)); } catch (e) {}
          }
        });
        document.querySelectorAll('[data-cms-tel]').forEach(function (el) {
          var telKey = el.getAttribute('data-cms-tel');
          if (telKey && byKey[telKey] && byKey[telKey].value) {
            var clean = String(byKey[telKey].value).replace(/[^0-9+-]/g, '');
            if (clean) el.setAttribute('href', 'tel:' + clean);
          }
        });

        // 최초 방문(캐시 없음)이었다면 이제서야 최종 사진이 정해졌으므로 공개합니다.
        // 캐시가 있었어도 서버 최신값으로 또 바뀔 가능성이 있으니 다시 한 번 보장합니다.
        clearTimeout(fastTimer);
        revealPhotos();
        
        // 다음 페이지 이동 시 깜빡임이 없도록 캐시 저장
        try { localStorage.setItem('cms_cache_v3', JSON.stringify(byKey)); } catch (e) {}
        if (window.__kinoyaHydrateFiles) window.__kinoyaHydrateFiles();
        document.dispatchEvent(new CustomEvent('kinoya:cms-ready', { detail: { rows: byKey } }));
      })
      .catch(function (err) {
        console.warn('[cms] 콘텐츠를 불러오지 못했습니다(기본값 유지):', err);
        // 서버 요청 실패 시에도 기본 사진을 영구히 숨기지 않도록 공개합니다.
        clearTimeout(fastTimer);
        revealPhotos();
        document.dispatchEvent(new CustomEvent('kinoya:cms-ready', { detail: { rows: {} } }));
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadCms);
  } else {
    loadCms();
  }
})();
