/* 메뉴 · 창업 상담 · 창업 FAQ 화면 (2026-12-28). 창·알림·자리 표시는 js/ui-kit.js 의 KUI 를 쓴다 */
(function () {
  'use strict';
  const K = window.KUI, D = document;
  if (!K) return;
  const OUT = 'cubic-bezier(.22,1,.36,1)';
  const T = {
    ko: { prev: '이전', next: '다음', steps: '신청 단계', num: '번호 복사', numOk: '대표번호를 복사했습니다', area: '희망 지역을 적어 주세요.', link: '이 질문 링크 복사', linkOk: '이 질문의 링크를 복사했습니다',
      count: (q, n) => `‘${q}’ 질문 ${n}개`, no: (q) => `‘${q}’ 질문이 없습니다`, noHere: (q) => `‘${q}’ 질문이 이 분류에는 없습니다`, empty: '이 분류에는 아직 질문이 없습니다', rest: (n) => `다른 분류에 ${n}개 있습니다.`, all: '전체에서 보기',
      again: '다른 말로 찾아 보시거나 대표번호로 물어봐 주세요.', words: ['가맹비', '보증금', '교육'], ask: '상담 신청', memo: '찾던 질문: ' },
    en: { prev: 'Back', next: 'Next', steps: 'Steps', num: 'Copy number', numOk: 'Phone number copied', area: 'Please enter your desired area.', link: 'Copy link', linkOk: 'Link copied',
      count: (q, n) => `${n} question${n > 1 ? 's' : ''} for “${q}”`, no: (q) => `No questions match “${q}”`, noHere: (q) => `Nothing for “${q}” in this category`, empty: 'No questions in this category yet', rest: (n) => `${n} in other categories.`, all: 'Show all',
      again: 'Try another word, or call us.', words: ['deposit', 'support', 'aged'], ask: 'Franchise Inquiry', memo: '' },
    ja: { prev: '戻る', next: '次へ', steps: 'お申し込みの手順', num: '番号をコピー', numOk: '電話番号をコピーしました', area: '希望地域を入力してください。', link: 'リンクをコピー', linkOk: 'リンクをコピーしました',
      count: (q, n) => `「${q}」の質問 ${n}件`, no: (q) => `「${q}」に合う質問がありません`, noHere: (q) => `このカテゴリーに「${q}」の質問はありません`, empty: 'このカテゴリーにはまだ質問がありません', rest: (n) => `ほかのカテゴリーに${n}件あります。`, all: 'すべてを見る',
      again: '別の言葉で探すか、お電話でお問い合わせください。', words: ['保証金', 'サポート', '熟成'], ask: '加盟のお問い合わせ', memo: '' },
  }[K.lang] || {};
  const spot = () => { try { return D.getElementById(decodeURIComponent(location.hash.slice(1))); } catch { return null; } }; // 깨진 주소(#%)로 들어와도 멈추지 않는다
  K.ready(() => {
    const cat = D.querySelector('main .menu-catalog');
    if (cat && D.querySelector('.mn')) menu(cat);
    const form = D.getElementById('consult-form');
    if (form && form.classList.contains('ct-f')) contact(form);
    const list = D.querySelector('.fq .faq-list');
    if (list) faq(list);
    if (form || matchMedia('(max-width:640px)').matches) D.querySelectorAll('.qa-brief .k-acc[open]').forEach((d) => { d.open = false; }); // 휴대폰과 상담 쪽에서는 접어 두고 시작한다
  });

  /* ── 메뉴 창: 사진 있는 메뉴를 누르면 크게. 주소는 #dish-분류-키, 뒤로 가기로 닫힌다 ── */
  function menu(cat) {
    const photo = (c) => c.querySelector('.menu-catalog-photo.has-menu-photo');
    const shown = () => [...cat.querySelectorAll('.menu-catalog-card')].filter((c) => photo(c) && c.offsetParent);
    const byHash = () => { const c = spot(); return c && /^dish-/.test(c.id) && cat.contains(c) ? c : null; };
    const text = (c, sel) => { const e = c.querySelector(sel); return e ? e.textContent.trim() : ''; };
    const lines = (c, sel) => { const e = c.querySelector(sel); return e ? e.innerHTML.split(/<br\s*\/?>|\n/i).map((h) => K.one(`<i>${h}</i>`).textContent.trim()).filter(Boolean) : []; };
    const src = (c) => ((photo(c).style.backgroundImage.match(/url\(["']?(.+?)["']?\)/) || [])[1] || '').replace(/(\/dish\/[\w-]+)-s(?=\.webp)/, '$1');
    let dl = null, now = null, pushed = false, going = 0, want = null;

    // 관리자 사진은 기본 사진(--d)보다 늦게 온다. 다 받은 뒤에 기본 사진을 걷어 사진이 사라졌다 나타나지 않게 한다
    const raw = (p) => (p.style.backgroundImage.match(/url\(["']?(.+?)["']?\)/) || [])[1] || '';
    new MutationObserver((ms) => ms.forEach(({ target: p }) => {
      if (!p.matches('.menu-catalog-photo')) return; const u = raw(p), box = p.parentElement, off = () => box.style.removeProperty('--d'); p.dataset.kBg = u;
      if (!box.style.getPropertyValue('--d') || /\/images\/dish\//.test(u)) return;
      if (!u || box.getBoundingClientRect().top > innerHeight * 2.5) off(); else { const im = new Image(); im.onload = off; im.src = u; }
    })).observe(cat, { subtree: true, attributes: true, attributeFilter: ['style'] });
    // 아래쪽 사진은 화면에 가까워졌을 때 받는다(css/ui-menu.css 의 content-visibility). 오는 동안 자리 표시를 둔다
    cat.addEventListener('contentvisibilityautostatechange', (e) => {
      const p = !e.skipped && e.target.querySelector(':scope > .menu-catalog-photo'); if (!p || p.dataset.near || !raw(p)) return;
      p.dataset.near = '1'; const im = new Image(); im.src = raw(p); K.skel(p, im);
    }, true);
    // 첫 화면을 다 받고 나면 남은 사진도 미리 받아 둔다. 데이터 절약 설정이거나 통신이 느리면 가까이 갔을 때만 받는다
    const warm = () => { const n = navigator.connection; if (n && (n.saveData || /[23]g/.test(n.effectiveType || ''))) return; cat.querySelectorAll('.mn-grid .menu-catalog-photo').forEach((p) => { if (!p.dataset.near && raw(p)) new Image().src = raw(p); }); };
    const late = () => Promise.resolve(window.MenuPhotos && window.MenuPhotos.ready).then(() => setTimeout(warm, 100));
    if (D.readyState === 'complete') late(); else addEventListener('load', late, { once: true });

    // 사진이 있는 칸만 버튼이 된다. 관리자 값이 늦게 와서 사진이 바뀌어도 다시 맞춘다
    function dress() {
      cat.querySelectorAll('.menu-catalog-card').forEach((c) => {
        const b = c.querySelector('.mn-open'), p = photo(c);
        if (p && !b) {
          c.append(K.one(`<button type="button" class="mn-open" aria-haspopup="dialog" aria-labelledby="${c.querySelector('h4').id}"></button>`));
          c.querySelector('.mn-ph').append(K.one(`<span class="mn-zoom k-glass k-glass--light" aria-hidden="true">${K.icon('zoom')}</span>`));
        } else if (!p && b) { b.remove(); const z = c.querySelector('.mn-zoom'); if (z) z.remove(); }
      });
      if (dl && now && photo(now)) draw(now, 0);
    }

    function draw(c, dir) {
      const all = shown(), i = all.indexOf(c), first = !now, name = text(c, 'h4'), temp = text(c, '.mn-temp'), price = lines(c, '.menu-catalog-price');
      now = c;
      const box = dl.body.querySelector('.mn-d-p'), img = Object.assign(new Image(), { alt: name, decoding: 'async', src: src(c) });
      img.className = 'mn-d-i'; const old = box.querySelector('.mn-d-i'); if (old && old.getAttribute('src') === img.getAttribute('src')) old.alt = name;
      else { if (old) old.replaceWith(img); else box.prepend(img); K.skel(box, img); if (dir && !K.calm.matches) img.animate([{ opacity: 0, transform: `translateX(${dir * 32}px)` }, { opacity: 1, transform: 'none' }], { duration: 260, easing: OUT }); }
      const rows = price.map((l) => { const m = l.match(/^(.*?)\s*([\d,]+\s*원)$/); return [m ? m[1] : '', m ? m[2] : l]; }), solo = rows.length === 1 && !rows[0][0];
      dl.set('.mn-d-t', `<p class="mn-d-c">${K.esc(text(c.closest('.menu-category'), 'h3'))}</p><h2>${K.esc(name)}</h2>
        ${lines(c, '.menu-catalog-description').map((l) => `<p class="mn-d-d">${K.esc(l)}</p>`).join('')}${temp && !solo ? `<p class="mn-d-m">${K.esc(temp)}</p>` : ''}
        <dl class="mn-d-w">${rows.map(([n, v]) => `<div><dt>${K.esc(n || temp || '가격')}</dt><dd>${K.esc(v)}</dd></div>`).join('')}</dl>
        <p class="mn-d-k">판매 여부와 가격은 매장에 따라 다를 수 있습니다.</p>
        <a class="k-btn" href="${K.base}store/">${K.icon('pin')}가까운 매장 찾기</a>`);
      dl.body.querySelector('.mn-d-no').textContent = `${i + 1} / ${all.length}`;
      dl.el.setAttribute('aria-label', name);
      if (!first) dl.body.querySelector('[role="status"]').textContent = `${all.length}가지 중 ${i + 1}번째, ${name}`;
      [1, -1].forEach((n) => { const x = all[(i + n + all.length) % all.length]; if (x) new Image().src = src(x); }); // 앞뒤 사진은 미리 받아 둔다
    }
    function go(n) {
      const all = shown(), c = all[(all.indexOf(now) + n + all.length) % all.length]; if (!c || c === now) return;
      history.replaceState(history.state, '', '#' + c.id); draw(c, n);
    }

    function open(c, click) {
      if (dl) return;
      if (going && performance.now() - going < 1000) { if (click) want = c; return; } // 창을 닫으며 되돌린 주소가 자리를 잡은 뒤에 연다
      if (click) { history.pushState({ dish: 1 }, '', '#' + c.id); pushed = true; } else pushed = !!(history.state && history.state.dish);
      dl = K.dialog({
        url: true, cls: 'mn-dlg', label: text(c, 'h4'),
        body: `<div class="mn-d"><div class="mn-d-p"><button type="button" class="mn-d-n is-prev k-glass" aria-label="이전 메뉴">${K.icon('left')}</button><button type="button" class="mn-d-n is-next k-glass" aria-label="다음 메뉴">${K.icon('right')}</button><span class="mn-d-no k-glass" aria-hidden="true"></span></div><div class="mn-d-t"></div><p class="visually-hidden" role="status"></p></div>`,
        onClose() {
          const last = now, b = last && last.querySelector('.mn-open'); dl = now = null;
          const back = () => { if (!b) return; const r = last.getBoundingClientRect(); if (r.bottom < 90 || r.top > innerHeight - 60) last.scrollIntoView({ block: 'center', behavior: 'instant' }); b.focus({ preventScroll: true }); };
          if (!byHash()) { back(); return; }
          if (!pushed) { history.replaceState(null, '', location.pathname + location.search); back(); return; }
          going = performance.now(); addEventListener('popstate', () => { const c = want; going = 0; want = null; if (c) open(c, true); else requestAnimationFrame(back); }, { once: true }); history.back();
        },
      });
      dl.body.addEventListener('click', (e) => { const n = e.target.closest('.mn-d-n'); if (n) go(n.classList.contains('is-next') ? 1 : -1); });
      dl.el.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); });
      drag(dl.body.querySelector('.mn-d-p'));
      draw(c, 0); dl.open();
    }

    // 손가락으로 사진을 옆으로 밀어 넘긴다
    function drag(box) {
      let x0 = 0, y0 = 0, dx = 0, on = false, id = null;
      box.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' || e.target.closest('button')) return; x0 = e.clientX; y0 = e.clientY; dx = 0; on = false; id = e.pointerId; });
      box.addEventListener('pointermove', (e) => {
        if (id !== e.pointerId) return; dx = e.clientX - x0;
        if (!on) { if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - y0)) return; on = true; box.setPointerCapture(id); }
        const im = box.querySelector('.mn-d-i'); if (im) im.style.transform = `translateX(${dx * .6}px)`;
      });
      const end = (e) => {
        if (id !== e.pointerId) return; id = null; const im = box.querySelector('.mn-d-i'); if (!on || !im) return; on = false;
        if (e.type === 'pointerup' && Math.abs(dx) > 48) { go(dx < 0 ? 1 : -1); return; }
        if (!K.calm.matches) im.animate([{ transform: im.style.transform }, { transform: 'none' }], { duration: 240, easing: OUT }); im.style.transform = '';
      };
      box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end);
    }

    D.addEventListener('click', (e) => {
      const b = e.target.closest('.mn-open'), a = !b && e.target.closest('a[href^="#dish-"]'), c = b ? b.closest('.menu-catalog-card') : a && D.getElementById(a.getAttribute('href').slice(1));
      if (!c || !photo(c) || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); open(c, true);
    });
    addEventListener('popstate', () => { const c = byHash(); if (dl) { if (c && photo(c)) { if (c !== now) draw(c, 0); } else dl.close(); } else if (c && photo(c)) open(c); });
    ['menu-content-ready', 'kinoya:cms-ready'].forEach((n) => D.addEventListener(n, () => setTimeout(dress, 0)));
    dress();
    const c = byHash(); if (c && photo(c)) open(c);
  }

  /* ── 상담 신청서: 보내는 일은 js/main.js 가 한다. 여기서는 단계 나누기와 안내 창만 덧붙인다 ── */
  function contact(form) {
    const f = form.elements, small = matchMedia('(max-width:640px)'), parts = [...form.querySelectorAll('.ct-step')];
    form.noValidate = true; // 빈칸 안내는 브라우저 말풍선 대신 그 칸 바로 아래에(KUI.check)
    // 영어·일본어 신청서는 희망 지역도 꼭 적어야 한다. js/main.js 보다 먼저 확인한다
    const needArea = () => f.region.required && !f.region.value.trim();
    form.addEventListener('submit', (e) => { if (!needArea()) return; e.preventDefault(); e.stopImmediatePropagation(); K.check(form); if (small.matches) go(1, true); K.mark(f.region, T.area); f.region.focus(); }, true);

    // 휴대폰: 한 번에 한 단계씩. 넓은 화면에서는 CSS 가 모두 펼친다
    const bar = K.one(`<ol class="ct-steps" aria-label="${T.steps}">${parts.map((p, i) => `<li><button type="button" data-go="${i}">${K.esc(p.dataset.step)}</button></li>`).join('')}</ol>`);
    const act = form.querySelector('.ct-act'), prev = K.one(`<button type="button" class="ct-prev">${T.prev}</button>`), next = K.one(`<button type="button" class="ct-next">${T.next}</button>`);
    form.prepend(bar); act.prepend(prev); act.append(next); form.classList.add('is-steps');
    let at = 0;
    const go = (i, user) => {
      i = Math.max(0, Math.min(parts.length - 1, i)); form.style.setProperty('--dir', i < at ? -1 : 1); at = i; form.dataset.at = i;
      parts.forEach((p, n) => { p.classList.toggle('is-on', n === i); p.classList.toggle('is-in', n === i && !!user); });
      [...bar.children].forEach((li, n) => { li.className = n === i ? 'is-on' : n < i ? 'is-done' : ''; n === i ? li.firstElementChild.setAttribute('aria-current', 'step') : li.firstElementChild.removeAttribute('aria-current'); });
      if (!user) return;
      parts[i].tabIndex = -1; parts[i].focus({ preventScroll: true });
      const top = form.closest('.ct-form').getBoundingClientRect().top; if (top < 0) form.closest('.ct-form').scrollIntoView({ block: 'start', behavior: 'instant' });
    };
    go(0);
    prev.addEventListener('click', () => go(at - 1, true)); next.addEventListener('click', () => { if (at === 1 && needArea()) { K.mark(f.region, T.area); f.region.focus(); } else go(at + 1, true); });
    bar.addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) go(+b.dataset.go, true); });
    form.addEventListener('keydown', (e) => { if (e.key === 'Enter' && small.matches && at < parts.length - 1 && e.target.matches('input')) { e.preventDefault(); next.click(); } });

    // 창업 상담이 아니면 희망 지역은 묻지 않는다
    const region = form.querySelector('.ct-region'), biz = ['업무제휴', '고객의소리', '기타']; let kept = '';
    const type = () => { const off = biz.includes(f.startup_type.value); if (off === region.hidden) return; region.hidden = off; bar.children[1].firstElementChild.textContent = off ? '문의 내용' : parts[1].dataset.step; if (off) { kept = f.region.value; f.region.value = ''; if (f.budget) f.budget.value = ''; } else f.region.value = kept; };
    form.addEventListener('change', (e) => { if (e.target.name === 'startup_type') type(); }); type();
    addEventListener('pageshow', type); // 뒤로 가기로 돌아오면 브라우저가 고른 값을 나중에 되살린다
    f.region.placeholder = f.region.placeholder.replace(/ *\([^)]*\)$/, ''); // '(창업 상담일 때만)' 은 칸을 감추지 못할 때만 필요하다

    // 개인정보 안내 전문은 창으로
    const priv = form.querySelector('.ct-priv');
    if (priv) priv.querySelector('summary').addEventListener('click', (e) => {
      e.preventDefault();
      const dl = K.dialog({ title: '개인정보 수집·이용 안내', cls: 'ct-priv-d', body: priv.querySelector('.ct-priv-t').cloneNode(true), foot: '<button type="button" class="k-btn is-line" data-k-close>닫기</button><button type="button" class="k-btn" data-agree>동의하고 닫기</button>' }).open();
      dl.el.querySelector('[data-agree]').addEventListener('click', () => { if (!f.consent.checked) f.consent.click(); dl.close(); });
    });

    // 접수되면 main.js 가 신청서를 접고 안내를 켠다 → 그 안내로 눈과 초점을 옮긴다
    const done = D.getElementById('consult-success');
    new MutationObserver(() => { if (!done.classList.contains('is-visible')) return; done.tabIndex = -1; done.focus({ preventScroll: true }); done.closest('.ct-form').scrollIntoView({ block: 'start', behavior: K.calm.matches ? 'auto' : 'smooth' }); }).observe(done, { attributes: true, attributeFilter: ['class'] });

    const call = D.querySelector('.ct-call'), copy = K.one(`<button type="button" class="ct-copy">${K.icon('copy')}${T.num}</button>`);
    if (call) { call.append(copy); copy.addEventListener('click', () => K.copy(call.querySelector('.ct-tel b').textContent.trim(), T.numOk)); }
  }

  /* ── 창업 FAQ: 찾기, 분류별 개수, 질문 주소 ──
        펼치기와 분류 고르기는 js/main.js(관리자에서 더한 질문은 js/faq-dynamic.js)가 한다. 여기서는 그 결과에 찾기를 겹친다 */
  function faq(list) {
    const box = list.closest('.fq'), tabs = box.querySelector('.faq-category-tabs'), btns = [...tabs.querySelectorAll('button[data-cat]')], input = box.querySelector('.fq-find input'), wipe = box.querySelector('.fq-find button'), st = box.querySelector('.fq-st');
    const names = {}; btns.forEach((b) => { names[b.dataset.cat] = [...b.childNodes].filter((n) => !(n.classList && n.classList.contains('fq-n'))).map((n) => n.textContent).join('').trim(); });
    const none = K.one('<div class="fq-none" hidden></div>'); list.after(none);
    const flat = (t) => t.toLowerCase().replace(/\s+/g, ''), items = () => [...list.querySelectorAll('.faq-item')], qOf = (it) => it.querySelector('.q-text') || it.querySelector('.faq-q'), aOf = (it) => it.querySelector('.faq-a-inner');
    const rx = (w) => new RegExp(w.map((x) => [...x].map((c) => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s*')).join('|'), 'gi'), has = (t, w) => w.some((x) => t.includes(flat(x))); // 띄어쓰기가 달라도, 같은 뜻의 다른 말로 적어도 찾는다
    const cat = () => { const b = btns.find((x) => x.classList.contains('is-active')); return b ? b.dataset.cat : 'all'; };
    document.documentElement.classList.add('k-jump'); K.scroller(tabs);

    function dress() { // 질문마다 분류 이름과 '링크 복사'
      items().forEach((it) => {
        it.dataset.name = names[it.dataset.cat] || ''; if (it.querySelector('.fq-copy') || !it.id) return;
        const b = K.one(`<button type="button" class="fq-copy">${K.icon('copy')}${T.link}</button>`); it.querySelector('.faq-a').append(b);
        b.addEventListener('click', () => K.copy(location.origin + location.pathname + '#' + it.id, T.linkOk));
      });
    }

    function run() {
      const q = input.value.trim(), words = q ? q.split(/\s+/).filter((w, i, l) => l.length < 2 || w.length > 1).map(K.alt) : [], now = cat(), n = { all: 0 }, marks = []; let shown = 0, prev = null;
      const paint = (el, w) => { const tw = D.createTreeWalker(el, NodeFilter.SHOW_TEXT); while (tw.nextNode()) { const t = tw.currentNode, r = rx(w); let m; while ((m = r.exec(t.data)) && m[0]) { const g = D.createRange(); g.setStart(t, m.index); g.setEnd(t, m.index + m[0].length); marks.push(g); } } };
      items().forEach((it) => {
        const qe = qOf(it), ae = aOf(it), qt = flat(qe.textContent), at = flat(ae.textContent), hit = words.every((w) => has(qt, w) || has(at, w)), c = it.dataset.cat, on = hit && (now === 'all' || now === c);
        it.classList.toggle('is-off', !hit); if (hit) { n.all++; n[c] = (n[c] || 0) + 1; }
        delete it.dataset.first; if (on) { if (c !== prev) it.dataset.first = shown ? 'group' : 'top'; shown++; prev = c; }
        // 답에만 있는 말이면 그 대목을 질문 아래에 보여 준다
        let line = it.querySelector('.fq-hit'); const only = hit && words.find((w) => !has(qt, w));
        if (!only) { if (line) line.remove(); } else {
          const t = ae.textContent.replace(/\s+/g, ' ').trim(), m = rx(only).exec(t), i = m ? m.index : 0, z = i + (m ? m[0].length : 0) + 34;
          const a = i < 26 ? 0 : t.lastIndexOf(' ', i - 18) + 1, b = z >= t.length ? t.length : t.lastIndexOf(' ', z); // 낱말 중간에서 자르지 않는다
          if (!line) { line = K.one('<p class="fq-hit"></p>'); line.addEventListener('click', () => it.querySelector('.faq-q').click()); it.querySelector('.faq-h').after(line); }
          line.textContent = (a ? '… ' : '') + t.slice(a, b > i ? b : z).trim() + (b < t.length ? ' …' : '');
        }
        if (on) words.forEach((w) => { paint(qe, w); paint(ae, w); if (line && line.isConnected) paint(line, w); });
      });
      if (window.CSS && CSS.highlights && window.Highlight) { if (marks.length) CSS.highlights.set('fq', new Highlight(...marks)); else CSS.highlights.delete('fq'); }
      btns.forEach((b) => { const v = n[b.dataset.cat] || 0, s = b.querySelector('.fq-n'); if (s && s.textContent !== String(v)) s.textContent = v; b.classList.toggle('is-zero', !v); b.setAttribute('aria-pressed', String(b.classList.contains('is-active'))); });
      list.classList.toggle('is-one', now !== 'all'); wipe.hidden = !q; st.textContent = q && shown ? T.count(q, shown) : '';
      list.hidden = !shown; none.hidden = !!shown;
      if (!shown) {
        const rest = n.all, w = K.esc(q);
        none.innerHTML = `<p class="fq-none-t">${!q ? T.empty : rest ? T.noHere(w) : T.no(w)}</p>` + (rest ? `<p>${T.rest(rest)}</p><div class="fq-none-a"><button type="button" class="k-btn" data-all>${T.all}</button></div>` :
          `<p>${T.again}</p><div class="k-chips">${T.words.map((x) => `<button type="button" class="k-chip" data-word="${x}">${x}</button>`).join('')}</div><div class="fq-none-a"><a class="k-btn" href="tel:1551-8748">${K.icon('phone')}<span class="nb">1551-8748</span></a><a class="k-btn is-line" href="../../contact/" data-lk-open data-label="faq_page" data-lk-memo="${T.memo}${w}">${T.ask}</a>${D.documentElement.lang === 'ko' ? '<button type="button" class="k-link" data-site>홈페이지 전체에서 찾기</button>' : ''}</div>`);
        st.textContent = none.querySelector('.fq-none-t').textContent; st.classList.add('visually-hidden');
      } else st.classList.remove('visually-hidden');
    }

    // 고르거나 찾은 결과의 첫 줄이 붙어 있는 판에 가리면 목록 맨 위로. 상단 메뉴가 물러나 있었으면 그대로 두어, 누르던 탭이 손 밑에서 움직이지 않게 한다
    let quiet = false; // 되살리는 동안에는 화면을 옮기지 않는다
    const top = () => {
      if (quiet) return; const y = box.getBoundingClientRect().top, H = D.documentElement, down = H.classList.contains('k-down'), at = !down ? parseFloat(getComputedStyle(tabs.closest('.fq-bar')).top) || 90 : matchMedia('(max-width:1140px)').matches && D.activeElement !== input ? -57 : 12;
      if (y >= at - 8) return;
      if (down) addEventListener('scroll', () => requestAnimationFrame(() => H.classList.add('k-down')), { once: true });
      scrollTo({ top: scrollY + y - at, behavior: 'instant' });
    };
    const keep = () => { const q = input.value.trim(), u = new URL(location.href); if ((u.searchParams.get('q') || '') === q) return; if (q) u.searchParams.set('q', q); else u.searchParams.delete('q'); u.hash = ''; history.replaceState(history.state, '', u.pathname + u.search); };
    const set = (v) => { input.value = v; run(); keep(); };
    input.addEventListener('input', () => { run(); top(); }); input.addEventListener('change', keep);
    input.addEventListener('keydown', (e) => { if (e.isComposing) return; if (e.key === 'Escape' && input.value) { e.preventDefault(); set(''); } else if (e.key === 'Enter') { e.preventDefault(); keep(); const f = items().find((it) => it.offsetParent); if (K.fine.matches && f) f.querySelector('.faq-q').focus(); else input.blur(); } });
    wipe.addEventListener('click', () => { set(''); input.focus(); });
    tabs.addEventListener('click', (e) => { const b = e.target.closest('button[data-cat]'); if (!b) return; run(); top(); if (tabs.scrollWidth > tabs.clientWidth + 4) tabs.scrollTo({ left: b.offsetLeft - (tabs.clientWidth - b.offsetWidth) / 2, behavior: K.calm.matches ? 'auto' : 'smooth' }); });
    // 누른 버튼은 결과가 뜨면 사라진다. 초점은 찾기 칸(터치 화면에서는 자판이 결과를 가리니 '전체' 탭)으로 옮긴다
    none.addEventListener('click', (e) => { if (e.target.closest('[data-site]')) return K.search(input.value.trim()); const w = e.target.closest('[data-word]'); if (!w && !e.target.closest('[data-all]')) return; btns[0].click(); if (w) set(w.dataset.word); (w && K.fine.matches ? input : btns[0]).focus({ preventScroll: true }); });

    // 펼친 답의 높이를 고정하지 않는다: 화면을 돌리거나 글자를 키워도 잘리지 않게
    list.addEventListener('click', (e) => { const b = e.target.closest('.faq-q'), it = b && b.closest('.faq-item'); if (!it || !it.classList.contains('is-open')) return; const a = it.querySelector('.faq-a'); a.style.maxHeight = a.scrollHeight + 'px'; void a.offsetHeight; }, true);
    list.addEventListener('transitionend', (e) => { if (e.target.classList.contains('faq-a') && e.propertyName === 'max-height' && e.target.parentElement.classList.contains('is-open')) e.target.style.maxHeight = 'none'; });

    // 닫힌 답에만 있는 글자의 글꼴은 처음에 받지 않는다. 찾기나 목록에 손이 닿을 때 받아 두어, 펼쳤을 때 글꼴이 바뀌지 않게 한다
    const font = () => { if (D.fonts) D.fonts.load('400 17px ' + getComputedStyle(list).fontFamily.split(',')[0], items().map((it) => aOf(it).textContent).join('')).catch(() => {}); };
    ['pointerover', 'touchstart', 'focusin'].forEach((t) => box.addEventListener(t, font, { once: true, passive: true }));

    // 주소의 #q-NN: 그 질문을 펼쳐서 보여 준다
    function byLink() {
      const el = spot(), it = el && el.closest('.faq-item'); if (!it || !list.contains(it)) return;
      if (!it.offsetParent) { input.value = ''; btns[0].click(); }
      if (!it.classList.contains('is-open')) it.querySelector('.faq-q').click();
      if (!it.classList.contains('is-open')) { D.addEventListener('DOMContentLoaded', byLink, { once: true }); return; } // 아직 js/main.js 가 준비되지 않았다
      requestAnimationFrame(() => it.scrollIntoView({ block: 'start', behavior: 'instant' }));
    }
    // 고른 분류와 펼친 답은 방문 기록에 남겨, 새로 고치거나 뒤로 와도 그대로 보인다
    box.addEventListener('click', (e) => { if (e.target.closest('.faq-q,button[data-cat]')) setTimeout(() => { try { history.replaceState({ ...(history.state || {}), fq: { c: cat(), o: items().filter((it) => it.classList.contains('is-open')).map((it) => it.id) } }, ''); } catch (x) {} }, 0); });
    function back() {
      const s = history.state && history.state.fq; if (!s || location.hash) return; quiet = true;
      const b = s.c !== 'all' && btns.find((x) => x.dataset.cat === s.c); if (b) b.click();
      (s.o || []).forEach((id) => { const it = D.getElementById(id), a = it && list.contains(it) && !it.classList.contains('is-open') && it.querySelector('.faq-a'); if (!a) return; a.style.transition = 'none'; it.querySelector('.faq-q').click(); a.style.maxHeight = 'none'; requestAnimationFrame(() => { a.style.transition = ''; }); });
      quiet = false;
    }
    const again = () => { dress(); run(); };
    if (D.readyState === 'complete') back(); else D.addEventListener('DOMContentLoaded', () => setTimeout(back, 0), { once: true }); // 펼치기와 분류 버튼은 js/main.js 가 그때 건다
    D.addEventListener('kinoya:faq-ready', () => { again(); byLink(); back(); }); D.addEventListener('kinoya:cms-ready', () => setTimeout(again, 0));
    addEventListener('hashchange', byLink);
    dress(); const q0 = new URLSearchParams(location.search).get('q'); if (q0) input.value = q0.trim().slice(0, 40); run(); byLink();
  }
})();
