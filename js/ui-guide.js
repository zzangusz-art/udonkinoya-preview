/* 상황별 창업 안내·키노야 안내·자료실 (2026-12-28). 글은 모두 HTML 에 있고, 여기서는 읽기 쉽게 거들기만 한다.
 *  bars   금액 글을 읽어 막대 길이를 정한다. 관리자에서 금액을 고치면 막대도 따라간다
 *  pick   휴대폰에서 긴 표 대신 고른 줄만 보여 준다(넓은 화면은 표가 한눈에 보여 단추를 두지 않는다). 고른 업종은 상담 신청에 함께 적힌다
 *  type   업종변경 안내에서 연 상담 창은 상담 구분이 업종변경으로 골라져 있다
 *  parts  '32가지 가운데 16가지' 같은 글을 칸으로 그린다
 *  lists  질문·준비할 것 목록 복사
 *  days   서류를 모두 받은 날을 고르면 계약 전 숙고 기간을 하루씩 세어 보여 준다(14일, 자문을 받으면 7일)
 *  check  계약 전에 적어 볼 여섯 가지에 표시 칸을 단다. 표시는 이 브라우저에만 남는다
 *  answers 키노야 안내의 답 모두 펼치기와 지역 단추   docs  자료실 목록(관리자 저장값)과 미리보기 자리 표시
 *  rail   휴대폰에서 한 줄로 서는 사진(조리 과정·메뉴·사례)은 저절로 넘어간다
 *  terms  어려운 말의 뜻. 관리자에서 고치는 글 안에 단추를 넣으면 저장할 때 글자가 빠지므로 화면에서만 붙인다 */
(function () {
  'use strict';
  const K = window.KUI, D = document; if (!K) return;
  const $$ = (s, r) => [...(r || D).querySelectorAll(s)], txt = (e) => (e ? e.textContent.replace(/\s+/g, ' ').trim() : '');
  const slug = (location.pathname.match(/\/(conversion|apply|beginner|japanese|noodle|guide|resources)\//) || [])[1] || '';

  /* 금액: '1억 2,485만원' → 12485, '7,200만~8,200만원' → [7200, 8200] (만원) */
  const won = (t) => [...String(t).replace(/,/g, '').matchAll(/(?:(\d+)억)?\s*(?:(\d+)(천)?만)?/g)].filter((m) => m[1] || m[2]).map((m) => (+m[1] || 0) * 10000 + (+m[2] || 0) * (m[3] ? 1000 : 1));
  function bars() {
    $$('.gd-bars[data-gd-max]').forEach((dl) => $$('div:not(.is-sum)', dl).forEach((row) => { const v = won(txt(row.querySelector('dd')))[0]; if (v) row.style.setProperty('--v', Math.min(100, v / dl.dataset.gdMax * 100) + '%'); }));
    $$('.gd-cost[data-gd-max]').forEach((t) => $$('td.n', t).forEach((td) => { const v = won(txt(td)), s = td.parentElement.style; if (!v.length) return; s.setProperty('--v', Math.min(100, v[0] / t.dataset.gdMax * 100) + '%'); s.setProperty('--w', Math.min(100, (v[1] || v[0]) / t.dataset.gdMax * 100) + '%'); }));
  }

  function pick(box) {
    const table = box.nextElementSibling, go = box.parentElement.querySelector('.gd-after .k-btn'), keep = box.dataset.gdKeep || '', rows = () => [...table.tBodies[0].rows], name = (r) => txt(r.cells[0]); let on = '', key = '', told = false; // keep: 늘 함께 보이는 줄, told: 방문자가 직접 골랐는지(첫 줄은 그냥 펼쳐 둔 것이라 상담에 적지 않는다)
    const draw = () => {
      const rs = rows(), names = rs.map(name).filter((n) => n !== keep); if (!names.includes(on)) { on = names[0]; told = false; }
      if (key !== names.join()) {
        key = names.join(); const id = 'gd-pick-' + slug;
        box.replaceChildren(K.frag(`<span class="gd-pick-l" id="${id}">${K.esc(box.dataset.gdPick)}</span><div class="k-chips" role="group" aria-labelledby="${id}">${names.map((n) => `<button type="button" class="k-chip">${K.esc(n)}</button>`).join('')}</div>`));
        $$('.k-chip', box).forEach((b, i) => b.addEventListener('click', () => { on = names[i]; told = true; draw(); }));
      }
      $$('.k-chip', box).forEach((b, i) => b.setAttribute('aria-pressed', String(names[i] === on)));
      rs.forEach((r) => { r.classList.toggle('is-on', name(r) === on); r.classList.toggle('is-base', !!keep && name(r) === keep); }); on ? table.setAttribute('data-on', '') : table.removeAttribute('data-on');
      if (go) { go.textContent = told ? `${on} 업종변경 상담` : '업종변경 상담 신청'; go.setAttribute('data-lk-memo', box.dataset.memo + (told ? ' · 지금 업종 ' + on : '')); }
    };
    draw(); return draw;
  }

  if (slug === 'conversion') D.addEventListener('click', (e) => { // 처음 열 때 한 번만 고른다. 방문자가 바꾼 값은 그대로 둔다
    if (!e.target.closest || !e.target.closest('[data-lk-open],.mobile-bottom-nav a[href$="contact/"]')) return;
    setTimeout(() => { const r = D.querySelector('dialog.k-lead [name="startup_type"][value="업종전환"]'), f = r && r.form; if (f && !f.dataset.gdType) { f.dataset.gdType = '1'; r.checked = true; } });
  });

  D.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-gd-copy]'); if (!b) return;
    const sec = b.closest('section'), asks = $$('.gd-ask h3', sec), groups = $$('h3', sec).filter((h) => h.nextElementSibling && h.nextElementSibling.matches('ul')), url = D.querySelector('link[rel="canonical"]');
    let n = asks.length; const body = n ? asks.map((h) => '- ' + txt(h)).join('\n') : groups.map((h) => txt(h) + '\n' + $$('li', h.nextElementSibling).map((l) => { n++; return '- ' + txt(l); }).join('\n')).join('\n\n');
    K.copy(b.dataset.gdCopy + '\n\n' + body + (url ? '\n\n' + url.href : ''), `${n}개 항목을 복사했습니다`);
  });

  /* 몇 가지 가운데 몇 가지: 본문과 표의 숫자를 읽어 칸으로 그린다(읽어 주는 글은 본문에 있다) */
  const cells = (n, k) => Array.from({ length: n }, (_, i) => `<i${i < k ? ' class="is-on"' : ''}></i>`).join('');
  function parts() {
    $$('[data-gd-part]').forEach((box) => { const m = txt(box.closest('section').querySelector('.k-h > p')).match(/(\d+)가지 가운데 (\d+)가지/); if (!m || +m[1] > 60) return box.replaceChildren(); if (box.dataset.gdPart === m[0]) return; box.dataset.gdPart = m[0]; box.innerHTML = `<span aria-hidden="true">${cells(+m[1], +m[2])}</span><p>색을 채운 칸이 튀김이나 돈카츠가 들어가는 메뉴입니다</p>`; });
    $$('table[data-gd-mix] tbody tr').forEach((r) => { const name = txt(r.cells[0]), n = +(name.match(/(\d+)가지/) || [])[1] || name.split(',').length, td = r.cells[2], k = td && +(txt(td).match(/^(\d+)가지/) || [])[1]; if (k >= 0 && k <= n && !td.querySelector('.gd-dots')) td.append(K.one(`<span class="gd-dots" aria-hidden="true">${cells(n, k)}</span>`)); });
  }

  /* 받은 날의 다음 날부터 세어 14번째 날이 지나야 한다(본문: '모두 받고 14일이 지나야 합니다'). 자문을 받으면 7일: 가맹사업법 제7조 제3항(정보공개서)과 제11조 제1항(가맹계약서)에 같은 단서가 있다(2026-12-28 조문 확인) */
  function days(box) {
    const got = box.querySelector('input[type="date"]'), adv = box.querySelector('input[type="checkbox"]'), cells = $$('.gd-days-b i', box), out = box.querySelector('.gd-days-o'), from = box.querySelector('.gd-days-e span'), base = txt(from), now = new Date();
    const say = (d) => (d.getFullYear() !== now.getFullYear() ? d.getFullYear() + '년 ' : '') + (d.getMonth() + 1) + '월 ' + d.getDate() + '일', plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
    if (!got.value) got.value = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-'); // 브라우저가 되살린 날짜가 있으면 그대로 둔다
    const run = () => {
      const n = adv && adv.checked ? 7 : cells.length, p = got.value.split('-').map(Number), a = p.length === 3 && p[0] > 2000 ? new Date(p[0], p[1] - 1, p[2]) : null;
      cells.forEach((c, i) => { c.classList.toggle('is-on', !!a && i < n); c.textContent = a ? plus(a, i + 1).getDate() : ''; });
      from.textContent = a ? say(a) + '에 모두 받음' : base; out.innerHTML = a ? `<b class="nb">${say(plus(a, n))}</b>이 지나면 <span class="nb">계약할 수 있습니다.</span> 실제 계약일은 본사와 확인하세요.` : '세 문서를 모두 받은 날을 골라 주세요.';
    };
    got.addEventListener('input', run); if (adv) adv.addEventListener('change', run); run();
  }

  /* 표의 줄마다 표시 칸. 관리자에서 표를 바꾸면 이름으로 다시 맞춘다 */
  function check(table) {
    const key = table.dataset.gdCheck, sec = table.closest('section'), stat = sec.querySelector('.gd-ck-s'), line = stat.querySelector('p'), rows = () => [...table.tBodies[0].rows], name = (r) => txt(r.cells[0]);
    let got = [], wiped = 0; try { got = JSON.parse(localStorage.getItem(key)) || []; } catch (e) {}
    const save = () => { try { got.length ? localStorage.setItem(key, JSON.stringify(got)) : localStorage.removeItem(key); } catch (e) {} };
    const NUM = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열'], count = (n) => (NUM[n] || n) + ' 가지';
    const show = () => { const n = rows().filter((r) => got.includes(name(r))).length, all = rows().length; line.innerHTML = n === all ? `<b>${count(all)}</b>를 모두 적었습니다.` : n ? `${count(all)} 중 <b>${count(n)}</b>를 적었습니다.` : `적은 항목에 표시해 두세요. 모두 ${count(all)}입니다.`; stat.style.setProperty('--v', n / all * 100 + '%'); };
    const draw = () => {
      rows().forEach((r) => { const th = r.cells[0]; let b = th.querySelector('input'); if (!b) { const l = K.one('<label class="gd-ck"><input type="checkbox"><span></span></label>'); l.lastElementChild.append(...th.childNodes); th.append(l); b = l.firstElementChild; b.addEventListener('change', () => { const n = name(r); got = got.filter((x) => x !== n); if (b.checked) got.push(n); save(); show(); }); } b.checked = got.includes(name(r)); });
      show();
    };
    sec.addEventListener('click', (e) => {
      const b = e.target.closest('[data-ck]'); if (!b) return;
      if (b.dataset.ck === 'copy') { const left = rows().filter((r) => !got.includes(name(r))); if (!left.length) return K.toast('모두 적으셨습니다. 상담 때 그대로 보여 주세요.'); K.copy('창업 상담 때 물어볼 것\n' + left.map((r) => '- ' + name(r)).join('\n'), `상담 때 물어볼 ${left.length}가지를 복사했습니다`); }
      else {
        const old = got; if (!old.length) { if (Date.now() - wiped > 4000) K.toast('지울 표시가 없습니다', { tone: 'info' }); return; } // 두 번 눌러도 '되돌리기' 알림이 바로 덮이지 않게
        wiped = Date.now(); got = []; save(); draw(); K.toast('표시를 모두 지웠습니다', { action: { label: '되돌리기', run() { got = old; save(); draw(); } } });
      }
    });
    draw(); return draw;
  }

  /* 키노야 안내: 답 모두 펼치기, 매장 수가 적힌 글에서 지역 단추 만들기 */
  function answers(btn) {
    const items = $$('#questions .faq-item'), open = (i) => i.classList.contains('is-open'), all = () => items.every(open);
    const say = () => { btn.textContent = all() ? '답 모두 접기' : '답 모두 펼치기'; btn.setAttribute('aria-expanded', String(all())); };
    btn.addEventListener('click', () => { const to = !all(); items.forEach((i) => { if (open(i) !== to) i.querySelector('.faq-q').click(); }); say(); });
    D.querySelector('#questions .faq-list').addEventListener('click', () => setTimeout(say));
    const p = D.querySelector('#stores .faq-a-inner p'), areas = [...(txt(p).match(/\(([^)]*\d[^)]*)\)/) || ['', ''])[1].matchAll(/([가-힣]+) (\d+)/g)];
    if (areas.length > 1) p.after(K.one(`<div class="gd-area" role="group" aria-label="지역별 매장 보기">${areas.map((m) => `<a class="k-chip" href="../store/?region=${encodeURIComponent(m[1])}">${m[1]} <small>${m[2]}</small></a>`).join('')}</div>`));
    const jump = () => { let t = null; try { t = location.hash && D.getElementById(decodeURIComponent(location.hash.slice(1))); } catch { /* 깨진 주소(#%)로 들어와도 멈추지 않는다 */ } const i = t && t.closest('#questions .faq-item'); if (i && !open(i)) i.querySelector('.faq-q').click(); if (i) requestAnimationFrame(() => i.scrollIntoView({ block: 'start', behavior: 'instant' })); say(); };
    D.readyState === 'complete' ? jump() : D.addEventListener('DOMContentLoaded', jump); // 주소에 #cost 처럼 적혀 오면 그 답을 펼친다. 여닫기(main.js)가 준비된 다음에 해야 한다
  }

  /* 자료실: 관리자에 저장된 제목·설명·파일로 바꿔 보여 준다. 받지 못하면 HTML 에 적힌 그대로 */
  function docs(list) {
    const main = list.querySelector('[data-doc]'), none = D.getElementById('resources-empty'), done = () => list.classList.add('is-ready');
    const link = (r) => { const u = r.file_url || (r.link_type === 'file' ? r.file_data || '' : ''); if (/^data:application\/(?:pdf|octet-stream);base64,/i.test(u)) return u; try { return window.KinoyaRuntime.safeURL(u); } catch (e) { return ''; } };
    const draw = (rows) => {
      if (!rows.length) return; const live = rows.filter((r) => r.is_published !== false).sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0)), top = live.find((r) => r.id === 'kinoya-company-brochure-pdf') || live[0];
      if (!top) { main.remove(); D.getElementById('contents')?.remove(); none.hidden = false; return; }
      const same = new RegExp(main.dataset.doc.replace('.', '\\.') + '$').test((top.file_url || '').split(/[?#]/)[0]), a = main.querySelector('[data-r="file"]'), url = link(top);
      main.querySelector('[data-r="title"]').textContent = top.title || ''; main.querySelector('[data-r="description"]').textContent = top.description || '';
      if (!same) { if (url) { a.href = url; a.download = top.file_name || top.title || ''; } else a.hidden = true; $$('[data-doc-only]', main).forEach((x) => x.remove()); main.querySelector('.gd-doc-p').remove(); main.querySelector('.gd-doc-t').style.cssText = '--c:1/8;padding:0'; D.getElementById('contents').remove(); } // 다른 파일로 바뀌면 옛 소개서의 미리보기와 차례는 뺀다
      const rest = live.filter((r) => r !== top && link(r)); list.querySelector('.gd-doc-x')?.remove();
      if (rest.length) list.append(K.one(`<ul class="k-list gd-doc-x">${rest.map((r) => `<li><a href="${K.esc(link(r))}" download="${K.esc(r.file_name || r.title || '')}"><b>${K.esc(r.title || '')}</b><span>${K.esc(r.description || r.category || '')}</span></a></li>`).join('')}</ul>`));
    };
    $$('.k-shot', list).forEach((b) => K.skel(b, b.querySelector('img')));
    list.addEventListener('click', (e) => { if (e.target.closest('a[download]')) K.toast(e.target.closest('[data-r="file"]') && main.querySelector('.gd-doc-p') ? '회사소개서를 내려받고 있습니다. 파일이 커서 조금 걸릴 수 있습니다.' : '자료를 내려받고 있습니다'); });
    const late = setTimeout(done, 4000); (window.KinoyaRuntimeReady || Promise.reject()).then((R) => R.all('resources')).then(draw).catch(() => {}).then(() => { clearTimeout(late); done(); });
  }

  /* 뜻풀이: 본문에 처음 나온 자리 하나에만 단다 */
  const TERMS = {
    conversion: { '업종 제한': '상가 관리규약이나 임대차계약서에서 그 자리에 열 수 없게 정해 둔 업종입니다.', '보호 상권': '같은 브랜드의 다른 매장을 새로 내지 않기로 정한 범위입니다. 가맹계약서에는 영업지역이라고 적습니다.', '별도공사': '전기, 가스, 급배수처럼 점포 상태에 따라 견적에 더해지는 공사입니다.' },
    beginner: { '가오픈': '정식으로 문을 열기 전에 손님을 받아 보며 점검하는 기간입니다.', '권리금': '앞서 장사하던 사람에게 시설이나 자리 값으로 주는 돈입니다. 보증금과 달리 나갈 때 돌려받는 돈이 아닙니다.', '별도공사비': '전기, 가스, 냉난방처럼 점포 상태에 따라 견적에 더해지는 공사비입니다.', '상권보호': '가까운 자리에 같은 브랜드 매장을 겹쳐 내지 않도록 살피는 일입니다.' },
    apply: { '정보공개서': '가맹본부의 재무 상태와 가맹점 수, 비용, 계약 조건을 적어 등록한 문서입니다. 계약 전에 받아 봅니다.', '예치기관': '가맹금을 대신 맡아 두는 은행 같은 곳입니다.', '영업지역': '같은 브랜드의 다른 매장을 새로 내지 않기로 계약서에 적는 범위입니다.', '가오픈': '정식으로 문을 열기 전에 손님을 받아 보며 점검하는 기간입니다.' },
  }[slug] || {};
  function terms() {
    for (const word in TERMS) {
      if (D.querySelector(`.k-term[data-w="${word}"]`)) continue;
      const w = D.createTreeWalker(D.querySelector('main'), NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.data.includes(word) && !n.parentElement.closest('a,button,h1,h2,h3,script,style,svg,.page-header,.gd-facts,.k-close,.k-pick,[data-no-term]') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP) }), n = w.nextNode();
      if (!n) continue; const at = n.splitText(n.data.indexOf(word)); at.splitText(word.length);
      const b = K.one(`<span class="nb"><button type="button" class="k-term" data-w="${word}" data-tip="${K.esc(TERMS[word])}">${word}</button></span>`), next = at.nextSibling, tail = next && next.nodeType === 3 ? next.data.match(/^\S*/)[0] : '';
      at.replaceWith(b); if (tail) { next.data = next.data.slice(tail.length); b.append(tail); } // 조사가 다음 줄로 떨어지지 않게 묶는다
    }
  }

  const redo = [bars, parts, terms];
  K.ready(() => {
    $$('[data-gd-pick]').forEach((b) => redo.push(pick(b)));
    $$('[data-gd-days]').forEach(days);
    $$('[data-gd-check]').forEach((t) => redo.push(check(t)));
    [['.gd-film', '조리 과정', 3], ['.gd-dish', '메뉴 사진', 4], ['.gd-cases', '업종변경 사례', 8]].forEach(([sel, name, sec]) => $$(sel).forEach((f) => K.rail(f, { name, sec }))); // 휴대폰에서 한 줄로 서는 사진. 읽을 숫자가 있는 사례는 천천히 넘긴다
    $$('[data-gd-all]').forEach(answers); $$('#resources-list').forEach(docs);
    bars(); parts(); terms();
    D.addEventListener('kinoya:cms-ready', () => redo.forEach((f) => f())); // 관리자 저장값이 들어온 다음 한 번 더
  });
})();
