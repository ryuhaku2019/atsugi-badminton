// 分析页：什么时候、哪个馆会放出空位。文字和数字全部由 stats/index.html 里的数据算出，不写死（2026-12-29 只留这4张图）
(() => {
  const J = JSON.parse(document.getElementById('data').textContent), R = document.getElementById('stats'), MIN = 7;
  const E = (t, c, ...k) => { const n = document.createElement(t); if (c) n.className = c; n.append(...k.filter(x => x != null && x !== false)); return n; };
  const u = T('格', '枠'), sep = '、', V = Object.keys(J.hall), f1 = x => x.toFixed(1);
  const card = (h, sub, ...k) => R.append(E('section', 'sc', E('h2', '', h), E('p', 'sub', sub), ...k));
  R.append(E('p', 'top', T(`${md(J.since)}起${J.ndays}天、${J.runs}次查询，新增${J.newTotal}格`, `${md(J.since)}から${J.ndays}日・${J.runs}回、新規${J.newTotal}枠`), J.ndays < MIN && E('b', '', T('数据还少，先参考', 'まだ参考値'))), E('p', 'unit', E('b', '', T('1格', '1枠')), T(' ＝ 1个馆空着1小时', ' ＝ 1つの館の1時間分の空き')));
  // 消失 ← → 新增
  const key = () => E('div', 'nk', E('span', 'g', T('消失（多半被订走）', '消えた（予約など）')), E('span', 'n', T('新增', '新しい空き')));
  const both = rows => { const m = Math.max(1, ...rows.flatMap(r => [r[1], r[2]])), b = E('div', 'bo'); rows.forEach(([k, n, g]) => { const a = E('i'), c = E('i'); a.style.width = g / m * 100 + '%'; c.style.width = n / m * 100 + '%'; b.append(E('div', 'br', E('span', 'bl', E('em', g ? '' : 'z', g), a), E('span', 'bk', k), E('span', 'bn', c, E('em', n ? '' : 'z', n)))); }); return b; };
  const L = V.map(v => [v, J.hallNew[v], J.hallGone[v]]).filter(x => x[1] || x[2]).sort((a, b) => b[1] - a[1] || b[2] - a[2]), still = V.filter(v => !J.hallNew[v] && !J.hallGone[v]);
  card(T('哪个馆最常放出空位', '空きが出やすい館'), L.length ? T(`数字是累计格数。例：${L[0][0]}新增过${L[0][1]}格，消失过${L[0][2]}格`, `数字は累計の枠数。例：${L[0][0]}は${L[0][1]}枠増え、${L[0][2]}枠消えた`) : T('数字是累计格数', '数字は累計の枠数'), key(), both(L), still.length && E('p', 'sub nt', T(`没有变化：${still.join(sep)}`, `変化なし：${still.join(sep)}`)));
  const LD = [T('3天内', '3日以内'), T('4–7天', '4–7日'), T('8–14天', '8–14日'), T('15–30天', '15–30日'), T('31天以上', '31日以上')];
  card(T('提前几天会放出来', '何日前に空きが出るか'), T('数字是累计格数。「3天内」是离使用日3天以内', '数字は累計の枠数。「3日以内」は利用日まで3日以内'), key(), both(J.lead.map((x, i) => [LD[i], ...x])));
  // 柱图
  const cols = (rows, fmt, cls) => { const m = cls ? 100 : Math.max(.1, ...rows.map(r => r[1] || 0)), b = E('div', 'co'); b.style.gridTemplateColumns = `repeat(${rows.length},1fr)`; const best = Math.max(...rows.map(r => r[1] || 0)); rows.forEach(([k, v, nt]) => { const i = E('i', cls ? 'on' : v && v === best ? 'hi' : ''); i.style.height = v ? Math.max(3, v / m * 64) + 'px' : '1px'; b.append(E('div', '', E('b', '', v == null ? '–' : fmt(v)), i, E('span', '', k), nt && E('small', '', nt))); }); return b; };
  const SL = Object.entries(J.slot).map(([h, [n, d]]) => [T(`${h}点`, `${h}時`), d ? n / d : null, T(`${n}格/${d}天`, `${n}枠/${d}日`)]);
  card(T('几点来看，新空位最多', '新しい空きが多い時刻'), T('大数字是平均每天几格。「9点」是前一晚到早上9点', '大きい数字は1日平均。「9時」は前夜から朝9時まで'), cols(SL, f1));
  card(T('新空位多久会被抢走', '新しい空きは何時間残るか'), J.keep[3][1] ? T(`还没被订走的比例。${J.keep[3].join('/')} 是${J.keep[3][1]}格里还剩${J.keep[3][0]}格`, `残っている割合。${J.keep[3].join('/')} は${J.keep[3][1]}枠のうち${J.keep[3][0]}枠が残り`) : T('还没被订走的比例', '残っている割合'), cols([3, 12, 24, 72].map(h => { const [a, b] = J.keep[h]; return [h < 72 ? T(`${h}小时后`, `${h}時間後`) : T('3天后', '3日後'), b ? a / b * 100 : null, `${a}/${b}${u}`]; }), x => Math.round(x) + '%', 1));
  R.append(E('p', 'foot', T('约1～2小时查一次（夜里除外），中间出现又马上被订走的看不到，实际会更多、更快。每次更新自动重算。', '約1～2時間ごと（夜間を除く）の確認のため、その間に出て埋まった空きは含みません。実際はもっと多く、早い可能性があります。更新のたびに自動で再計算します。')));
})();
