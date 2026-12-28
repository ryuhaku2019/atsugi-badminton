// 只整理显示，不改数据。结果页：标题、连续空位提示、星期颜色；列表页：时间、格数、变化
// 语言：?lang=ja / ?lang=zh 优先，其次是上次选的，默认中文。页面原文是中文，日文在这里翻译
const LANG = (() => { const q = new URLSearchParams(location.search).get('lang'); let v = q; try { v ||= localStorage.getItem('lang'); if (q === 'ja' || q === 'zh') localStorage.setItem('lang', q); } catch {} return v === 'ja' ? 'ja' : 'zh'; })();
const JA = LANG === 'ja', T = (zh, ja) => JA ? ja : zh;
// 自动换成最新：手机会把旧页面存约10分钟。打开时和切回来时，到网站上看一眼有没有新的，有就自动刷新一次
(() => {
  const sig = d => [...d.querySelectorAll('script[src]')].map(s => s.getAttribute('src')).join() + '|' + ((d.querySelector('li a') || {}).getAttribute?.('href') || '') + '|' + (d.getElementById('data')?.textContent || ''), mine = sig(document), url = location.href.split('#')[0]; let last = 0;
  const look = async () => {
    if (Date.now() - last < 3e4 || !/^http/.test(url)) return; last = Date.now();
    try {
      const r = await fetch(url, { cache: 'no-store' }); if (!r.ok) return; const s = sig(new DOMParser().parseFromString(await r.text(), 'text/html'));
      if (s === mine || s[0] === '|' || sessionStorage.getItem('new') === url + s) return; sessionStorage.setItem('new', url + s); // 同一个新版只刷新一次，不会反复
      await fetch(url, { cache: 'reload' }); location.reload();
    } catch {}
  };
  look(); document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && look()); addEventListener('pageshow', e => e.persisted && look());
})();
const TITLE = T('厚木公民馆 羽毛球空位', '厚木 バドミントン空き情報');
const setTitle = h => { const s = document.createElement('span'), k = document.createElement('small'); s.className = 'ttl'; k.textContent = T('厚木公民馆', '厚木の公民館'); s.append(k, T('羽毛球空位', 'バドミントン空き情報')); h.textContent = ''; h.append(s); };
// 现在的日本时间
const NOW = new Date(Date.now() + 9 * 36e5), TODAY = NOW.toISOString().slice(0, 10), TOMORROW = new Date(+NOW + 864e5).toISOString().slice(0, 10), HOUR = NOW.getUTCHours();
const HALLS = '厚木北 厚木南 依知北 依知南 睦合北 睦合西 荻野 小鮎 南毛利 相川 緑ヶ丘 森の里 上荻野'.split(' ');
// 各馆的地址和电话。来源：厚木市「公民館」一览表（平成31年4月1日），区号046
const PLACE = Object.fromEntries(`厚木北|厚木市元町9-4|223-3147
厚木南|厚木市旭町2-4-18|228-0582
依知北|厚木市上依知1313-1|225-2563
依知南|厚木市下依知3-1-7|245-0436
睦合北|厚木市三田2735-1|241-1310
睦合西|厚木市及川667|243-5355
荻野|厚木市中荻野594-1|241-1030
小鮎|厚木市飯山南1-46-5|241-1265
南毛利|厚木市温水西1-17-1|248-4309
相川|厚木市下津古久703-2|228-3246
緑ヶ丘|厚木市緑ケ丘2-2-1|221-7556
森の里|厚木市森の里1-31-1|250-5262
上荻野|厚木市上荻野1925-1|242-5330|荻野公民館上荻野分館`.split('\n').map(l => { const [v, addr, tel, name] = l.split('|'); return [v, { addr, tel: '046-' + tel, name: name || v + '公民館' }]; }));
// 一天的排法。at = {馆: {小时: 是不是新空位}}。时间连着的馆排在最前面，每个小时都在同一个位置；其他按固定顺序排在后面
function lay(at, mine = []) {
  const hs = [...new Set([...Object.values(at).flatMap(o => Object.keys(o).map(Number)), ...mine.flatMap(b => Array.from({ length: b.e - b.s }, (_, i) => b.s + i))])].sort((a, b) => a - b), row = Object.fromEntries(hs.map(h => [h, []])), runs = [], ix = v => (HALLS.indexOf(v) + 99) % 99;
  mine.forEach(b => { let c = 0; for (let x = b.s; x < b.e; x++) if (row[x][c]) { c++; x = b.s - 1; } for (let x = b.s; x < b.e; x++) row[x][c] = { v: b.v, me: 1, a: x === b.s, z: x === b.e - 1 }; });
  for (const v in at) for (const h of hs) { if (!(h in at[v]) || h - 1 in at[v] || !(h + 1 in at[v])) continue; let e = h; while (e in at[v]) e++; runs.push([h, e, v]); }
  runs.sort((a, b) => a[0] - b[0] || b[1] - a[1] || ix(a[2]) - ix(b[2])).forEach(([h, e, v]) => { let c = 0; for (let x = h; x < e; x++) if (row[x][c]) { c++; x = h - 1; } for (let x = h; x < e; x++) row[x][c] = { v, run: 1, a: x === h, z: x === e - 1, n: at[v][x] }; });
  for (const h of hs) Object.keys(at).filter(v => h in at[v] && !row[h].some(k => k && k.v === v)).sort((a, b) => ix(a) - ix(b)).forEach(v => { let c = 0; while (row[h][c]) c++; row[h][c] = { v, n: at[v][h] }; });
  return hs.map(h => [h, row[h]]);
}
const md = iso => `${+iso.slice(5, 7)}/${+iso.slice(8)}`;
// 备注里的新增/减少。那次查询时已经开始的场地是时间过了才消失的，不算减少（past = 这样的格数）
const changes = (body, iso, min) => { const past = []; const list = body.split('；').map(s => s.match(/^(?:比上次)?(新增|多|减少|少)(\d+)格：?(.*)$/)).filter(Boolean).map(x => { const up = /新增|多/.test(x[1]); let a = x[3].split('、'), n = +x[2]; if (!up) { const b = a.filter(z => { const q = z.match(/^(\D+)(\d+\/\d+) (\d+):00-/), o = q && q[2] === md(iso) && q[3] * 60 <= min; if (o) past.push([q[1], +q[3], z]); return !o; }); n -= a.length - b.length; a = b; } return { up, n, t: a.join('、') }; }).filter(x => x.n > 0); return { list, past }; };
// 相邻的小时合并：緑ヶ丘1/10 9:00-10:00、緑ヶ丘1/10 10:00-11:00 → 緑ヶ丘 1/10 9:00–11:00；单独1小时只写开始时间
const merge = (t, now) => { const o = []; t.replace(/回来了|没了/g, '').split('、').forEach(x => { const m = x.match(/^(\D+)(\d+\/\d+) (\d+):00-(\d+):00$/), q = o.at(-1); if (m && q && q.v === m[1] && q.d === m[2] && q.e === +m[3]) q.e = +m[4]; else o.push(m ? { v: m[1], d: m[2], b: +m[3], e: +m[4] } : { raw: x }); }); const p = h => String(h).padStart(2, 0) + ':00'; return o.map(q => q.raw ? [q.raw] : [q.v, now && q.d === md(TODAY) ? T('今天', '今日') : q.d, `${p(q.b)}-${p(q.e)}`]); };
// 新增/减少：标签、场馆、日期、时间，各列对齐
function segs(m, list, now, past = []) {
  const el = (t, c, x) => { const n = document.createElement(t); n.className = c; if (x != null) n.textContent = x; return n; }; m.classList.add('segs');
  const add = (c, x, text) => { const g = el('span', 'seg ' + c); g.append(el('span', c, x)); merge(text, now).forEach(z => z.forEach((s, i) => g.append(el('span', i ? 'c' + i : z.length > 1 ? 'c0' : 'c0 raw', s)))); m.append(g); };
  list.forEach(x => add(x.up ? 'up' : 'dn', T(`${x.up ? '新增' : '减少'}${x.n}格`, `${x.n}枠${x.up ? '増' : '減'}`), x.t));
  if (past.length) add('pa', T(`过时${past.length}格`, `${past.length}枠経過`), past.map(p => p[2]).join('、'));
}
const TESTING = '9999'; // 还在测试中。测试结束时改成结束日期，例如 '20270104'：这天以前的记录仍显示「测试中」
// 重要日期（日本时间）。抽签：使用月3个月前的1日～月底申请，2个月前的1日抽签，当月月底前本予約；2个月前的2日9:00起先到先得
function keyDates(now = Date.now()) {
  const j = new Date(now + 9 * 36e5), y = j.getUTCFullYear(), m = j.getUTCMonth(), w = d => '日月火水木金土'[d.getUTCDay()], f = d => `${d.getUTCMonth() + 1}/${d.getUTCDate()}（${w(d)}）`, D = (a, b) => new Date(Date.UTC(y, m + a, b)), mon = a => D(a, 1).getUTCMonth() + 1;
  const n = j.getUTCDate() === 1 || (j.getUTCDate() === 2 && j.getUTCHours() < 9) ? 0 : 1;
  return { end: f(D(1, 0)), apply: mon(3), confirm: mon(2), draw: f(D(n, 1)), open: { date: f(D(n, 2)), use: mon(n + 2) } };
}
(() => {
  const page = document.body.dataset.page, stats = page === 'stats', guide = page === 'guide', log = page === 'log', pair = page === 'pair', sub = stats || guide || log || pair, week = /\/week\//.test(location.pathname), file = location.pathname.split('/').pop().replace(/^index\.html$/, '');
  const $ = (s, e = document) => [...e.querySelectorAll(s)], el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const wk = d => '日月火水木金土'[new Date(d + 'T00:00').getDay()];
  const table = document.querySelector('table');
  // 来源标签：Claude 定时 / Claude 手动 / Muse 定时 / Muse 手动（写着「定时」的才是定时，没写的都是手动），后面加「测试」。定时在页面上显示成「自动」，数据里还是写「定时」。没有署名的是 muse 早期的记录
  const who = (by, day) => {
    const c = /Claude/.test(by), auto = /定时/.test(by), w = el('span', 'who'); const s = el('span', c ? (auto ? 'src ca' : 'src cm') : 'src mu'); s.append(el('span', '', c ? 'Claude' : 'Muse'), ' ', el('span', '', auto ? T('自动', '自動') : T('手动', '手動'))); w.append(s);
    return w;
  };
  // 去官方系统预约。只能打开首页，馆和日期要自己选
  const book = x => { const a = el('a', 'book', x); a.href = 'https://www.shisetsu.net/yoyaku/'; a.target = '_blank'; a.rel = 'noopener'; return a; };
  // 各馆的外观简图，在 pic/ 里，换了图要把下面的 ?v= 加1，照官网照片和街景画的（比例是大概的）
  const PIC = '厚木北 厚木南 依知北 依知南 睦合北 睦合西 小鮎 荻野 上荻野 南毛利 相川 緑ヶ丘 森の里'.split(' ');
  const pic = v => { if (!PIC.includes(v)) return ''; const i = el('img', 'pic'); i.src = `${week || sub ? '../' : ''}pic/${encodeURIComponent(v)}.svg?v=2`; i.alt = T(`${v}公民馆外观简图`, `${v}公民館の外観イラスト`); i.width = 320; i.height = 150; return i; };
  // 官方系统没有每个馆自己的网址，但搜索框里贴「馆名 体育室 日期 开始 结束」就直接出那天那段时间的情况（几段空位时，用最早的开始和最晚的结束；2026-12-28 试过能用）。所以：点了先复制这几个字，再打开官网
  const copy = (x, box) => { const i = el('textarea'); i.value = x; i.readOnly = true; i.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px'; box.append(i); i.select(); i.setSelectionRange(0, 99); try { document.execCommand('copy'); } catch {} i.remove(); try { navigator.clipboard?.writeText(x).catch(() => {}); } catch {} };
  const goto = (x, label, box) => { x = x.replace('荻野公民館上荻野分館', '上荻野分館').replace('南毛利公民館 体育室', '南毛利公民館 多目的ホール'); /* 官网上的名字（2026-12-27 查过13馆，只有南毛利不叫体育室） */  const a = book(label), w = el('div', 'how'), o = el('ol'); a.addEventListener('click', () => { copy(x, box); a.textContent = T('已复制，到官网粘贴', 'コピー済み：公式サイトで貼り付け'); }); w.append(el('b', '', T('会自动复制这几个字：', '自動でコピーされる文字：')), el('code', '', x), o); [T('点按钮，打开官网', 'ボタンを押して公式サイトを開く'), T('在搜索框里长按，选「粘贴」', '検索欄を長押しして「ペースト」'), T('点右边的放大镜，就是现在的实际情况', '右の虫めがねを押すと、今の状況が出ます')].forEach(s => o.append(el('li', '', s))); return [a, w]; };
  if (week) document.body.classList.add('week');
  document.body.classList.add('sm');
  document.documentElement.lang = T('zh-CN', 'ja'); if (JA) document.body.classList.add('ja');
  const link = u => JA ? u + (u.includes('?') ? '&' : '?') + 'lang=ja' : u;
  // 语言按钮
  const lg = el('a', 'lang', T('日本語', '中文')); const lq = new URLSearchParams(location.search); lq.set('lang', T('ja', 'zh')); lg.href = '?' + lq; lg.lang = T('ja', 'zh-CN'); lg.hreflang = lg.lang;
  document.querySelector('h1').before(lg);
  if (!table) { setTitle(document.querySelector('h1')); document.title = TITLE; }
  // 页尾说明：每一页都一样，在最下面
  const box = document.querySelector('.info'); if (box) box.remove();
  // 自动更新的时间。改了定时任务的时间，这里和 tools/index.py 都要改
  const AUTO = [['Claude', 'ca', ['09:25', '21:25']], ['Muse', 'mu', ['10:40', '11:35', '12:55', '14:10', '15:55', '17:10', '18:55', '20:10']]];
  const A = (t, u) => { const n = el('a', '', t); n.href = u; return n; }, about = el('footer', 'about'), ft = (h, ...v) => { const p = el('p'), s = el('span'); s.append(...v); p.append(el('b', '', h), s); about.append(p); }, up = week || sub ? '../' : '';
  ft(T('自动更新', '自動更新'), ...AUTO.map(([n, c, t]) => { const r = el('span', 'at'); r.append(el('span', 'src ' + c, n), ...t.map(x => el('span', '', x))); return r; }), T('每天，前后差几分钟', '毎日。数分前後します'));
  if (!table && !sub) { const k = keyDates().open; ft(T('下次开放', '次の受付'), A(`${k.date} 9:00`, link(up + 'guide/')), T(`，${k.use}月的场地`, `、${k.use}月分`)); }
  ft(T('注意', 'ご注意'), T('由 AI 自动生成，可能有误，请以', 'AIによる自動作成のため、誤りがある場合があります。正しい情報は'), A(T('官方系统', '公式システム'), 'https://www.shisetsu.net/yoyaku/'), T('为准', 'でご確認ください'));
  ft(T('关于本站', '当サイト'), T('本站为个人制作，仅限个人学习和内部交流使用。如用于其他用途，由使用者自行负责。', '個人が制作したサイトです。個人の学習および内部での情報共有に限りご利用ください。それ以外の目的で利用される場合は、ご自身の責任でお願いします。'));
  document.body.append(about);
  // 2个月 / 1周 切换
  const tabs = el('nav', 'tabs'), tab = (x, on, href) => { const a = el(on ? 'b' : 'a', '', x); if (on) a.setAttribute('aria-current', 'page'); else a.href = link(href); tabs.append(a); };
  tab(T('2个月', '2か月'), !week && !sub, '../' + file); tab(T('1周', '1週間'), week, (sub ? '../' : '') + 'week/' + file); tab(T('分组', '組分け'), pair, (week || sub ? '../' : '') + 'pair/'); tab(T('分析', '分析'), stats, (week || sub ? '../' : '') + 'stats/'); tab(T('利用规则', '利用ルール'), guide, (week || sub ? '../' : '') + 'guide/');
  if (pair) { if (TESTING > TODAY.replace(/-/g, '')) document.querySelector('.ttl small').append(el('span', 'test', T('内部测试中', '内部テスト中'))); }
  if (sub && !log) { document.querySelector('h1').after(tabs); return; }
  document.querySelector('h1').after(tabs);
  // 备注翻译：与上次相同 / 比上次新增N格：… / 这一周没有开馆的土日祝
  const noteJa = t => t.split(/[；，]/).map(s => { const x = s.match(/^(?:比上次)?(新增|多|减少|少)(\d+)格：?(.*)$/); return x ? `前回より${x[2]}枠${/新增|多/.test(x[1]) ? '増' : '減'}：${x[3].replace(/回来了|没了/g, '')}` : wordJa(s); }).join('、');
  const wordJa = s => ({ '与上次相同': '前回と同じ', '这一周没有开馆的土日祝': 'この1週間に開館日の土日祝はありません' })[s] || s;
  if (table) {
    const h1 = document.querySelector('h1'), m = h1.textContent.match(/^(.*?)\s+(\d{4}-\d\d-\d\d)\s+(\S+)$/);
    // 标题下面一行：日期、查询时间、来源、PDF 和返回
    const bar = el('div', 'sb');
    if (m) {
      setTitle(h1); h1.after(bar); if (m[2].replace(/-/g, '') < TESTING) h1.querySelector('small').append(el('span', 'test', T('内部测试中', '内部テスト中')));
      const w = el('p', 'when', `${+m[2].slice(5, 7)}/${+m[2].slice(8)}（${wk(m[2])}）`), e = new Date(m[2] + 'T00:00'), s = who((document.body.textContent.match(/by (Claude|muse)( 定时)?/i) || [''])[0], ''); e.setDate(e.getDate() + 6);
      w.append(el('small', '', m[3].replace('-', '–'))); if (week) s.append(el('span', '', `${T('期间', '期間')} ${+m[2].slice(5, 7)}/${+m[2].slice(8)}–${e.getMonth() + 1}/${e.getDate()}`)); bar.append(w, s); document.title = `${m[2]} ${m[3]} ${TITLE}`;
    }
    tabs.remove(); // 空位表页面不放切换，用「返回列表」回去
    const nav = $('p').find(p => p.querySelector('a[href="./"]'));
    if (nav) { nav.className = 'nav'; [...nav.childNodes].forEach(n => n.nodeType === 3 && n.remove()); const [d, b] = nav.children; if (JA) d.href = d.getAttribute('href').replace(/\.pdf$/, '_ja.pdf'); b.textContent = T('返回', '戻る'); b.href = link('./'); nav.prepend(book(T('预约', '予約'))); bar.append(nav); }
    const wrap = table.parentElement; if (wrap.tagName === 'DIV') { wrap.className = 'wrap'; wrap.tabIndex = 0; }
    const rows = [...table.rows]; rows[0].cells[0].textContent = T('时间段', '時間帯'); const days = [...rows[0].cells].map(c => c.textContent);
    [...rows[0].cells].forEach((c, i) => i && c.classList.add(/土$/.test(days[i]) ? 'sat' : 'sun'));
    const at = {};
    rows.slice(1).forEach(r => { const h = parseInt(r.cells[0].textContent); [...r.cells].slice(1).forEach((c, i) => c.innerHTML.split(/<br\s*\/?>/i).filter(s => s.trim()).forEach(s => { const t = el('i'); t.innerHTML = s; const x = t.textContent.trim(); ((at[days[i + 1]] ??= {})[x.replace(/\s*新$/, '')] ??= {})[h] = /新$/.test(x) || /b8ebad/i.test(s); })); });
    // 「过」：今天开始时间已到的。生成时就不算空位了（tools/report.py），这里从更新记录补回来写「过」
    const td = m ? days.findIndex(d => d.slice(0, -1) === md(m[2])) : -1;
    const passed = (v, h, off) => { const r = rows[h - 8]; if (!r) return; const c = r.cells[td]; if ([...c.children].some(x => x.dataset.v === v)) return; const o = el('span', 'c p' + (off ? ' off' : ''), v); o.dataset.v = v; o.append(el('sup', '', T('过', '過'))); c.append(o); c.classList.add('pt'); r.className = ''; };
    const L = Object.fromEntries(Object.entries(at).map(([d, o]) => [d, Object.fromEntries(lay(o))]));
    rows.slice(1).forEach(r => { const h = parseInt(r.cells[0].textContent); let any = false; [...r.cells].slice(1).forEach((c, i) => { c.textContent = ''; ((L[days[i + 1]] || {})[h] || []).filter(Boolean).forEach(k => { any = true; const o = el('span', 'c' + (k.run ? ' y' : '') + (k.n ? ' g' : ''), k.v); if (k.n) o.append(el('sup', '', '新')); c.append(o); }); }); if (!any) r.className = 'none'; });
    // 今天早些时候过了时间的，从当天的更新记录里补回来
    if (td > 0) fetch('./').then(r => r.ok ? r.text() : '').then(x => { const now = m[3].split('-').pop(), off = []; new DOMParser().parseFromString(x, 'text/html').querySelectorAll('li').forEach(li => { const a = li.querySelector('a'), k = a && a.getAttribute('href').match(/(\d{4})(\d\d)(\d\d)-(\d\d)(\d\d)\d*\.html$/); if (!k || `${k[1]}-${k[2]}-${k[3]}` !== m[2] || `${k[4]}:${k[5]}` > now) return; changes(li.textContent.replace(a.textContent, '').trim().replace(/^\(\s*备注[:：]?/, '').replace(/，?by .*$/, '').replace(/^\d+格，?/, ''), m[2], k[4] * 60 + +k[5]).past.forEach(g => off.push(g)); }); off.sort((a, b) => HALLS.indexOf(a[0]) - HALLS.indexOf(b[0])).forEach(([v, h]) => passed(v, h, 1)); }).catch(() => {});
    // 表头和时间写短一点，手机上一屏能看完9点到22点
    rows.forEach((r, k) => { if (k) r.cells[0].textContent = `${parseInt(r.cells[0].textContent)}:00`; else [...r.cells].forEach((c, i) => { if (i) { c.textContent = days[i].slice(0, -1); c.append(el('small', '', days[i].slice(-1))); } else c.textContent = T('时间', '時間'); }); });
    const long = [], fresh = [];
    for (const d of days.slice(1)) for (const [v, hs] of Object.entries(at[d] || {})) for (let h = 9; h < 22; h++) {
      if (!(h in hs)) continue; let e = h, n = false; while (e in hs) { if (hs[e]) n = true; e++; }
      const s = `${d} ${v} ${h}:00–${e}:00`; if (e - h > 1) long.push(s); if (n) fresh.push(s); h = e;
    }
    // 点馆名 → 看官网那天的实际情况。名字很小，点到格子里就算，取最近的那个
    const dlg = el('dialog', 'sheet'); document.body.append(dlg); dlg.onclick = e => { if (e.target === dlg) dlg.close(); };
    const live = (v, d) => {
      const P = PLACE[v]; if (!P) return; const D = d.slice(0, -1), box = el('div', 'in'), x = el('button', 'x', '×'), h = el('h2', '', v), hs = Object.keys(at[d]?.[v] || {}).map(Number), R = []; for (let k = 9; k < 22; k++) if (hs.includes(k)) { let e = k; while (hs.includes(e)) e++; R.push(`${k}:00–${e}:00`); k = e; }
      x.type = 'button'; x.setAttribute('aria-label', T('关闭', '閉じる')); x.onclick = () => dlg.close(); h.append(el('small', '', `${D}（${d.slice(-1)}）`)); h.id = 'lv'; dlg.setAttribute('aria-labelledby', 'lv');
      const [a, w] = goto(`${P.name} 体育室 ${D}${hs.length ? ` ${Math.min(...hs)}:00 ${Math.max(...hs) + 1}:00` : ''}`, T('去官网看实际情况', '公式サイトで今の状況を見る'), box), bt = el('div', 'bt'); bt.append(a);
      box.append(x, h, pic(v), el('p', 'rec', T('这次查到的空位：', 'この回の空き：') + (R.join('、') || T('没有（已过时间）', 'なし（時間経過）'))), bt, w); dlg.textContent = ''; dlg.append(box); dlg.showModal();
    };
    table.classList.add('tap'); table.addEventListener('click', e => { const c = e.target.closest('td'); if (!c || !c.cellIndex) return; const s = [...c.querySelectorAll('.c')]; if (!s.length) return; const n = s.map(o => { const b = o.getBoundingClientRect(); return [Math.abs((b.top + b.bottom) / 2 - e.clientY), o]; }).sort((p, q) => p[0] - q[0])[0][1]; live(n.dataset.v || n.firstChild.textContent, days[c.cellIndex]); });
    table.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('.c')) live(e.target.dataset.v || e.target.firstChild.textContent, days[e.target.closest('td').cellIndex]); });
    table.querySelectorAll('td .c').forEach(o => { o.tabIndex = 0; o.setAttribute('role', 'button'); });
    const tip = el('p', 'tip'); tip.append(el('b', '', T('点馆名，看官网的实际情况', '館名を押すと、公式サイトの今の状況を確認できます')), el('span', '', T('馆名、日期和时间会自动复制，到官网的搜索框里粘贴，再点放大镜', '館名・日付・時間は自動でコピーされます。公式サイトの検索欄に貼り付けて、虫めがねを押してください'))); wrap.before(tip);
    const strip = (t, a, k) => { if (!a.length) return; const p = el('div', 'pick'); p.append(el('b', '', t)); a.forEach(s => p.append(el('span', k, s))); wrap.before(p); };
    strip(T('新空位', '新しい空き'), fresh, 'g'); strip(T('连续2小时以上', '2時間以上の連続空き'), long, 'y');
    let p = wrap.nextElementSibling; if (p && p.tagName === 'P') p.classList.add('note');
    if (!$('h3')[0]) (p && p.tagName === 'P' ? p : wrap).after(el('h3'), el('p')); // 早期的记录没有说明
    const l = $('h3')[0]; if (l && l.nextElementSibling) l.nextElementSibling.classList.add('legend');
    if (l && l.nextElementSibling) {
      l.textContent = T('标记说明', '印の見方'); const g = l.nextElementSibling, pt = (g.textContent.match(/上一次查询：([\d: -]+)/) || [])[1]; g.textContent = '';
      [['y', T('连续2小时以上：同一个馆时间连着的空位，排在最前面。', '2時間以上の連続：同じ館で続けて空いている枠。先頭に並べています。')], ['g', T(`新空位：上一次没有，这一次变成有空。${pt ? `（上一次查询：${pt.trim()}）` : ''}`, `新しい空き：前回は空いておらず、今回空いた枠です。${pt ? `（前回の確認：${pt.trim()}）` : ''}`)], ['p', T('过时空位：今天已经到了开始时间的空位。', '時間経過：今日、すでに開始時刻を過ぎた枠。')], ['', T('没有标记：上一次就有的单独1小时空位。被订走的会直接从表里消失。', '印なし：前回から空いている1時間だけの枠。予約が入った枠は表から消えます。')]].forEach(([c, x]) => { const q = el('span', 'k'); if (c) { const o = el('span', 'c ' + c, T('馆名', '館名')); if (c !== 'y') o.append(el('sup', '', c === 'g' ? '新' : T('过', '過'))); q.append(o); } else q.textContent = '—'; const r = el('span', 'lr'); r.append(q, el('span', '', x)); g.append(r); });
    }
    if (p && p.tagName === 'P' && m) {
      const x = p.textContent.match(/^(\d+)格(?:，(.*?))?。(by .*?。)?/s), [hh, mm] = m[3].split('-').pop().split(':');
      if (x) { const C = changes(x[2] || '', m[2], hh * 60 + +mm), rest = C.list.length || C.past.length ? '' : x[2] ? (JA ? noteJa(x[2]) : x[2]) : '';
// 第一行：多少格；下面：变动的内容。来源已经写在上面，这里不写（原文里还有，网页靠它判断来源）
        p.textContent = T(`${x[1]}格`, `空き${x[1]}枠`); const s = el('div', 'chg'); if (C.list.length || C.past.length) segs(s, C.list, m[2] === TODAY, C.past); else s.textContent = rest; if (s.textContent) p.after(s); }
    }
    return;
  }
  const day = iso => iso === TODAY ? T('今天', '今日') : iso === TOMORROW ? T('明天', '明日') : iso === YESTERDAY ? T('昨天', '昨日') : '', YESTERDAY = new Date(+NOW - 864e5).toISOString().slice(0, 10);
  const p2 = n => String(n).padStart(2, 0);
  const sum = (a, b) => { const m = el('span', 'm sum'); m.append(el('span', '', a), el('span', '', b)); return m; };
  // 读一天的记录，整理成一行一行。base = 记录所在的文件夹
  const readDay = (dt, base = '') => {
    let iso = '', cnt = 0, lastT = '', first;
    [...dt.querySelectorAll('li')].forEach(li => {
      const a = li.querySelector('a'), k = a && a.getAttribute('href').match(/(\d{4})(\d\d)(\d\d)-(\d\d)(\d\d)\d*\.html$/); if (!k) return;
      const raw = li.textContent.replace(a.textContent, '').trim().replace(/^\(\s*备注[:：]?/, '').replace(/\)$/, ''), by = (raw.match(/by [^，]+/) || [''])[0];
      let body = raw.replace(/，?by .*$/, ''); const q = parseInt(body) || 0; body = body.replace(/^\d+格，?/, '');
      const m = el('span', 'm'); iso = `${k[1]}-${k[2]}-${k[3]}`;
      const C = changes(body, iso, +k[4] * 60 + +k[5]);
      if (C.list.length || C.past.length) segs(m, C.list, iso === TODAY, C.past);
      else if (!C.list.length) m.append(body.split('；').filter(Boolean).map(s => JA ? s.split('，').map(wordJa).join('、') : s).join(' '));
      const time = `${k[4]}:${k[5]}`; if (!m.textContent) m.textContent = T('首次查询', '初回の確認') + (q ? T(`，${q}格`, `、${q}枠`) : ''); cnt++; lastT ||= time;
      first ||= { href: a.getAttribute('href'), q, iso, time, body };
      a.title = a.textContent; a.textContent = time; a.href = link(base + a.getAttribute('href')); li.textContent = ''; li.className = 'row'; li.append(a, m, who(by, k[1] + k[2] + k[3]));
    });
    const li = [...dt.querySelectorAll('li')]; return { dt, li, iso, cnt, lastT, first, firstT: li.length ? li.at(-1).querySelector('a').textContent : '', s: dt.querySelector('summary') };
  };
  // 更早的更新记录（log/）：从列表页读出前天以前的记录，以天为单位折叠。今天和昨天在主页面
  if (log) {
    tabs.remove(); const wq = new URLSearchParams(location.search).has('week'), base = wq ? '../week/' : '../', main = document.querySelector('main'), bar = el('div', 'sb'), h = el('p', 'when', T('更早的更新记录', '以前の更新履歴')), info = el('span', 'who'), nav = el('p', 'nav'), ex = el('button', '', T('全部展开', 'すべて開く')), bk = el('a', '', T('返回', '戻る'));
    if (wq) h.append(el('small', '', T('1周', '1週間'))); ex.type = 'button'; bk.href = link(base); nav.append(ex, bk); bar.append(h, info, nav); document.querySelector('h1').after(bar); if (TESTING > TODAY.replace(/-/g, '')) document.querySelector('.ttl small').append(el('span', 'test', T('内部测试中', '内部テスト中')));
    fetch(base, { cache: 'no-store' }).then(r => r.ok ? r.text() : Promise.reject()).then(x => {
      const D = [...new DOMParser().parseFromString(x, 'text/html').querySelectorAll('details')].map(dt => readDay(dt, base)).filter(d => d.iso && d.iso < YESTERDAY), box = el('section', 'logs all');
      D.forEach(d => { d.dt.open = false; d.s.textContent = ''; d.s.append(el('b', '', `${md(d.iso)}（${wk(d.iso)}）`), sum(T(`总计${p2(d.cnt)}次`, `計${p2(d.cnt)}回`), `${d.firstT}–${d.lastT}`)); box.append(d.dt); });
      if (!D.length) { ex.remove(); main.append(el('p', 'nil', T('还没有更早的记录。今天和昨天的在主页面，过了0点，前天的会移到这里', 'まだありません。今日と昨日の履歴はトップページにあり、0時を過ぎると一昨日の分がここに移ります'))); return; }
      info.textContent = T(`共${D.length}天，${D.reduce((s, d) => s + d.cnt, 0)}次`, `${D.length}日間、${D.reduce((s, d) => s + d.cnt, 0)}回`); main.append(box);
      const set = () => { const all = D.every(d => d.dt.open); ex.textContent = all ? T('全部收起', 'すべて閉じる') : T('全部展开', 'すべて開く'); return all; }; ex.onclick = () => { const o = !set(); D.forEach(d => { d.dt.open = o; }); set(); }; D.forEach(d => d.dt.addEventListener('toggle', set)); set();
    }).catch(() => main.append(el('p', 'nil', T('没有读出来，请刷新一次', '読み込めませんでした。再読み込みしてください'))));
    return;
  }
  // 列表页：最近的空位、之后的日子、更新记录
  document.body.classList.add('list');
  const logs = el('section', 'logs'); logs.append(el('h2', '', T('更新记录', '更新履歴')));
  const D = $('details').map(dt => readDay(dt)).filter(d => d.iso), first = D[0] && D[0].first, tail = d => T(`最早 ${d.firstT}`, `最初 ${d.firstT}`), total = d => sum(T(`总计${p2(d.cnt)}次`, `計${p2(d.cnt)}回`), T(`最后 ${d.lastT}`, `最終 ${d.lastT}`));
  // 今天：最新2条直接显示，其余收进「今天」；昨天收成一行；前天以前的在「更早」那一页（log/），这一行一直显示
  D.forEach(d => {
    d.dt.remove(); d.dt.open = false; if (d.iso < YESTERDAY) return;
    let m = total(d); if (d.iso === TODAY) { const ul = el('ul'); ul.append(...d.li.slice(0, 2)); logs.append(ul); const n = d.li.length - 2; if (n < 1) return; m = sum(T(`其余${p2(n)}次`, `ほか${p2(n)}回`), tail(d)); }
    d.s.textContent = ''; d.s.append(el('b', day(d.iso) ? '' : 'md', day(d.iso) || md(d.iso)), m); logs.append(d.dt);
  });
  const O = D.filter(d => d.iso < YESTERDAY);
  if (D.length) { const o = el('a', 'older'); o.href = link(up + 'log/' + (week ? '?week=1' : '')); o.append(el('b', '', T('更早', '以前')), sum(T(`总计${p2(O.length)}天`, `計${p2(O.length)}日`), O.length ? T(`最早 ${md(O.at(-1).iso)}`, `最初 ${md(O.at(-1).iso)}`) : T('还没有记录', 'まだありません'))); logs.append(o); }
  if (!first) { about.before(logs); return; }
  // 总格数＝按钮，打开最新的空位表
  // 按钮中间的简报。第一行：新增连续时段 > 新增几格 > 减少几格 > 与上次相同；第二行：在哪里，或现在有几处连续时段
  const brief = el('span', 'news'), CH = changes(first.body, first.iso, first.time.split(':').reduce((h, m) => h * 60 + +m, 0)), chg = CH.list, inc = chg.find(x => x.up), dec = chg.find(x => !x.up);
  const cell = x => T(`${x.up ? '新增' : '减少'}${x.n}格`, `${x.n}枠${x.up ? '増' : '減'}`);
  const over = T(`过时${CH.past.length}格`, `${CH.past.length}枠経過`);
  const say = D => {
    const R = []; (D || []).forEach(d => Object.entries(d.at).forEach(([v, o]) => { for (let h = 9; h < 22; h++) { if (!(h in o)) continue; let e = h, n = false; while (e in o) { if (o[e]) n = true; e++; } R.push({ d, v, h, e, n, long: e - h > 1 }); h = e; } }));
    const L = R.filter(r => r.long), nl = inc ? L.filter(r => r.n) : [], ns = inc ? R.filter(r => r.n) : [];
    const at = (r, k) => `${r.v} ${r.d.iso === TODAY ? day(TODAY) : md(r.d.iso)} ${r.long ? `${r.h}–${r.e}` : r.h}${T('点', '時')}${k > 1 ? T(' 等', ' 他') : ''}`;
    const b = nl.length ? T(`新增连续${nl[0].e - nl[0].h}小时`, `新しい連続${nl[0].e - nl[0].h}時間`) : inc ? cell(inc) + (dec ? ' ' + cell(dec) : '') : dec ? cell(dec) : CH.past.length ? over : /与上次相同/.test(first.body) ? T('与上次相同', '前回と同じ') : T('最新结果', '最新の結果');
    brief.textContent = ''; brief.append(el('b', nl.length || inc ? 'new' : '', b));
    if (D) brief.append(el('small', '', nl.length ? at(nl[0], nl.length) : ns.length ? at(ns[0], ns.length) : L.length ? T(`连续时段 ${L.length}处`, `連続枠 ${L.length}件`) : T('没有连续时段', '連続枠なし')));
    if (CH.past.length && chg.length) brief.append(el('small', 'pa', over));
  };
  say();
  const go = el('a', 'go'), u = el('span', 'u', T('格空位', '枠の空き')); go.href = link(first.href); u.append(el('small', '', first.iso === TODAY ? `${first.time} 更新` : `${day(first.iso) || md(first.iso)} ${first.time}`)); go.append(el('b', 'num', first.q), u, brief, el('span', 'see', T('查看', '見る')));
  if (TESTING > first.iso.replace(/-/g, '')) document.querySelector('.ttl small').append(el('span', 'test', T('内部测试中', '内部テスト中')));
  const cols = el('div', 'cols'), days = el('div', 'days'), side = el('div', 'side'); side.append(logs); cols.append(days, side); tabs.after(go, cols);
  // 数据太旧时提醒：超过4小时没有更新。夜里（0:00～9:50）本来就不更新，超过13小时才提醒
  const old = el('p', 'old'); old.setAttribute('role', 'status'); const stale = () => {
    if (new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10) !== TODAY) { location.reload(); return; } // 一直开着，过了0点就换成新的一天
    const h = (Date.now() - new Date(`${first.iso}T${first.time}:00+09:00`)) / 36e5, j = new Date(Date.now() + 9 * 36e5), m = j.getUTCHours() * 60 + j.getUTCMinutes();
    if (!(h > 4 && (m >= 590 || h > 13))) { old.remove(); return; }
    const n = Math.floor(h), d = Math.floor(h / 24); old.textContent = d ? T(`已经${d}天没有更新，空位可能变了`, `${d}日以上更新なし。空きが変わっているかも`) : T(`已经${n}小时没有更新，空位可能变了`, `${n}時間更新なし。空きが変わっているかも`); go.after(old);
  };
  stale(); document.addEventListener('visibilitychange', stale); setInterval(stale, 6e4);
  // 点馆名：从下面弹出这个馆的地址、电话、地图和最近的空位
  let live = [], now0 = null;
  const sheet = el('dialog', 'sheet'); document.body.append(sheet); sheet.onclick = e => { if (e.target === sheet) sheet.close(); };
  // iso 是点的那一天：复制到官网的文字带上日期和时间。空位和已预约都算，用最早的开始和最晚的结束
  const card = (v, iso) => {
    const hs = Object.keys(live.find(d => d.iso === iso)?.at[v] || {}).map(Number), bk = mine.filter(b => b.v === v && b.d === iso), s = Math.min(...hs, ...bk.map(b => b.s)), e = Math.max(...hs.map(h => h + 1), ...bk.map(b => b.e)), on = iso ? ` ${md(iso)}` + (e > s ? ` ${s}:00 ${e}:00` : '') : '';
    const P = PLACE[v]; if (!P) return; const box = el('div', 'in'), x = el('button', 'x', '×'), h = el('h2', '', v), dl = el('dl'), bt = el('div', 'bt'), map = el('a', '', T('打开地图', '地図を開く')), cp = el('button', '', T('复制地址', '住所をコピー')), tel = el('a', '', P.tel), dd = el('dd'), fr = el('div', 'fr');
    x.type = cp.type = 'button'; x.setAttribute('aria-label', T('关闭', '閉じる')); x.onclick = () => sheet.close(); h.append(el('small', '', P.name)); h.id = 'sh'; sheet.setAttribute('aria-labelledby', 'sh');
    tel.href = 'tel:' + P.tel.replace(/-/g, ''); dd.append(tel); dl.append(el('dt', '', T('地址', '住所')), el('dd', '', P.addr), el('dt', '', T('电话', '電話')), dd);
    // 手机自带的地图：安卓 geo: → 默认地图App；iPhone → 苹果地图；电脑 → 谷歌地图网页
    const q = encodeURIComponent(`${P.name} ${P.addr}`), ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);
    if (/Android/.test(navigator.userAgent)) map.href = 'geo:0,0?q=' + q; else { map.href = ios ? `https://maps.apple.com/?q=${encodeURIComponent(P.name)}&address=${encodeURIComponent(P.addr)}` : 'https://www.google.com/maps/search/?api=1&query=' + q; if (!ios) { map.target = '_blank'; map.rel = 'noopener'; } }
    cp.onclick = async () => { try { await navigator.clipboard.writeText(P.addr); cp.textContent = T('已复制', 'コピーしました'); } catch { cp.textContent = T('请长按地址复制', '住所を長押ししてください'); } };
    const R = []; live.forEach(d => { const o = d.at[v] || {}; for (let h = 9; h < 22; h++) if (h in o) { let e = h; while (e in o) e++; R.push([`${day(d.iso) || `${md(d.iso)}${d.w}`} ${h}:00–${e}:00`, e - h > 1]); h = e; } });
    fr.append(el('b', '', T('这个馆最近的空位', 'この館の直近の空き') + (week ? T('（1周内）', '（1週間）') : ''))); R.slice(0, 6).forEach(r => fr.append(el('span', r[1] ? 'y' : '', r[0]))); if (R.length > 6) fr.append(el('span', 'mo', T(`另有${R.length - 6}处`, `ほか${R.length - 6}件`)));
    const [ga, gw] = goto(`${P.name} 体育室${on}`, T('去官方系统预约', '公式システムで予約'), box); bt.append(map, cp, ga); const my = mine.filter(b => b.v === v), mb = el('div', 'mine'); my.forEach(b => mb.append(row1(b))); box.append(x, h, pic(v), ...(my.length ? [mb] : []), dl, bt, gw, fr); sheet.textContent = ''; sheet.append(box); sheet.showModal(); map.focus({ preventScroll: true });
  };
  // 已预约的场地。数据在 booked/ 里，一个文件一条，GitHub 自动整理成 list.json。「添加」「删除」只在打开过 ?edit=1 的手机上显示，存的时候要用自己的 GitHub 账号
  const REPO = 'https://github.com/ryuhaku2019/atsugi-badminton/', mbox = el('section', 'mine'); let mine = [], raw = '', edit = false;
  try { const q = new URLSearchParams(location.search).get('edit'); if (q === '1') localStorage.setItem('edit', '1'); if (q === '0') localStorage.removeItem('edit'); edit = localStorage.getItem('edit') === '1'; } catch {}
  const when = b => `${b.d.slice(5).replace('-', '/')}（${wk(b.d)}）`, out = (href, x) => { const a = el('a', '', x); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; };
  const row1 = (b, last) => { const r = el('div', 'r'); r.append(el('b', '', when(b)), el('b', '', `${b.s}:00–${b.e}:00`), last || el('b', '', T('已预约', '予約済み')), (() => { const n = el('span', 'n', b.p || b.q ? T(`${b.p || 0}人`, `${b.p || 0}名`) : ''); if (b.q) n.append(el('small', '', `(${b.q})`)); return n; })()); if (b.n) r.append(el('small', '', '※' + b.n)); return r; };
  const showMine = () => {
    mbox.textContent = ''; if (!mine.length && !edit) { mbox.remove(); return; }
    const h = el('h2', '', T('已预约', '予約済み')); if (mine.some(b => b.q)) h.append(el('small', '', T('括号里是未定的人数', '（）内は未定の人数'))); if (edit) { const a = el('button', 'ad', T('＋ 添加', '＋ 追加')); a.type = 'button'; a.onclick = () => form(); h.append(a); } mbox.append(h);
    mine.forEach(b => { const v = el('button', 'hv', b.v); v.type = 'button'; v.onclick = () => card(b.v, b.d); const r = row1(b, v); if (edit) { const x = el('button', 'del', T('编辑', '編集')); x.type = 'button'; x.onclick = () => form(b); r.append(x); } mbox.append(r); });
    if (!mine.length) mbox.append(el('p', 'no', T('还没有登记', 'まだ登録がありません'))); (old.isConnected ? old : go).after(mbox);
  };
  const getMine = () => fetch(up + 'booked/list.json', { cache: 'no-store' }).then(r => r.ok ? r.text() : '[]').then(x => { if (x === raw) return; raw = x; mine = JSON.parse(x).filter(b => PLACE[b.v] && new Date(`${b.d}T${String(b.e).padStart(2, 0)}:00:00+09:00`) > new Date()); showMine(); if (live.length) draw(); }).catch(() => {});
  let tm = 0; const watch = () => { let n = 0; clearInterval(tm); tm = setInterval(() => { getMine(); if (++n > 20) clearInterval(tm); }, 15e3); }; // 存完以后每15秒看一次，共5分钟
  document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && getMine());
  // 从「2026/12/26(土) 16:00-19:00 厚木南公民館 ※备注」这样的文字里读出来
  const parse = x => {
    x = x.normalize('NFKC').replace(/緑[ケヶが]丘|绿丘/g, '緑ヶ丘'); const d = x.match(/(?:(\d{4})\s*[\/.\-年]\s*)?(\d{1,2})\s*[\/.\-月]\s*(\d{1,2})(?!\s*:)/), h = x.match(/(\d{1,2})(?::00|時|时|点)?\s*[-–—~〜到至]\s*(\d{1,2})(?::00|時|时|点)/), v = [...HALLS].sort((a, b) => b.length - a.length).find(v => x.includes(v)), tail = x.split(/公民[館馆]/)[1] || '', n = x.match(/[※*]\s*(.+)/) || tail.replace(/\d{1,3}\s*[人名](\s*\(.*?\))?/, '').match(/\s*(\S.*)/), c = x.split(/[※*]/)[0].match(/(\d{1,3})\s*[人名](?:\s*\(\s*(\d{1,3}))?/), p = k => String(k).padStart(2, 0); let iso = '';
    if (d) { iso = `${d[1] || TODAY.slice(0, 4)}-${p(d[2])}-${p(d[3])}`; if (!d[1] && iso < TODAY) iso = `${+TODAY.slice(0, 4) + 1}${iso.slice(4)}`; } return { iso, s: h && +h[1], e: h && +h[2], v, c: c && +c[1], q: c && +c[2], n: n ? n[1].trim() : '' };
  };
  const form = b => { // b = 编辑哪一条；没有 = 新添加
    const box = el('div', 'in fm'), x = el('button', 'x', '×'), h = el('h2', '', b ? T('编辑已预约', '予約済みを編集') : T('添加已预约', '予約済みを追加')), ta = el('textarea'), g = el('div', 'g'), D = el('input'), S = el('select'), E = el('select'), V = el('select'), N = el('input'), C = el('input'), Q = el('input'), bt = el('div', 'bt'), ok = out('#', b ? T('保存', '保存') : T('登记', '登録')), no = b ? out(`${REPO}delete/main/booked/${encodeURIComponent(b.f)}`, T('删除这条', '削除')) : el('button', '', T('取消', 'キャンセル')), er = el('p', 'er');
    const fld = (t, i) => { const l = el('label', '', t); l.append(i); return l; }, opt = (s, v, t) => { const o = el('option', '', t); o.value = v; s.append(o); };
    x.type = 'button'; if (!b) no.type = 'button'; x.setAttribute('aria-label', T('关闭', '閉じる')); x.onclick = () => sheet.close(); no.addEventListener('click', () => { if (b) { watch(); last(`${T('删除', '削除')}：${when(b)} ${b.s}:00–${b.e}:00 ${b.v}`, true); } else sheet.close(); }); [C, Q].forEach(i => { i.type = 'number'; i.inputMode = 'numeric'; i.min = 0; i.max = 99; }); h.id = 'sh'; sheet.setAttribute('aria-labelledby', 'sh'); ta.rows = 2; ta.placeholder = '2026/12/26(土) 16:00-19:00 厚木南公民館 8人(6) ※…'; D.type = 'date'; D.min = TODAY; N.maxLength = 40; er.setAttribute('role', 'status');
    opt(S, '', '－'); opt(E, '', '－'); opt(V, '', T('请选择', '選択')); for (let i = 9; i < 22; i++) { opt(S, i, i + ':00'); opt(E, i + 1, i + 1 + ':00'); } HALLS.forEach(v => opt(V, v, v));
    ta.oninput = () => { const r = parse(ta.value); if (r.iso) D.value = r.iso; if (r.s) S.value = r.s; if (r.e) E.value = r.e; if (r.v) V.value = r.v; if (r.c != null) C.value = r.c; if (r.q) Q.value = r.q; if (r.n) N.value = r.n.slice(0, 40); };
    if (b) { D.value = b.d; S.value = b.s; E.value = b.e; V.value = b.v; C.value = b.p || ''; Q.value = b.q || ''; N.value = b.n; }
    const last = (text, del) => setTimeout(() => { box.textContent = ''; const c = el('button', '', T('关闭', '閉じる')), b2 = el('div', 'bt'), ol = el('ol'); c.type = 'button'; c.onclick = () => sheet.close(); T(['在打开的 GitHub 画面，点右上角绿色的「Commit changes…」', '弹出来以后，再点一次绿色的「Commit changes」', del ? '回到这里，1～2分钟后自动消失' : '回到这里，1～2分钟后自动出现'], ['開いた GitHub の画面で、右上の緑の「Commit changes…」を押す', '出てきた画面で、もう一度緑の「Commit changes」を押す', del ? 'ここに戻ると、1～2分後に自動で消えます' : 'ここに戻ると、1～2分後に自動で表示されます']).forEach(q => ol.append(el('li', '', q))); b2.append(c); const h2 = el('h2', '', T('还差最后一步', 'あと一歩です')); h2.id = 'sh'; box.append(h2, el('p', 'tx', text), ol, b2); }, 300);
    ok.addEventListener('click', e => {
      const bad = !D.value || !S.value || !E.value || !V.value ? T('日期、时间、场馆都要选', '日付・時間・館を選んでください') : +E.value <= +S.value ? T('结束时间要比开始晚', '終了は開始より後にしてください') : D.value < TODAY ? T('日期已经过了', '過去の日付です') : [C, Q].some(i => i.value && !/^\d{1,2}$/.test(i.value)) ? T('人数写0～99', '人数は0～99で入力してください') : !b && JSON.parse(raw || '[]').some(b => b.d === D.value && b.s === +S.value && b.e === +E.value && b.v === V.value) ? T('这一条已经登记过了。要改的话，关掉这里，点那一条的「编辑」', '同じ予約が登録済みです。変更は、その予約の「編集」から行ってください') : ''; er.textContent = bad; if (bad) { e.preventDefault(); return; }
      const p = k => String(k).padStart(2, 0), d = D.value, n = N.value.replace(/\s+/g, ' ').replace(/^※\s*/, '').trim(), text = `${d.replace(/-/g, '/')}(${wk(d)}) ${p(S.value)}:00-${p(E.value)}:00 ${PLACE[V.value].name.replace(/^荻野公民館上荻野分館$/, '上荻野公民館')}${(+C.value || +Q.value) && !(b && b.a && +C.value === b.p && +Q.value === b.q) ? ` ${+C.value}人${+Q.value ? `(${+Q.value})` : ''}` : ''}${n ? ' ※' + n : ''}`;
      ok.href = `${REPO}new/main?filename=${encodeURIComponent(`booked/${d.replace(/-/g, '')}-${p(S.value)}00-${p(E.value)}00-${V.value}${b ? `~${+((b.f.match(/~(\d+)\.txt$/) || [0, 1])[1]) + 1}` : ''}.txt`)}&value=${encodeURIComponent(text + '\n')}`; watch();
      last(text);
    });
    const g2 = el('div', 'g g2'); g2.append(fld(T('参加', '参加'), C), fld(T('未定', '未定'), Q), fld(T('备注（可以不写）', 'メモ（任意）'), N)); bt.append(ok, no);
    if (b) { const r = el('div', 'r'); r.append(el('b', '', when(b)), el('b', '', `${b.s}:00–${b.e}:00`), el('b', '', b.v)); box.append(x, h, r, g2, el('p', 'or', T('人数空着，就自动用調整さん的。要改日期、时间或场馆，请删除以后重新添加', '人数が空欄なら調整さんの人数を自動で使います。日付・時間・館を変えるときは、削除して追加し直してください')), er, bt); }
    else { g.append(fld(T('日期', '日付'), D), fld(T('开始', '開始'), S), fld(T('结束', '終了'), E)); box.append(x, h, fld(T('把预约情报贴在这里', '予約情報を貼り付け'), ta), el('p', 'or', T('贴上以后，下面自动填好。也可以不贴，直接选', '貼り付けると下が自動で入ります。直接選んでもかまいません')), g, fld(T('场馆', '館'), V), g2, er, bt); }
    sheet.textContent = ''; sheet.append(box); box.addEventListener('input', () => { er.textContent = ''; }); sheet.showModal(); (b ? C : ta).focus({ preventScroll: true });
  };
  getMine();
  // 一天的空位
  const sec = d => {
    const s = el('section', 'd'), l = el('div', 'dt'), r = el('div', 'hs'); l.append(el('small', '', `${+d.iso.slice(5, 7)}月`), el('span', 'num', +d.iso.slice(8)), el('small', d.w === '土' ? 'sat' : 'sun', d.w)); if (day(d.iso)) l.append(el('strong', '', day(d.iso)));
    const M = mine.filter(b => b.d === d.iso), at = {}; for (const v in d.at) for (const h in d.at[v]) if (!M.some(b => b.v === v && h >= b.s && h < b.e)) (at[v] ??= {})[h] = d.at[v][h];
    lay(at, M).forEach(([h, ks]) => { const p = el('p'), g = el('span', 'g3'); p.append(el('b', '', `${h}:00`), g); ks.forEach((k, c) => { if (!k) return; const o = el('i', (k.run || k.me ? (k.me ? 'me' : 'y') + (k.a ? ' a' : '') + (k.z ? ' z' : '') : '') + (k.n ? ' g' : '')), x = el('span', '', k.v), bt = el('button', 'hn'); if (k.n) x.append(el('sup', '', '新')); bt.type = 'button'; bt.setAttribute('aria-haspopup', 'dialog'); bt.onclick = () => card(k.v, d.iso); bt.append(x); o.append(bt); o.style.gridColumn = c % 3 + 1; o.style.gridRow = (c / 3 | 0) + 1; g.append(o); }); r.append(p); });
    if (!r.children.length) r.append(el('p', 'end', d.iso === TODAY ? T('今天的空位都过了时间', '本日の空き枠は時間を過ぎました') : T('没有空位', '空きなし')));
    s.append(l, r); return s;
  };
  // 筛选：时间、连续2小时以上、场馆。只影响这一页的显示，选择记在自己的手机里
  const SPAN = { all: [9, 22, T('全天', '終日')], day: [9, 18, T('白天', '日中')], pm: [13, 18, T('下午', '午後')], eve: [18, 22, T('晚上', '夜')] }, later = el('div'); side.prepend(later);
  let F = { t: 'all', run: false, v: [] }; try { const x = JSON.parse(localStorage.getItem('filter')); if (x && SPAN[x.t]) F = { t: x.t, run: !!x.run, v: HALLS.filter(v => (x.v || []).includes(v)) }; } catch {}
  const on = f => f.t !== 'all' || f.run || f.v.length > 0, count = L => L.reduce((s, d) => s + Object.values(d.at).reduce((k, o) => k + Object.keys(o).length, 0), 0);
  const pick = f => { const [a, z] = SPAN[f.t]; return live.map(d => { const at = {}; for (const v in d.at) { if (f.v.length && !f.v.includes(v)) continue; const o = {}, i = h => h >= a && h < z && h in d.at[v]; for (let h = a; h < z; h++) if (i(h) && (!f.run || i(h - 1) || i(h + 1))) o[h] = d.at[v][h]; if (Object.keys(o).length) at[v] = o; } return { ...d, at }; }).filter(d => Object.keys(d.at).length); };
  const words = f => [f.t !== 'all' && `${SPAN[f.t][2]} ${SPAN[f.t][0]}–${SPAN[f.t][1]}${T('点', '時')}`, f.run && T('连续2小时以上', '2時間以上連続'), f.v.length > 0 && (f.v.length < 4 ? f.v.join('、') : T(`${f.v.slice(0, 2).join('、')}等${f.v.length}个馆`, `${f.v.slice(0, 2).join('、')}など${f.v.length}館`))].filter(Boolean).join('・');
  const save = f => { F = f; try { localStorage.setItem('filter', JSON.stringify(f)); } catch {} draw(); };
  const fb = el('button', 'flt', on(F) ? T('筛选中', '絞込中') : T('筛选', '絞込')); fb.type = 'button'; fb.setAttribute('aria-haspopup', 'dialog'); fb.classList.toggle('on', on(F)); tabs.append(fb);
  fb.onclick = () => {
    const f = { ...F, v: [...F.v] }, box = el('div', 'in f'), x = el('button', 'x', '×'), h = el('h2', '', T('筛选', '絞り込み')), tm = el('div', 'ch'), hl = el('div', 'ch'), lb = el('label', 'tg', T('只看连续2小时以上', '2時間以上の連続だけ')), sw = el('input'), bt = el('div', 'bt'), ok = el('button', 'ok'), no = el('button', '', T('清除', '解除'));
    x.type = ok.type = no.type = 'button'; x.setAttribute('aria-label', T('关闭', '閉じる')); x.onclick = () => sheet.close(); h.id = 'sh'; sheet.setAttribute('aria-labelledby', 'sh'); sw.type = 'checkbox'; sw.setAttribute('role', 'switch'); sw.checked = f.run; sw.onchange = () => { f.run = sw.checked; upd(); }; lb.append(sw);
    const B = [], chip = (p, t, small, is, go) => { const b = el('button', '', t); b.type = 'button'; if (small) b.append(el('small', '', small)); b.onclick = () => { go(); upd(); }; B.push([b, is]); p.append(b); };
    Object.entries(SPAN).forEach(([k, [a, z, n]]) => chip(tm, n, `${a}–${z}${T('点', '時')}`, () => f.t === k, () => { f.t = k; }));
    chip(hl, T('全部', 'すべて'), '', () => !f.v.length, () => { f.v = []; }); HALLS.forEach(v => chip(hl, v, '', () => f.v.includes(v), () => { f.v = HALLS.filter(w => f.v.includes(w) !== (w === v)); }));
    const upd = () => { B.forEach(([b, is]) => b.setAttribute('aria-pressed', is())); ok.textContent = T(`看结果（${count(pick(f))}格）`, `結果を見る（${count(pick(f))}枠）`); };
    ok.onclick = () => { sheet.close(); save(f); }; no.onclick = () => { sheet.close(); save({ t: 'all', run: false, v: [] }); };
    bt.append(ok, no); box.append(x, h, el('h3', '', T('时间', '時間')), tm, lb, el('h3', '', T('场馆', '館')), hl, bt); upd(); sheet.textContent = ''; sheet.append(box); sheet.showModal(); ok.focus({ preventScroll: true });
  };
  // 按筛选画出每天的空位。今天的空位都过了时间，也留到0点再换
  const draw = () => {
    const L = pick(F), any = on(F); if (!any && now0 && !L.some(d => d.iso === TODAY)) L.unshift(now0); const n = week ? L.length : 2; days.textContent = ''; later.textContent = ''; fb.textContent = any ? T('筛选中', '絞込中') : T('筛选', '絞込'); fb.classList.toggle('on', any);
    if (any) { const p = el('p', 'now'), c = el('button', '', T('清除', '解除')); c.type = 'button'; c.onclick = () => save({ t: 'all', run: false, v: [] }); const x = el('span', '', words(F) + T('：', '：')); x.append(el('b', '', T(`${count(L)}格`, `${count(L)}枠`))); p.append(x, c); days.append(p); }
    L.slice(0, n).forEach(d => days.append(sec(d))); if (!L.length) days.append(el('p', 'nil', any && live.length ? T('没有符合的空位', '条件に合う空きはありません') : T('现在没有空位', '現在、空きはありません')));
    if (live.length) { const p = el('p', 'hint', T('点馆名，看地址和地图', '館名を押すと住所と地図')); p.append(book(T('去官方系统预约', '公式システムで予約'))); days.append(p); }
    if (L.length <= n) return;
    const h = el('h2', '', T('之后的日子', 'これ以降の日')); h.append(el('small', '', T('点日期看空位，数字是格数', '日付を押すと表示（数字は枠数）')));
    const cal = el('div', 'cal'), pane = el('div', 'pane'); let open;
    L.slice(n).forEach(d => { const o = Object.values(d.at), run = o.some(x => Object.keys(x).some(k => +k + 1 in x)), b = el('button', (run ? 'run' : '') + (mine.some(b => b.d === d.iso) ? ' my' : '')); b.type = 'button'; b.setAttribute('aria-expanded', 'false'); { const l = el('span'); l.append(el('small', d.w === '土' ? 'sat' : 'sun', d.w), ' ', el('em', '', o.reduce((s, x) => s + Object.keys(x).length, 0))); b.append(el('b', '', md(d.iso)), l); }
      b.onclick = () => { if (open) open.setAttribute('aria-expanded', 'false'); pane.textContent = ''; if (open === b) { open = null; return; } open = b; b.setAttribute('aria-expanded', 'true'); pane.append(sec(d)); pane.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }; cal.append(b); });
    later.append(h, cal); if (cal.querySelector('.run')) { const k = el('p', 'key'); k.append(el('i'), T('黄色：有场馆连续空2小时以上', '黄色：2時間以上続けて空いている館あり')); later.append(k); } later.append(pane);
  };
  // 从最新的空位表里读出每天的空位。今天已经开始的时间不显示
  fetch(first.href).then(r => r.ok ? r.text() : Promise.reject()).then(html => {
    const rows = [...new DOMParser().parseFromString(html, 'text/html').querySelector('table').rows], y = +first.iso.slice(0, 4), m0 = +first.iso.slice(5, 7);
    const D = [...rows[0].cells].slice(1).map(c => { const x = c.textContent.match(/(\d+)\/(\d+)(\S)/), m = +x[1]; return { iso: `${y + (m < m0)}-${x[1].padStart(2, 0)}-${x[2].padStart(2, 0)}`, w: x[3], at: {} }; });
    rows.slice(1).forEach(r => { const h = parseInt(r.cells[0].textContent); [...r.cells].slice(1).forEach((c, i) => { if (D[i].iso === TODAY && h <= HOUR) return; c.innerHTML.split(/<br\s*\/?>/i).filter(s => s.trim()).forEach(s => { const x = new DOMParser().parseFromString(s, 'text/html').body.textContent.trim(); (D[i].at[x.replace(/\s*新$/, '')] ??= {})[h] = /新$/.test(x) || /b8ebad/i.test(s); }); }); });
    live = D.filter(d => d.iso >= TODAY && Object.keys(d.at).length); now0 = D.find(d => d.iso === TODAY) || null; say(live); draw();
  }).catch(() => days.append(el('p', 'nil', T('空位没有读出来，请点上面的「查看」', '読み込めませんでした。上の「見る」からご覧ください'))));
})();
