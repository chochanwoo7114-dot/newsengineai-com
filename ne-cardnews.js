/* 뉴스엔진 카드뉴스 공장 (2026-12-14)
   기사 한 편 → 인스타그램 4:5 카드뉴스 6장(PNG) + 올릴 글(캡션·해시태그)
   - 우리 매체 기사(데일리머니·경제투데이·국회일보)·배포 허락된 보도자료: 본문에서 핵심 문장을 골라 카드로
   - 다른 언론사 기사: 문장을 옮기지 않음. 내 말로 쓴 사실 메모 + 내 의견 + 출처·원문 링크만 카드로
   - 사진 대신 기사 제목으로 그리는 일러스트(실제 사진 아님 표시). 모든 계산은 이 기기 안에서만. */
(function () {
  'use strict';
  var D = document;
  function $(id) { return D.getElementById(id); }
  var FONT = '"Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
  var W = 1080, H = 1350;
  var THEMES = {
    navy: { bg1: '#0B1B33', bg2: '#12345C', ink: '#FFFFFF', sub: '#9EC9FF', acc: '#22D3EE', hi: '#FDE68A' },
    red: { bg1: '#2A0A0E', bg2: '#6B1420', ink: '#FFFFFF', sub: '#F5C6C6', acc: '#F87171', hi: '#FDE68A' },
    light: { bg1: '#F8FAFC', bg2: '#E2ECF7', ink: '#0B1B33', sub: '#335577', acc: '#0E7490', hi: '#B45309' }
  };
  var SRC = {
    own: '우리 매체 기사',
    pr: '배포 허락된 보도자료',
    other: '다른 언론사 기사'
  };

  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rnd(seed) { return function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }
  function sentences(t) {
    return String(t || '').replace(/\r/g, '').split(/(?<=[.!?。다요])\s+|\n+/).map(function (s) { return s.trim(); }).filter(function (s) { return s.length >= 12; });
  }
  function pick(body, n) {
    var ss = sentences(body);
    var scored = ss.map(function (s, i) {
      var sc = 0;
      if (/\d/.test(s)) sc += 3;
      if (/%|억|조|만 명|배|위|증가|감소|상승|하락|처음|최대|최저/.test(s)) sc += 2;
      if (i < 3) sc += 2;
      if (s.length > 120) sc -= 2;
      if (/기자|무단|저작권|ⓒ|copyright/i.test(s)) sc -= 10;
      return { s: s, i: i, sc: sc };
    });
    return scored.sort(function (a, b) { return b.sc - a.sc; }).slice(0, n).sort(function (a, b) { return a.i - b.i; }).map(function (o) { return o.s.length > 110 ? o.s.slice(0, 108) + '…' : o.s; });
  }
  function wrap(ctx, text, maxW) {
    var out = [], line = '';
    String(text).split(/(\s+)/).forEach(function (w) {
      if (!w) return;
      var t = line + w;
      if (ctx.measureText(t).width <= maxW) { line = t; return; }
      if (line.trim()) { out.push(line.trim()); line = ''; }
      w = w.replace(/^\s+/, '');
      while (ctx.measureText(w).width > maxW) { var k = w.length; while (k > 1 && ctx.measureText(w.slice(0, k)).width > maxW) k--; out.push(w.slice(0, k)); w = w.slice(k); }
      line = w;
    });
    if (line.trim()) out.push(line.trim());
    return out;
  }
  function text(ctx, s, x, y, maxW, size, weight, color, lh, maxLines) {
    ctx.font = weight + ' ' + size + 'px ' + FONT; ctx.fillStyle = color;
    var ls = wrap(ctx, s, maxW); if (maxLines && ls.length > maxLines) { ls = ls.slice(0, maxLines); ls[maxLines - 1] = ls[maxLines - 1].replace(/.{1}$/, '…'); }
    ls.forEach(function (l, i) { ctx.fillText(l, x, y + i * size * (lh || 1.35)); });
    return y + ls.length * size * (lh || 1.35);
  }
  function bg(ctx, th) {
    var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, th.bg1); g.addColorStop(1, th.bg2);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  function art(ctx, th, seed, x, y, w, h) {
    var r = rnd(seed); ctx.save(); ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, 36) : ctx.rect(x, y, w, h); ctx.clip();
    var g = ctx.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, th.acc); g.addColorStop(1, th.bg2); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    for (var i = 0; i < 14; i++) {
      ctx.globalAlpha = 0.12 + r() * 0.25; ctx.fillStyle = i % 3 ? '#ffffff' : th.hi;
      ctx.beginPath(); ctx.arc(x + r() * w, y + r() * h, 30 + r() * 180, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 0.9; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6; ctx.beginPath();
    var px = x + 40, py = y + h * (0.55 + r() * 0.2); ctx.moveTo(px, py);
    for (var k = 1; k <= 8; k++) { px = x + 40 + k * (w - 80) / 8; py = y + h * (0.25 + r() * 0.5); ctx.lineTo(px, py); }
    ctx.stroke();
    ctx.globalAlpha = 1; ctx.restore();
    ctx.font = '600 22px ' + FONT; ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillText('일러스트 · 실제 사진 아님', x + 24, y + h - 24);
  }
  function frame(ctx, th, page, total, brand) {
    ctx.font = '800 30px ' + FONT; ctx.fillStyle = th.acc; ctx.fillText(brand, 80, 110);
    ctx.font = '700 28px ' + FONT; ctx.fillStyle = th.sub; ctx.textAlign = 'right'; ctx.fillText(page + ' / ' + total, W - 80, 110); ctx.textAlign = 'left';
    ctx.fillStyle = th.acc; ctx.fillRect(80, 134, 120, 8);
  }
  function foot(ctx, th, s) { ctx.font = '500 24px ' + FONT; ctx.fillStyle = th.sub; wrap(ctx, s, W - 160).slice(0, 2).forEach(function (l, i) { ctx.fillText(l, 80, H - 90 + i * 32); }); }

  function slides(o) {
    var th = THEMES[o.theme] || THEMES.navy, list = [], seed = hash(o.title + o.body);
    var brand = o.brand || 'NEWS ENGINE';
    var credit = o.src === 'other' ? '출처: ' + (o.outlet || '원문 언론사') + ' 보도 · 정리·의견: ' + brand : '출처: ' + (o.outlet || brand);
    var pts = o.src === 'other' ? sentences(o.memo).slice(0, 3) : pick(o.body, 3);
    var total = 2 + Math.max(1, pts.length) + (o.view ? 1 : 0);
    var n = 0;
    function mk(draw) { var c = D.createElement('canvas'); c.width = W; c.height = H; var ctx = c.getContext('2d'); ctx.textBaseline = 'alphabetic'; bg(ctx, th); n++; draw(ctx, n); list.push(c); }
    mk(function (ctx, p) {
      frame(ctx, th, p, total, brand);
      art(ctx, th, seed, 80, 190, W - 160, 560);
      ctx.fillStyle = th.hi; ctx.font = '800 34px ' + FONT; ctx.fillText(o.kicker || '오늘의 핵심 이슈', 80, 840);
      text(ctx, o.hook || o.title, 80, 920, W - 160, 76, 900, th.ink, 1.25, 4);
      foot(ctx, th, credit + '  ·  넘겨서 보기 →');
    });
    (pts.length ? pts : ['핵심 내용을 입력해 주세요.']).forEach(function (s, i) {
      mk(function (ctx, p) {
        frame(ctx, th, p, total, brand);
        ctx.fillStyle = th.acc; ctx.font = '900 150px ' + FONT; ctx.fillText(String(i + 1).padStart(2, '0'), 80, 360);
        ctx.fillStyle = th.sub; ctx.font = '700 34px ' + FONT; ctx.fillText(o.src === 'other' ? '사실 정리 (내 말로)' : '핵심 포인트', 80, 440);
        ctx.font = '800 66px ' + FONT; var nl = Math.min(8, wrap(ctx, s, W - 160).length), ty = Math.max(560, Math.round((H - 160 + 470) / 2 - nl * 66 * 1.45 / 2));
        text(ctx, s, 80, ty, W - 160, 66, 800, th.ink, 1.45, 8);
        ctx.globalAlpha = .18; ctx.fillStyle = th.acc; ctx.beginPath(); ctx.arc(W - 150, H - 300, 120, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
        foot(ctx, th, credit);
      });
    });
    if (o.view) mk(function (ctx, p) {
      frame(ctx, th, p, total, brand);
      ctx.fillStyle = th.hi; ctx.font = '900 44px ' + FONT; ctx.fillText(o.viewer ? o.viewer + '의 한마디' : '우리의 시선', 80, 300);
      ctx.fillStyle = th.acc; ctx.fillRect(80, 340, 10, 420);
      text(ctx, o.view, 120, 420, W - 220, 58, 800, th.ink, 1.45, 8);
      foot(ctx, th, '개인 의견이며 투자 권유가 아닙니다.');
    });
    mk(function (ctx, p) {
      frame(ctx, th, p, total, brand);
      text(ctx, '더 자세한 기사는', 80, 420, W - 160, 64, 800, th.sub, 1.3, 1);
      text(ctx, o.site || 'thedailymoney.com', 80, 520, W - 160, 84, 900, th.ink, 1.2, 2);
      text(ctx, '에서 확인하세요', 80, 640, W - 160, 64, 800, th.sub, 1.3, 1);
      ctx.fillStyle = th.acc; ctx.fillRect(80, 760, W - 160, 4);
      text(ctx, '팔로우하시면 매일 경제 핵심을 받아 보실 수 있습니다', 80, 860, W - 160, 44, 700, th.ink, 1.4, 2);
      text(ctx, '저장 · 공유로 주변에도 알려 주세요', 80, 1000, W - 160, 38, 600, th.sub, 1.4, 1);
      foot(ctx, th, credit + (o.link ? '  ·  원문 링크는 글 본문에' : ''));
    });
    return list;
  }
  function caption(o) {
    var pts = o.src === 'other' ? sentences(o.memo).slice(0, 3) : pick(o.body, 3);
    var tags = ['#경제뉴스', '#카드뉴스', '#오늘의이슈', '#뉴스엔진'];
    (o.title.match(/[가-힣A-Za-z0-9]{2,10}/g) || []).map(function (w) { return w.replace(/(은|는|이|가|을|를|의|에|도|로|와|과|에서|으로)$/, ''); }).filter(function (w) { return w.length >= 2 && !/^(어떻게|되나|위해|대한|관련|그리고|지금)$/.test(w); }).slice(0, 4).forEach(function (w) { tags.push('#' + w); });
    var lines = [o.hook || o.title, ''];
    pts.forEach(function (s) { lines.push('▪ ' + s); });
    if (o.view) { lines.push(''); lines.push('💬 ' + o.view); }
    lines.push('');
    if (o.src === 'other') lines.push('출처: ' + (o.outlet || '원문 언론사') + ' 보도' + (o.link ? ' (' + o.link + ')' : '') + ' · 사실 정리와 의견은 ' + (o.brand || '뉴스엔진') + '이 직접 작성했습니다.');
    else if (o.link) lines.push('원문: ' + o.link);
    lines.push('더 자세한 기사는 ' + (o.site || 'thedailymoney.com') + '에서 확인');
    lines.push('팔로우하시면 매일 경제 핵심을 받아 보실 수 있습니다');
    lines.push('');
    lines.push(tags.filter(function (t, i, a) { return a.indexOf(t) === i; }).slice(0, 10).join(' '));
    return lines.join('\n');
  }

  function css() {
    var s = D.createElement('style'); s.id = 'ne-cn-css';
    s.textContent = '#ne-cardnews{padding:56px 0;background:linear-gradient(180deg,#0B1B33,#10294a);color:#e6f0ff}#ne-cardnews .w{max-width:1180px;margin:0 auto;padding:0 20px}' +
      '#ne-cardnews .k{margin:0;color:#22D3EE;font-weight:800;letter-spacing:.08em;font-size:13px}#ne-cardnews h2{margin:6px 0 8px;font-size:clamp(24px,3vw,34px);line-height:1.3;color:#fff}#ne-cardnews .ld{margin:0 0 20px;color:#b9cde8;max-width:70ch;line-height:1.7}' +
      '#ne-cardnews .g{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:20px;align-items:start}' +
      '#ne-cardnews form{background:#0f2442;border:1px solid #23466f;border-radius:18px;padding:18px}#ne-cardnews label{display:block;font-size:13.5px;font-weight:700;margin:10px 0 4px;color:#cfe2ff}' +
      '#ne-cardnews input,#ne-cardnews select,#ne-cardnews textarea{width:100%;box-sizing:border-box;border:1px solid #2b5580;background:#0b1b33;color:#fff;border-radius:10px;padding:9px 11px;font:15px/1.55 "Noto Sans KR",system-ui,sans-serif}#ne-cardnews textarea{min-height:120px;resize:vertical}' +
      '#ne-cardnews .r2{display:grid;grid-template-columns:1fr 1fr;gap:10px}#ne-cardnews .warn{display:none;margin:10px 0 0;padding:10px 12px;border-radius:10px;background:#3b1d0a;border:1px solid #b45309;color:#fde68a;font-size:13.5px;line-height:1.6}#ne-cardnews.other .warn{display:block}' +
      '#ne-cardnews .only-own{display:block}#ne-cardnews.other .only-own{display:none}#ne-cardnews .only-other{display:none}#ne-cardnews.other .only-other{display:block}' +
      '#ne-cardnews .ck{display:flex;gap:8px;align-items:flex-start;font-weight:500;font-size:13.5px}#ne-cardnews .ck input{width:auto;margin-top:4px}' +
      '#ne-cardnews .bt{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}#ne-cardnews button{min-height:46px;padding:10px 18px;border-radius:999px;border:0;font:800 15px "Noto Sans KR",sans-serif;cursor:pointer;background:#22D3EE;color:#062033}#ne-cardnews button.g2{background:transparent;color:#cfe2ff;border:1px solid #4b74a3}' +
      '#ne-cardnews .pv{display:flex;gap:10px;overflow-x:auto;padding:4px 2px 12px;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch}#ne-cardnews .pv figure{margin:0;flex:0 0 min(62%,300px);scroll-snap-align:start}#ne-cardnews .pv canvas{width:100%;height:auto;display:block;border-radius:12px;box-shadow:0 10px 26px rgba(0,0,0,.35)}#ne-cardnews .pv figcaption{display:flex;justify-content:space-between;align-items:center;font-size:12.5px;color:#9ec9ff;margin-top:6px}#ne-cardnews .pv figcaption button{min-height:32px;padding:4px 12px;font-size:12.5px}' +
      '#ne-cardnews .cap{margin-top:12px}#ne-cardnews .cap textarea{min-height:200px;font-size:14px}#ne-cardnews .empty{border:1px dashed #2b5580;border-radius:14px;padding:30px 18px;text-align:center;color:#9ec9ff}' +
      '#ne-cardnews .tips{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:22px}#ne-cardnews .tips div{background:#0f2442;border:1px solid #23466f;border-radius:14px;padding:14px}#ne-cardnews .tips b{display:block;color:#fff;margin-bottom:4px;font-size:15.5px}#ne-cardnews .tips p{margin:0;font-size:13.5px;line-height:1.6;color:#b9cde8}' +
      '#ne-cardnews .nt{margin:14px 0 0;font-size:12.5px;color:#8fb0d6;line-height:1.6}' +
      '@media(max-width:900px){#ne-cardnews .g{grid-template-columns:1fr}#ne-cardnews .tips{grid-template-columns:1fr}}@media(max-width:520px){#ne-cardnews .r2{grid-template-columns:1fr}}';
    D.head.appendChild(s);
  }
  function mount() {
    if ($('ne-cardnews')) return;
    var anchor = $('pipeline'); var host = anchor ? (anchor.closest('section') || anchor) : D.querySelector('main') || D.body;
    css();
    var sec = D.createElement('section'); sec.id = 'ne-cardnews'; sec.setAttribute('aria-labelledby', 'ne-cn-h');
    sec.innerHTML = '<div class="w"><p class="k">NEWS ENGINE · CARD NEWS FACTORY</p><h2 id="ne-cn-h">기사 한 편 → 인스타그램 카드뉴스 6장, 저작권 걱정 없이</h2>' +
      '<p class="ld">우리 매체 기사는 핵심 문장을 골라 바로 카드로 만들고, 다른 언론사 기사는 문장을 옮기지 않고 내 말로 정리한 사실과 우리 의견, 출처·원문 링크만 담습니다. 사진 대신 제목으로 그린 일러스트를 넣고, 마지막 장은 우리 매체로 데려오는 안내로 끝납니다. 모든 작업은 이 기기 안에서만 이뤄집니다.</p>' +
      '<div class="g"><form id="neCnForm" autocomplete="off">' +
      '<label for="neCnSrc">어떤 기사인가요?</label><select id="neCnSrc"><option value="own">우리 매체 기사 (데일리머니·경제투데이·국회일보)</option><option value="pr">배포 허락된 보도자료</option><option value="other">다른 언론사 기사</option></select>' +
      '<p class="warn">다른 언론사 기사는 제목·본문·사진을 그대로 옮기면 저작권 침해가 됩니다. 기사 문장을 붙여 넣지 말고, 확인한 사실을 내 말로 짧게 정리하고 우리 의견을 더해 주세요. 카드와 글에는 출처와 원문 링크가 자동으로 들어갑니다.</p>' +
      '<label for="neCnTitle">우리가 쓰는 제목</label><input id="neCnTitle" maxlength="80" placeholder="예: 금리 동결, 내 대출 이자는 어떻게 되나" required>' +
      '<label for="neCnHook">첫 장 훅 문구 (비우면 제목 사용)</label><input id="neCnHook" maxlength="60" placeholder="예: 금리 동결, 지금 갈아탈까 버틸까?">' +
      '<div class="only-own"><label for="neCnBody">기사 본문 (우리 매체 기사·보도자료)</label><textarea id="neCnBody" placeholder="기사 본문을 붙여 넣으면 숫자·변화가 담긴 핵심 문장 3개를 골라 카드로 만듭니다."></textarea></div>' +
      '<div class="only-other"><label for="neCnMemo">내 말로 정리한 핵심 사실 (문장 2~3개)</label><textarea id="neCnMemo" placeholder="예: 한국은행이 기준금리를 그대로 두었다. 시장은 내년 상반기 인하 가능성을 보고 있다."></textarea>' +
      '<div class="r2"><div><label for="neCnOutlet">원문 언론사</label><input id="neCnOutlet" maxlength="30" placeholder="예: ○○일보"></div><div><label for="neCnLink">원문 링크</label><input id="neCnLink" type="url" placeholder="https://"></div></div>' +
      '<label class="ck"><input type="checkbox" id="neCnOk"> 원문 문장·사진을 옮기지 않고 사실만 내 말로 썼습니다.</label></div>' +
      '<label for="neCnView">우리의 한마디 (의견 카드)</label><textarea id="neCnView" style="min-height:80px" placeholder="예: 갈아타기는 중도상환수수료부터 계산해 보세요."></textarea>' +
      '<div class="r2"><div><label for="neCnBrand">브랜드</label><select id="neCnBrand"><option>데일리머니</option><option>경제투데이</option><option>국회일보</option><option>NEWS ENGINE</option></select></div><div><label for="neCnTheme">색</label><select id="neCnTheme"><option value="navy">네이비</option><option value="red">레드</option><option value="light">밝은 색</option></select></div></div>' +
      '<div class="bt"><button type="submit">카드뉴스 만들기</button><button type="button" class="g2" id="neCnAll">6장 모두 내려받기</button></div>' +
      '<p class="nt">카드는 인스타그램 세로형(1080×1350, 4:5) PNG입니다. 광고·협찬 글이면 ‘유료 광고 포함’ 표시를 꼭 붙이세요. 기사 내용은 투자 권유가 아닙니다.</p></form>' +
      '<div><div class="pv" id="neCnPv" role="group" aria-label="카드뉴스 미리보기"><div class="empty">왼쪽에 제목과 내용을 넣고 ‘카드뉴스 만들기’를 누르면 여기에 6장이 나옵니다.</div></div>' +
      '<div class="cap"><label for="neCnCap">함께 올릴 글 (캡션·해시태그)</label><textarea id="neCnCap" readonly placeholder="카드를 만들면 올릴 글이 자동으로 채워집니다."></textarea><div class="bt"><button type="button" class="g2" id="neCnCopy">글 복사</button></div></div></div></div>' +
      '<div class="tips"><div><b>첫 장에서 멈추게</b><p>스크롤을 멈추는 건 첫 장의 질문형 훅입니다. 제목보다 짧고 궁금하게 쓰세요.</p></div>' +
      '<div><b>한 장에 한 가지</b><p>숫자·변화가 담긴 핵심만 장마다 하나씩. 6장 안에서 끝까지 넘기게 만듭니다.</p></div>' +
      '<div><b>마지막 장은 우리 매체로</b><p>원문·자세한 기사를 데일리머니로 안내해 방문과 구독으로 이어지게 합니다.</p></div>' +
      '<div><b>정해진 시간에 꾸준히</b><p>매일 07·12·18시 같은 시간에 올리면 팔로워가 기다립니다.</p></div>' +
      '<div><b>남의 사진은 쓰지 않기</b><p>기사 사진·영상 캡처는 따로 보호되는 저작물입니다. 일러스트나 직접 찍은 사진만 씁니다.</p></div>' +
      '<div><b>수익은 우리 상품으로</b><p>팔로워가 모이면 협찬보다 우리 책·리포트·강의 안내가 오래갑니다. 광고 표시는 항상 붙입니다.</p></div></div></div>';
    host.parentNode.insertBefore(sec, host.nextSibling);

    var src = $('neCnSrc'), made = [];
    function mode() { sec.classList.toggle('other', src.value === 'other'); }
    src.addEventListener('change', mode); mode();
    function data() {
      var b = $('neCnBrand').value;
      return { src: src.value, title: $('neCnTitle').value.trim(), hook: $('neCnHook').value.trim(), body: $('neCnBody').value, memo: $('neCnMemo').value, view: $('neCnView').value.trim(),
        outlet: src.value === 'other' ? $('neCnOutlet').value.trim() : b, link: src.value === 'other' ? $('neCnLink').value.trim() : '', brand: b, theme: $('neCnTheme').value,
        site: b === '경제투데이' ? 'e-today.kr' : 'thedailymoney.com', viewer: b };
    }
    $('neCnForm').addEventListener('submit', function (e) {
      e.preventDefault(); var o = data();
      if (!o.title) { $('neCnTitle').focus(); return; }
      if (o.src === 'other') {
        if (!$('neCnOk').checked) { alertBox('원문 문장·사진을 옮기지 않았는지 확인란에 체크해 주세요.'); return; }
        if (!o.memo.trim() || !o.view) { alertBox('다른 언론사 기사는 내 말로 정리한 사실과 우리 의견이 모두 필요합니다.'); return; }
        if (!o.outlet) { $('neCnOutlet').focus(); return; }
      } else if (!o.body.trim()) { $('neCnBody').focus(); return; }
      var go = function () {
        made = slides(o);
        var pv = $('neCnPv'); pv.innerHTML = '';
        made.forEach(function (c, i) {
          var f = D.createElement('figure'); f.appendChild(c); c.setAttribute('role', 'img'); c.setAttribute('aria-label', (i + 1) + '번째 카드');
          var cap = D.createElement('figcaption'); cap.innerHTML = '<span>' + (i + 1) + ' / ' + made.length + '</span>';
          var b = D.createElement('button'); b.type = 'button'; b.className = 'g2'; b.textContent = 'PNG 저장'; b.addEventListener('click', function () { save(c, i); });
          cap.appendChild(b); f.appendChild(cap); pv.appendChild(f);
        });
        $('neCnCap').value = caption(o);
        pv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      };
      if (D.fonts && D.fonts.ready) D.fonts.ready.then(go); else go();
    });
    function alertBox(m) { var p = $('neCnPv'); p.innerHTML = '<div class="empty" role="alert">' + m + '</div>'; }
    function save(c, i) {
      var nm = ($('neCnTitle').value.trim() || '카드뉴스').replace(/[^0-9A-Za-z가-힣 _-]/g, '').slice(0, 30) + '_' + (i + 1) + '.png';
      c.toBlob(function (bl) { var a = D.createElement('a'); a.href = URL.createObjectURL(bl); a.download = nm; D.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500); }, 'image/png');
    }
    $('neCnAll').addEventListener('click', function () { if (!made.length) { alertBox('먼저 ‘카드뉴스 만들기’를 눌러 주세요.'); return; } made.forEach(function (c, i) { setTimeout(function () { save(c, i); }, i * 500); }); });
    $('neCnCopy').addEventListener('click', function () { var t = $('neCnCap'); if (!t.value) return; try { navigator.clipboard.writeText(t.value); } catch (e) { t.select(); D.execCommand('copy'); } this.textContent = '복사했습니다'; var b = this; setTimeout(function () { b.textContent = '글 복사'; }, 1600); });
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', mount); else mount();
})();
