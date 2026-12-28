/* Progressive navigation; never moves or rewrites CMS-bound content. */
(function () {
  'use strict';
  function enhance() {
    if (document.querySelector('.atelier-tools') || !document.querySelector('main')) return;
    const sections = [...document.querySelectorAll('main > section[id]')].filter(el => el.getClientRects().length && getComputedStyle(el).display !== 'none');
    // 맨 위로 단추는 화면 오른쪽 아래에, 목차 단추는 쪽 안 바로가기 줄 끝에 둔다(바로가기가 넘치거나 줄에 없는 구역이 더 있을 때만). 창·글래스는 js/ui-kit.js 것을 쓴다
    const K = window.KUI, calmNow = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tools = document.createElement('div'); tools.className = 'atelier-tools';
    const top = document.createElement('button'); top.type = 'button'; top.className = 'k-top k-glass'; top.setAttribute('aria-label', { en: 'Back to top', ja: 'ページの先頭へ' }[document.documentElement.lang] || '맨 위로 이동');
    if (K) top.innerHTML = K.icon('up'); else top.textContent = '↑';
    top.onclick = () => window.scrollTo({ top: 0, behavior: calmNow() ? 'instant' : 'smooth' });
    const bar = document.querySelector('main > .section-jump .section-jump-links'), row = bar && (bar.querySelector('.k-scroller') || bar);
    if (K && bar && sections.length > 3 && (row.scrollWidth > row.clientWidth + 4 || sections.length >= row.querySelectorAll('a').length + 2)) {
      const names = {'top':'첫 화면','social':'영상','numbers':'숫자로 보는 숙성면','brand-story':'브랜드 이야기','noodle':'48시간 숙성면','people':'우동키노야 사람들','proof':'구리본점 매출 사례','model':'창업 모델','franchise-guide':'창업 방식과 비용','stores':'매장 안내','menu-preview':'메뉴','faq-preview':'창업 FAQ','news-full':'뉴스','resources-full':'자료실','final':'창업 상담','roles':'맡은 일','quick-consult':'상담 신청서'};
      const text = el => { const c = el.cloneNode(true); c.querySelectorAll('.en-deco,[hidden]').forEach(x => x.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); };
      const label = s => { const h = s.querySelector('h2,h3'); return s.dataset.toc || (h && text(h)) || names[s.id] || ''; };
      const trigger = document.createElement('button'); trigger.type = 'button'; trigger.className = 'k-toc-b k-glass k-glass--light'; trigger.setAttribute('aria-haspopup', 'dialog'); trigger.setAttribute('aria-label', '페이지 목차'); trigger.title = '페이지 목차';
      trigger.innerHTML = K.icon('list');
      trigger.onclick = () => {
        const line = innerHeight * .4, seen = sections.filter(s => s.getClientRects().length && label(s));
        const now = seen.filter(s => s.getBoundingClientRect().top <= line).pop() || seen[0];
        const nav = document.createElement('nav'); nav.className = 'k-toc'; nav.setAttribute('aria-label', '페이지 목차');
        seen.forEach(s => {
          const a = document.createElement('a'); a.href = '#' + s.id; a.textContent = label(s); if (s === now) a.setAttribute('aria-current', 'true');
          a.onclick = e => { e.preventDefault(); d.close(() => { history.replaceState(history.state, '', location.pathname + location.search + '#' + s.id); s.scrollIntoView({ behavior: calmNow() ? 'instant' : 'smooth', block: 'start' }); const h = s.querySelector('h1,h2,h3') || s; if (!h.hasAttribute('tabindex')) h.tabIndex = -1; h.focus({ preventScroll: true }); }); };
          nav.append(a);
        });
        const d = K.dialog({ kind: 'drawer', title: '페이지 목차', body: nav }).open();
      };
      bar.after(trigger);
    }
    tools.append(top); document.body.append(tools); window.HomeCopy?.refresh();
    document.querySelectorAll('table').forEach(table=>{if(!table.getAttribute('aria-label')){const heading=table.closest('section,article,.cost-concept-block')?.querySelector('h2,h3,h4');if(heading)table.setAttribute('aria-label',heading.textContent.trim());}});
    // The former decorative social tabs now move to real destinations.
    const tabs=document.querySelectorAll('#social-channel-tabs button');
    tabs.forEach((button,i)=>{button.type='button';button.addEventListener('click',()=>{
      const destination=i===0?document.getElementById('shorts-section'):i===1?document.getElementById('videos-section'):null;
      if(destination?.getClientRects().length){destination.scrollIntoView({behavior:'smooth',block:'start'});}
      else {const link=document.querySelector(i===2?'.footer-sns-item[data-label="instagram"]':i===3?'.footer-sns-item[data-label="tiktok"]':'.btn-youtube');if(link?.href&&link.getAttribute('href')!=='#'){window.open(link.href,'_blank','noopener,noreferrer');}else{let status=document.getElementById('atelier-social-status');if(!status){status=document.createElement('p');status.id='atelier-social-status';status.setAttribute('role','status');button.closest('.social-tabs').after(status);}status.textContent='이 채널은 아직 등록되지 않았습니다.';}}
      tabs.forEach(t=>t.classList.toggle('active',t===button));
    });});

    // 첫 화면 숫자만 한 번 센다(그 밖의 숫자는 세지 않고 그대로 보인다)
    const countElement = el => {
      const targetText = (el.dataset.countTarget || el.textContent || '').trim();
      if (!targetText) return;
      el.dataset.countTarget = targetText;
      const m = targetText.match(/^([^0-9]*)([0-9][0-9,]*(?:\.[0-9]+)?)(.*)$/);
      if (!m) return;
      const prefix = m[1] || '', numStr = m[2], suffix = m[3] || '';
      const hasComma = numStr.includes(','), dotIdx = numStr.indexOf('.');
      const decimals = dotIdx !== -1 ? (numStr.length - dotIdx - 1) : 0;
      const target = parseFloat(numStr.replace(/,/g, ''));
      if (!Number.isFinite(target) || target <= 0) return;
      if (el._atelierCountRaf) cancelAnimationFrame(el._atelierCountRaf);
      const start = performance.now(), dur = 1600;
      const fmt = v => {
        let fixed = decimals > 0 ? v.toFixed(decimals) : String(Math.round(v));
        if (hasComma) { const p = fixed.split('.'); p[0] = Number(p[0]).toLocaleString('ko-KR'); fixed = p.join('.'); }
        return prefix + fixed + suffix;
      };
      el.textContent = fmt(0);
      const tick = now => {
        const t = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - t, 4);
        if (t < 1) { el.textContent = fmt(target * eased); el._atelierCountRaf = requestAnimationFrame(tick); }
        else { el.textContent = targetText; el._atelierCountRaf = null; }
      };
      el._atelierCountRaf = requestAnimationFrame(tick);
    };
    const countTargets = document.querySelectorAll('.hero-facts strong');
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches; // 움직임 줄이기를 켠 사람에게는 숫자를 세지 않고 바로 보인다
    if (!calm && 'IntersectionObserver' in window && countTargets.length) {
      const io = new IntersectionObserver(entries => {
        entries.forEach(entry => { if (entry.isIntersecting) { io.unobserve(entry.target); countElement(entry.target); } });
      }, { threshold: 0.3 });
      countTargets.forEach(el => io.observe(el));
    }
  }
  const ready=()=>Promise.resolve(window.homeContentReady).then(enhance);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
})();
