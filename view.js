// 只整理显示，不改数据。结果页：标题、连续空位提示、星期颜色；列表页：时间、格数、变化
// 语言：?lang=ja / ?lang=zh 优先，其次是上次选的，默认中文。页面原文是中文，日文在这里翻译
const LANG = (() => { const q = new URLSearchParams(location.search).get('lang'); let v = q; try { v ||= localStorage.getItem('lang'); if (q === 'ja' || q === 'zh') localStorage.setItem('lang', q); } catch {} return v === 'ja' ? 'ja' : 'zh'; })();
const JA = LANG === 'ja', T = (zh, ja) => JA ? ja : zh;
const TITLE = T('厚木公民馆 羽毛球空位', '厚木 バドミントン空き情報');
const setTitle = h => { const s = document.createElement('span'), k = document.createElement('small'); s.className = 'ttl'; k.textContent = T('厚木公民馆', '厚木の公民館'); s.append(k, T('羽毛球空位', 'バドミントン空き情報')); h.textContent = ''; h.append(s); };
const TESTING = '9999'; // 还在测试中。测试结束时改成结束日期，例如 '20270104'：这天以前的记录仍显示「测试中」
// 重要日期（日本时间）。抽签：使用月3个月前的1日～月底申请，2个月前的1日抽签，当月月底前本予約；2个月前的2日9:00起先到先得
function keyDates(now = Date.now()) {
  const j = new Date(now + 9 * 36e5), y = j.getUTCFullYear(), m = j.getUTCMonth(), w = d => '日月火水木金土'[d.getUTCDay()], f = d => `${d.getUTCMonth() + 1}/${d.getUTCDate()}（${w(d)}）`, D = (a, b) => new Date(Date.UTC(y, m + a, b)), mon = a => D(a, 1).getUTCMonth() + 1;
  const n = j.getUTCDate() === 1 || (j.getUTCDate() === 2 && j.getUTCHours() < 9) ? 0 : 1;
  return { end: f(D(1, 0)), apply: mon(3), confirm: mon(2), draw: f(D(n, 1)), open: { date: f(D(n, 2)), use: mon(n + 2) } };
}
(() => {
  const page = document.body.dataset.page, stats = page === 'stats', guide = page === 'guide', sub = stats || guide, week = /\/week\//.test(location.pathname), file = location.pathname.split('/').pop().replace(/^index\.html$/, '');
  const $ = (s, e = document) => [...e.querySelectorAll(s)], el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const wk = d => '日月火水木金土'[new Date(d + 'T00:00').getDay()];
  const table = document.querySelector('table');
  // 来源标签：Claude 定时 / Claude 手动 / Muse 手动，后面加「测试」。没有署名的是 muse 早期的记录
  const who = (by, day) => {
    const c = /Claude/.test(by), auto = /定时/.test(by), w = el('span', 'who'); if (table) document.body.classList.add(c ? (auto ? 'by-ca' : 'by-cm') : 'by-mu'); w.append(el('span', c ? (auto ? 'src ca' : 'src cm') : 'src mu', c ? `Claude ${auto ? T('定时', '定時') : T('手动', '手動')}` : T('Muse 手动', 'Muse 手動')));
    if (day < TESTING) { const t = el('span', 'test'); t.innerHTML = '<svg viewBox="0 0 12 14" width="10" height="12" aria-hidden="true"><path d="M4 1h4M4.8 1v4L1.4 11.4Q.8 13 2.4 13h7.2q1.6 0 1-1.6L7.2 5V1M2.9 9h6.2" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>' + T('测试中', 'テスト中'); w.append(t); }
    return w;
  };
  if (week) document.body.classList.add('week');
  document.documentElement.lang = T('zh-CN', 'ja'); if (JA) document.body.classList.add('ja');
  const link = u => JA ? u + (u.includes('?') ? '&' : '?') + 'lang=ja' : u;
  // 语言按钮
  const lg = el('nav', 'lang'); lg.setAttribute('aria-label', '语言 / 言語');
  [['zh', '中文', 'zh-CN'], ['ja', '日本語', 'ja']].forEach(([k, x, h]) => { const on = k === LANG, a = el(on ? 'b' : 'a', '', x); a.lang = h; if (on) a.setAttribute('aria-current', 'true'); else a.href = '?lang=' + k; lg.append(a); });
  document.querySelector('h1').before(lg);
  if (!table) { setTitle(document.querySelector('h1')); document.title = TITLE; }
  // 说明框
  const INFO_JA = t => `<p><b>自動更新</b>毎日 ${t.map(x => `<span>${x}</span>`).join(' ')} ごろ、1日${t.length}回（日本時間。更新の約15分前に確認）</p><p><b>手動更新</b>不定期</p><p><b>ご注意</b>AIによる自動作成のため、誤りがある場合があります。参考としてご覧ください。正しい情報は<a href="https://www.shisetsu.net/yoyaku/">厚木市公共施設予約システム</a>でご確認ください</p>`;
  const infoJa = () => { const i = document.querySelector('.info'); if (JA && i) i.innerHTML = INFO_JA([...i.querySelectorAll('span')].map(x => x.textContent)); };
  if (!table) infoJa();
  // 关于本站：每一页的最后一行
  const about = el('p', 'about'); about.append(el('b', '', T('关于本站', 'このサイトについて')), T('　本站为个人制作，仅供个人学习使用。如用于其他用途，由使用者自行负责。内容可能有误，请以官方系统为准。', '　個人が学習目的で制作したサイトです。個人の学習以外の目的で利用される場合は、ご自身の責任でお願いします。内容に誤りがある場合があります。正しい情報は公式システムでご確認ください。'));
  document.body.append(about);
  // 列表页：上面只放3行摘要，完整说明移到最下面，手机上一打开就能看到列表
  const box = document.querySelector('.info');
  if (!table && !document.body.dataset.page && box) {
    const k = keyDates().open, b = el('div', 'brief'), row = (h, ...v) => { const p = el('p'), x = el('span'); x.append(...v); p.append(el('b', '', h), x); b.append(p); }, a = (t, u) => { const n = el('a', '', t); n.href = u; return n; };
    row(T('下次开抢', '次の受付'), a(`${k.date.replace('） ', '）')} 9:00`, link((week ? '../' : '') + 'guide/')), T(`　${k.use}月的场地`, `　${k.use}月分`));
    row(T('自动更新', '自動更新'), [...box.querySelectorAll('span')].map(x => x.textContent).join('・'));
    row(T('注意', 'ご注意'), T('AI 生成，请以', 'AI作成。正しくは'), a(T('官方系统', '公式システム'), 'https://www.shisetsu.net/yoyaku/'), T('为准', 'で確認'));
    box.before(b); about.before(box);
  }
  // 2个月 / 1周 切换
  const tabs = el('nav', 'tabs'), tab = (x, on, href) => { const a = el(on ? 'b' : 'a', '', x); if (on) a.setAttribute('aria-current', 'page'); else a.href = link(href); tabs.append(a); };
  tab(T('2个月', '2か月'), !week && !sub, '../' + file); tab(T('1周', '1週間'), week, (sub ? '../' : '') + 'week/' + file); tab(T('分析', '分析'), stats, (week || sub ? '../' : '') + 'stats/'); tab(T('攻略', '攻略'), guide, (week || sub ? '../' : '') + 'guide/');
  if (sub) { document.querySelector('h1').after(tabs); return; }
  document.querySelector('h1').after(tabs);
  // 备注翻译：与上次相同 / 比上次新增N格：… / 这一周没有开馆的土日祝
  const noteJa = t => t.split(/[；，]/).map(s => { const x = s.match(/^(?:比上次)?(新增|多|减少|少)(\d+)格：?(.*)$/); return x ? `前回より${x[2]}枠${/新增|多/.test(x[1]) ? '増' : '減'}：${x[3].replace(/回来了|没了/g, '')}` : wordJa(s); }).join('、');
  const wordJa = s => ({ '与上次相同': '前回と同じ', '这一周没有开馆的土日祝': 'この1週間に開館日の土日祝はありません' })[s] || s;
  if (table) {
    const h1 = document.querySelector('h1'), m = h1.textContent.match(/^(.*?)\s+(\d{4}-\d\d-\d\d)\s+(\S+)$/);
    if (m) { setTitle(h1); const w = el('span', 'when', `${m[2]}（${wk(m[2])}）`); const e = new Date(m[2] + 'T00:00'); e.setDate(e.getDate() + 6); w.append(el('small', '', T('查询时间 ', '確認時刻 ') + m[3].replace('-', '–') + (week ? `　${T('期间', '期間')} ${+m[2].slice(5, 7)}/${+m[2].slice(8)}–${e.getMonth() + 1}/${e.getDate()}` : ''))); h1.append(w); tabs.before(who((document.body.textContent.match(/by (Claude|muse)( 定时)?/i) || [''])[0], m[2].replace(/-/g, ''))); document.title = `${m[2]} ${m[3]} ${TITLE}`; }
    const nav = $('p').find(p => p.querySelector('a[href="./"]'));
    if (nav) { nav.className = 'nav'; [...nav.childNodes].forEach(n => n.nodeType === 3 && n.remove()); }
    if (JA && nav) { const [d, b] = nav.children; d.href = d.getAttribute('href').replace(/\.pdf$/, '_ja.pdf'); b.textContent = '一覧へ戻る'; b.href = link('./'); }
    const wrap = table.parentElement; if (wrap.tagName === 'DIV') { wrap.className = 'wrap'; wrap.tabIndex = 0; }
    const rows = [...table.rows]; rows[0].cells[0].textContent = T('时间段', '時間帯'); const days = [...rows[0].cells].map(c => c.textContent);
    [...rows[0].cells].forEach((c, i) => i && c.classList.add(/土$/.test(days[i]) ? 'sat' : 'sun'));
    const at = {};
    rows.slice(1).forEach(r => {
      const h = parseInt(r.cells[0].textContent); let any = false;
      [...r.cells].slice(1).forEach((c, i) => {
        const names = c.innerHTML.split(/<br\s*\/?>/i).filter(s => s.trim()); c.textContent = '';
        names.forEach(s => {
          const t = el('i'); t.innerHTML = s; const x = t.textContent.trim(), v = x.replace(/\s*新$/, ''), o = el('span', 'c', x);
          const isNew = /新$/.test(x) || /b8ebad/i.test(s); if (isNew) o.classList.add('g');
          ((at[days[i + 1]] ??= {})[v] ??= {})[h] = { o, isNew }; c.append(o); any = true;
        });
      });
      if (!any) r.className = 'none';
    });
    const long = [], fresh = [];
    for (const d of days.slice(1)) for (const [v, hs] of Object.entries(at[d] || {})) for (let h = 9; h < 22; h++) {
      if (!hs[h]) continue; let e = h; while (hs[e]) e++;
      const s = `${d} ${v} ${h}:00–${e}:00`, all = Array.from({ length: e - h }, (_, k) => hs[h + k]);
      if (e - h > 1) { long.push(s); all.forEach(a => a.o.className = 'c y'); }
      if (all.some(a => a.isNew)) fresh.push(s); h = e;
    }
    const strip = (t, a, k) => { if (!a.length) return; const p = el('div', 'pick'); p.append(el('b', '', t)); a.forEach(s => p.append(el('span', k, s))); wrap.before(p); };
    strip(T('新空位', '新しい空き'), fresh, 'g'); strip(T('连续2小时以上', '2時間以上の連続空き'), long, 'y');
    let p = wrap.nextElementSibling; if (p && p.tagName === 'P') p.classList.add('note');
    const l = $('h3')[0]; if (l && l.nextElementSibling) l.nextElementSibling.classList.add('legend');
    if (JA && l) {
      l.textContent = '色の見方'; const g = l.nextElementSibling, box = [...g.querySelectorAll('span')], pt = (g.textContent.match(/上一次查询：([\d: -]+)/) || [])[1];
      g.textContent = ''; ['黄色：同じ館で2時間以上続けて空いている枠。館名の後に「新」があるものは、新しい空きでもあります。', `黄緑色：新しい空き。前回は空いておらず、今回空いた1時間だけの枠です。${pt ? `（前回の確認：${pt.trim()}）` : ''}`, '色なし：前回から空いている1時間だけの枠。', '予約が入った枠：表から消えます（印は付きません）。'].forEach((x, i) => { if (i) g.append(el('br')); if (box[i]) g.append(box[i], ' '); g.append(x); });
    }
    if (JA && p && p.tagName === 'P') { const x = p.textContent.match(/^(\d+)格(?:，(.*?))?。/); if (x) p.textContent = `空き${x[1]}枠${x[2] ? '、' + noteJa(x[2]) : ''}。`; }
    if (!document.querySelector('.info')) about.insertAdjacentHTML('beforebegin', '<div class="info"><p><b>自动更新</b>每天 <span>9:25</span> <span>12:25</span> <span>15:25</span> <span>18:25</span> <span>21:25</span> 左右，共5次（日本时间，更新前约15分钟查询）</p><p><b>手动更新</b>不定期</p><p><b>注意</b>由 AI 自动生成，可能有错误，仅供参考。请以<a href="https://www.shisetsu.net/yoyaku/">厚木市公共施設予約システム</a>的显示为准</p></div>'); infoJa();
    return;
  }
  document.body.classList.add('list');
  // 相邻的小时合并：緑ヶ丘1/10 9:00-10:00、緑ヶ丘1/10 10:00-11:00 → 緑ヶ丘1/10 9:00–11:00
  const merge = t => { const o = []; t.split('、').forEach(x => { const m = x.match(/^(.+?) (\d+):00-(\d+):00$/), q = o.at(-1); if (m && q && q.v === m[1] && q.e === +m[2]) q.e = +m[3]; else o.push(m ? { v: m[1], b: +m[2], e: +m[3] } : { raw: x }); }); return o.map(q => q.raw ?? `${q.v} ${q.b}:00–${q.e}:00`).join('、'); };
  let first;
  // 最新一次的摘要：只写第一处，今天的场地写「今天」
  const today = (d => `${d.getUTCMonth() + 1}/${d.getUTCDate()}`)(new Date(Date.now() + 9 * 36e5));
  const brief = body => {
    const o = body.split('；').map(s => s.match(/^(?:比上次)?(新增|多|减少|少)(\d+)格：?(.*)$/)).filter(Boolean).map(x => ({ up: /新增|多/.test(x[1]), n: x[2], l: merge(x[3].replace(/回来了|没了/g, '')).split('、') })).sort((a, b) => b.up - a.up);
    if (!o.length) return JA ? body.split(/[；，]/).map(wordJa).join('、') : body;
    const cnt = x => T(`${x.up ? '新增' : '减少'}${x.n}格`, `${x.n}枠${x.up ? '増' : '減'}`), p = o[0].l[0].match(/^(\D+)(\d+\/\d+) (\d+:00)–(\d+):00$/);
    const w = p ? `${p[1]} ${p[2] === today ? T('今天', '今日') : p[2]} ${p[3]}${+p[4] - parseInt(p[3]) > 1 ? `–${p[4]}:00` : ''}` : o[0].l[0];
    return `${cnt(o[0])}　${w}${o[0].l.length > 1 ? T(' 等', ' など') : ''}${o[1] ? '　' + cnt(o[1]) : ''}`;
  };
  $('li').forEach(li => {
    const a = li.querySelector('a'), k = a && a.getAttribute('href').match(/(\d{4})(\d\d)(\d\d)-(\d\d)(\d\d)\d*\.html$/); if (!k) return;
    const raw = li.textContent.replace(a.textContent, '').trim().replace(/^\(\s*备注[:：]?/, '').replace(/\)$/, '');
    const by = (raw.match(/by [^，]+/) || [''])[0];
    let body = raw.replace(/，?by .*$/, ''); const q = (body.match(/^\d+格/) || [''])[0]; body = body.slice(q.length).replace(/^，/, '');
    const m = el('span', 'm');
    body.split('；').filter(Boolean).forEach(s => {
      const x = s.match(/^(比上次)?(新增|多|减少|少)(\d+)格：?(.*)$/);
      if (x) { m.append(el('span', /新增|多/.test(x[2]) ? 'up' : 'dn', T((/新增|多/.test(x[2]) ? '新增 ' : '减少 ') + x[3] + ' 格', x[3] + '枠' + (/新增|多/.test(x[2]) ? ' 増' : ' 減'))), ' ' + merge(JA ? x[4].replace(/回来了|没了/g, '') : x[4]) + ' '); } else m.append((JA ? s.split('，').map(wordJa).join('、') : s) + ' ');
    });
    const time = `${k[4]}:${k[5]}`;
    if (!first) first = { href: a.getAttribute('href'), q, m: brief(body), d: `${k[1]}-${k[2]}-${k[3]}`, time };
    a.title = a.textContent; a.textContent = time; a.href = link(a.getAttribute('href'));
    li.textContent = ''; li.className = 'row'; li.append(a, el('span', 'q', JA ? q.replace('格', '枠') : q), m, who(by, k[1] + k[2] + k[3]));
  });
  $('summary').forEach(s => { const m = s.textContent.match(/^(\S+?（.）)\s*(.*)$/); if (m) { s.textContent = m[1]; s.append(el('small', '', JA ? m[2].replace('条', '件') : m[2])); } });
  if (first && first.q) {
    const c = el('a', 'last'); c.href = link(first.href); const n = el('span', 'n', parseInt(first.q)); n.append(el('small', '', T('格空位', '枠の空き')));
    const t = el('span'); t.append(el('div', 't', `最新 ${+first.d.slice(5, 7)}/${+first.d.slice(8)}（${wk(first.d)}）${first.time}`), el('div', 'd', first.m));
    c.append(n, t, el('span', 'go', T('看空位表', '空き状況を見る'))); tabs.after(c);
  }
})();
