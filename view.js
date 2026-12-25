// 只整理显示，不改数据。结果页：标题、连续空位提示、星期颜色；列表页：时间、格数、变化
const TITLE = '厚木公民馆 羽毛球空位';
const TESTING = '9999'; // 还在测试中。测试结束时改成结束日期，例如 '20270104'：这天以前的记录仍显示「测试中」
(() => {
  const week = /\/week\//.test(location.pathname), file = location.pathname.split('/').pop().replace(/^index\.html$/, '');
  const $ = (s, e = document) => [...e.querySelectorAll(s)], el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const wk = d => '日月火水木金土'[new Date(d + 'T00:00').getDay()];
  // 来源标签：Claude 定时 / Claude 手动 / Muse 手动，后面加「测试」。没有署名的是 muse 早期的记录
  const who = (by, day) => {
    const c = /Claude/.test(by), auto = /定时/.test(by), w = el('span', 'who'); w.append(el('span', c ? (auto ? 'src ca' : 'src cm') : 'src mu', c ? `Claude ${auto ? '定时' : '手动'}` : 'Muse 手动'));
    if (day < TESTING) { const t = el('span', 'test'); t.innerHTML = '<svg viewBox="0 0 12 14" width="10" height="12" aria-hidden="true"><path d="M4 1h4M4.8 1v4L1.4 11.4Q.8 13 2.4 13h7.2q1.6 0 1-1.6L7.2 5V1M2.9 9h6.2" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>测试中'; w.append(t); }
    return w;
  };
  const table = document.querySelector('table');
  if (week) document.body.classList.add('week');
  // 2个月 / 1周 切换
  const tabs = el('nav', 'tabs'), tab = (x, on, href) => { const a = el(on ? 'b' : 'a', '', x); if (on) a.setAttribute('aria-current', 'page'); else a.href = href; tabs.append(a); };
  tab('2个月', !week, '../' + file); tab('1周', week, 'week/' + file);
  document.querySelector('h1').after(tabs);
  if (table) {
    const h1 = document.querySelector('h1'), m = h1.textContent.match(/^(.*?)\s+(\d{4}-\d\d-\d\d)\s+(\S+)$/);
    if (m) { h1.textContent = TITLE; const w = el('span', 'when', `${m[2]}（${wk(m[2])}）`); const e = new Date(m[2] + 'T00:00'); e.setDate(e.getDate() + 6); w.append(el('small', '', '查询时间 ' + m[3].replace('-', '–') + (week ? `　期间 ${+m[2].slice(5, 7)}/${+m[2].slice(8)}–${e.getMonth() + 1}/${e.getDate()}` : ''))); h1.append(w); tabs.before(who((document.body.textContent.match(/by (Claude|muse)( 定时)?/i) || [''])[0], m[2].replace(/-/g, ''))); document.title = `${m[2]} ${m[3]} ${TITLE}`; }
    const nav = $('p').find(p => p.querySelector('a[href="./"]'));
    if (nav) { nav.className = 'nav'; [...nav.childNodes].forEach(n => n.nodeType === 3 && n.remove()); }
    const wrap = table.parentElement; if (wrap.tagName === 'DIV') { wrap.className = 'wrap'; wrap.tabIndex = 0; }
    const rows = [...table.rows], days = [...rows[0].cells].map(c => c.textContent);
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
    strip('新空位', fresh, 'g'); strip('连续2小时以上', long, 'y');
    let p = wrap.nextElementSibling; if (p && p.tagName === 'P') p.classList.add('note');
    const l = $('h3')[0]; if (l && l.nextElementSibling) l.nextElementSibling.classList.add('legend');
    if (!document.querySelector('.info')) document.body.insertAdjacentHTML('beforeend', '<div class="info"><p><b>自动更新</b>每天 <span>9:20</span> <span>12:20</span> <span>15:20</span> <span>18:20</span> <span>21:20</span> 左右，共5次（日本时间，更新前约10分钟查询）</p><p><b>手动更新</b>不定期</p><p><b>注意</b>由 AI 自动生成，可能有错误，仅供参考。请以<a href="https://www.shisetsu.net/yoyaku/">厚木市公共施設予約システム</a>的显示为准</p></div>');
    return;
  }
  document.body.classList.add('list');
  // 相邻的小时合并：緑ヶ丘1/10 9:00-10:00、緑ヶ丘1/10 10:00-11:00 → 緑ヶ丘1/10 9:00–11:00
  const merge = t => { const o = []; t.split('、').forEach(x => { const m = x.match(/^(.+?) (\d+):00-(\d+):00$/), q = o.at(-1); if (m && q && q.v === m[1] && q.e === +m[2]) q.e = +m[3]; else o.push(m ? { v: m[1], b: +m[2], e: +m[3] } : { raw: x }); }); return o.map(q => q.raw ?? `${q.v} ${q.b}:00–${q.e}:00`).join('、'); };
  let first;
  $('li').forEach(li => {
    const a = li.querySelector('a'), k = a && a.getAttribute('href').match(/(\d{4})(\d\d)(\d\d)-(\d\d)(\d\d)\d*\.html$/); if (!k) return;
    const raw = li.textContent.replace(a.textContent, '').trim().replace(/^\(\s*备注[:：]?/, '').replace(/\)$/, '');
    const by = (raw.match(/by [^，]+/) || [''])[0];
    let body = raw.replace(/，?by .*$/, ''); const q = (body.match(/^\d+格/) || [''])[0]; body = body.slice(q.length).replace(/^，/, '');
    const m = el('span', 'm');
    body.split('；').filter(Boolean).forEach(s => {
      const x = s.match(/^(比上次)?(新增|多|减少|少)(\d+)格：?(.*)$/);
      if (x) { m.append(el('span', /新增|多/.test(x[2]) ? 'up' : 'dn', (/新增|多/.test(x[2]) ? '新增 ' : '减少 ') + x[3] + ' 格'), ' ' + merge(x[4]) + ' '); } else m.append(s + ' ');
    });
    const time = `${k[4]}:${k[5]}`;
    if (!first) first = { href: a.getAttribute('href'), q, m: m.cloneNode(true), d: `${k[1]}-${k[2]}-${k[3]}`, time };
    a.title = a.textContent; a.textContent = time;
    li.textContent = ''; li.className = 'row'; li.append(a, el('span', 'q', q), m, who(by, k[1] + k[2] + k[3]));
  });
  $('summary').forEach(s => { const m = s.textContent.match(/^(\S+?（.）)\s*(.*)$/); if (m) { s.textContent = m[1]; s.append(el('small', '', m[2])); } });
  if (first && first.q) {
    const c = el('a', 'last'); c.href = first.href; const n = el('span', 'n', parseInt(first.q)); n.append(el('small', '', '格空位'));
    const t = el('span'); t.append(el('div', 't', `最新 ${first.d}（${wk(first.d)}）${first.time}`), el('div', 'd', first.m.textContent.trim()));
    c.append(n, t, el('span', 'go', '看空位表')); tabs.after(c);
  }
})();
