// 分析页：把 stats/index.html 里的数据写成结论和横条图。结论全部由数据算出，不写死
(() => {
  const J = JSON.parse(document.getElementById('data').textContent), R = document.getElementById('stats'), MIN = 7;
  const E = (t, c, ...k) => { const n = document.createElement(t); if (c) n.className = c; n.append(...k); return n; };
  const hr = h => `${h}:00–${h + 1}:00`, u = T('格', '枠'), sep = T('、', '、'), ready = J.ndays >= MIN;
  const top = o => { const m = Math.max(...o.map(x => x[1])); return m ? o.filter(x => x[1] === m).map(x => x[0]) : []; };
  // 连续的小时合并成一段：[10,11,20] → 10:00–12:00、20:00–21:00
  const span = a => { const o = []; a.forEach(h => { const q = o.at(-1); if (q && q[1] === h) q[1] = h + 1; else o.push([h, h + 1]); }); return o.map(x => `${x[0]}:00–${x[1]}:00`).join(sep); };
  const bars = (rows, unit, fmt = x => x, full) => { const m = full || Math.max(1, ...rows.map(r => r[1] || 0)); const b = E('div', 'bars');
    rows.forEach(([k, v, note]) => { const i = E('i'); i.style.width = v ? `${v / m * 100}%` : '0'; const r = E('div', 'bar', E('span', 'k', k), E('span', 'tr', i), E('span', 'v', v == null ? '–' : `${fmt(v)}${unit}`)); r.title = `${k}　${v == null ? '–' : fmt(v) + unit}${note ? '　' + note : ''}`; b.append(r); }); return b; };
  const card = (h, sub, ...k) => R.append(E('section', 'card', E('h2', '', h), E('p', 'sub', sub), ...k));
  const say = a => { const l = E('ul', 'say'); a.filter(Boolean).forEach(x => { const li = E('li'); x.split(/(\*\*.+?\*\*)/).forEach(s => li.append(s.startsWith('**') ? E('strong', '', s.slice(2, -2)) : s)); l.append(li); }); return l; };
  const H = J.hour.map((n, i) => [9 + i, n]), V = Object.entries(J.hall), K = ['土', '日', '祝'].filter(k => J.type[k][1]).map(k => [k, J.type[k][0] / J.type[k][1], J.type[k]]);
  const kn = k => T({ 土: '周六', 日: '周日', 祝: '祝日' }[k], { 土: '土曜', 日: '日曜', 祝: '祝日' }[k]), byN = a => [...a].sort((x, y) => y[1] - x[1]), f1 = x => x.toFixed(1);
  // 结论
  const h2 = byN(H).slice(0, 3).filter(x => x[1]), v2 = byN(V).filter(x => x[1]), none = H.filter(x => !x[1]).map(x => x[0]), k2 = byN(K), pct = (J.total / (J.days * 169) * 100).toFixed(1), vm = v2.length ? top(V) : [], vmin = Math.min(...V.map(x => x[1])), v0 = V.filter(x => x[1] === vmin).map(x => x[0]);
  card(T('现在的情况', '現在の状況'), T(`最新一次查询 ${J.at}，今后 ${J.days} 个土日祝`, `最新の確認 ${J.at}、今後の土日祝 ${J.days}日分`), say(!J.total ? [T('现在没有空位。', '現在、空きはありません。')] : [
    T(`共 **${J.total}格** 空位，只占全部时间的 ${pct}%。`, `空きは **${J.total}枠**、全体の ${pct}% だけです。`),
    T(`空位最多的时间：**${h2.map(x => `${hr(x[0])}（${x[1]}格）`).join(sep)}**。`, `空きが多い時間帯：**${h2.map(x => `${hr(x[0])}（${x[1]}枠）`).join(sep)}**。`),
    none.length && T(`完全没有空位的时间：**${span(none)}**。`, `空きがまったくない時間帯：**${span(none)}**。`),
    T(`空位最多的馆：**${vm.join(sep)}**（${vm.length > 1 ? '各' : ''}${J.hall[vm[0]]}格）。`, `空きが多い館：**${vm.join(sep)}**（${vm.length > 1 ? '各' : ''}${J.hall[vm[0]]}枠）。`),
    v0.length < 7 && T(`比较热门的馆（空位最少）：**${v0.join(sep)}**（${v0.length > 1 ? '各' : ''}${vmin}格，约 ${(100 - vmin / (J.days * 13) * 100).toFixed(1)}% 的时间订不到）。`, `人気が高そうな館（空きが最少）：**${v0.join(sep)}**（${v0.length > 1 ? '各' : ''}${vmin}枠、約 ${(100 - vmin / (J.days * 13) * 100).toFixed(1)}% の時間は予約不可）。`),
    k2.length > 1 && T(`平均每天的空位，**${kn(k2[0][0])}最多**（${f1(k2[0][1])}格），${kn(k2.at(-1)[0])}最少（${f1(k2.at(-1)[1])}格）。`, `1日あたりの空きは**${kn(k2[0][0])}が最多**（${f1(k2[0][1])}枠）、${kn(k2.at(-1)[0])}が最少（${f1(k2.at(-1)[1])}枠）です。`),
    J.long.length ? T(`连续2小时以上的只有 **${J.long.length}处**：${J.long.slice(0, 5).join(sep)}${J.long.length > 5 ? ' 等' : ''}。`, `2時間以上の連続空きは **${J.long.length}件**：${J.long.slice(0, 5).join(sep)}${J.long.length > 5 ? ' など' : ''}。`) : T('没有连续2小时以上的空位。', '2時間以上の連続空きはありません。')]));
  // 规律
  const S = Object.entries(J.slot).map(([h, [n, d]]) => [+h, d ? n / d : null, n, d]), sBest = byN(S.filter(x => x[1])), nv = byN(Object.entries(J.hallNew)).filter(x => x[1]), kp = [3, 12, 24, 72].map(h => [h, ...J.keep[h]]);
  const wait = T(`数据积累中：从 ${J.since} 开始，已有 ${J.ndays} 天、${J.runs} 次查询。满 ${MIN} 天后才写结论，下面的数字先供参考。`, `データ蓄積中：${J.since} から ${J.ndays}日分・${J.runs}回の確認。${MIN}日分たまるまで結論は出しません。以下の数字は参考です。`);
  const slotN = h => T(`${h}点`, `${h}時`), q = [ready && sBest.length && T(`**${slotN(sBest[0][0])}那次**更新最常看到新空位（平均每次 ${f1(sBest[0][1])}格），这时来看最合适。`, `新しい空きが最も多いのは**${slotN(sBest[0][0])}の更新**（1回平均 ${f1(sBest[0][1])}枠）です。`),
    ready && nv.length && T(`最常放出新空位的馆：**${nv.slice(0, 3).map(x => `${x[0]}（${x[1]}格）`).join(sep)}**。`, `新しい空きが多い館：**${nv.slice(0, 3).map(x => `${x[0]}（${x[1]}枠）`).join(sep)}**。`),
    ready && kp[0][2] >= 10 && T(`新空位出现 3 小时后，还剩 **${Math.round(kp[0][1] / kp[0][2] * 100)}%**。`, `新しい空きのうち、3時間後も残っているのは **${Math.round(kp[0][1] / kp[0][2] * 100)}%** です。`)];
  card(T('放出空位的规律', '空きが出る傾向'), ready ? T(`${J.since} 至今 ${J.ndays} 天、${J.runs} 次查询，共出现新空位 ${J.newTotal}格`, `${J.since} から ${J.ndays}日分・${J.runs}回の確認、新しい空き 計${J.newTotal}枠`) : wait, say(ready ? q : []));
  if (!ready) R.lastChild.classList.add('wait');
  // 图
  card(T('各时间段的空位', '時間帯別の空き'), T('最新一次，13馆合计', '最新の確認、13館合計'), bars(H.map(x => [hr(x[0]), x[1]]), u));
  card(T('各馆的空位', '館別の空き'), T('最新一次，从多到少。越往下越热门；没有空位也可能是该时间不开放', '最新の確認、多い順。下ほど人気が高そうですが、受付していない時間も含みます'), bars(byN(V), u));
  card(T('周六、周日、祝日', '土曜・日曜・祝日'), T('最新一次，平均每天的空位', '最新の確認、1日あたりの平均'), bars(K.map(x => [kn(x[0]), x[1], T(`${x[2][0]}格 ÷ ${x[2][1]}天`, `${x[2][0]}枠 ÷ ${x[2][1]}日`)]), u, f1));
  const n = ready ? '' : T('数据还少，仅供参考。', 'データが少ないため参考値です。');
  card(T('几点更新时新空位最多', '新しい空きが多い更新時刻'), n + T('平均每次的新空位。例如「12点」是 9点～12点之间出现的', '1回あたりの平均。例：「12時」は9時～12時の間に出た空き'), bars(S.map(x => [slotN(x[0]), x[1], T(`${x[2]}格 ÷ ${x[3]}次`, `${x[2]}枠 ÷ ${x[3]}回`)]), u, f1));
  card(T('哪个馆最常放出新空位', '新しい空きが多い館'), n + T('有人取消等原因新出现的空位，累计', 'キャンセルなどで新しく出た空きの累計'), nv.length ? bars(nv, u) : E('p', 'sub', T('还没有新空位。', 'まだありません。')));
  card(T('新空位能留多久', '新しい空きはどのくらい残るか'), n + T('出现后过了这么久，还没被订走的比例', '出てからその時間が経っても残っている割合'), bars(kp.map(([h, a, b]) => [h < 72 ? T(`${h}小时后`, `${h}時間後`) : T('3天后', '3日後'), b ? a / b * 100 : null, T(`${b}格中剩 ${a}格`, `${b}枠中 ${a}枠`)]), '%', Math.round, 100),
    E('p', 'sub', kp.map(([h, a, b]) => `${h < 72 ? T(`${h}小时`, `${h}時間`) : T('3天', '3日')} ${a}/${b}`).join('　') + u));
  R.append(E('p', 'foot', T('约每 1～2 小时查一次（夜里除外），两次之间出现又很快被订走的空位看不到，所以实际的新空位会更多、留的时间会更短。每次更新时自动重新计算。', '約1～2時間ごと（夜間を除く）の確認のため、その間に出てすぐ予約された空きは含まれません。実際はもっと多く出て、もっと早く埋まっている可能性があります。更新のたびに自動で再計算します。')));
})();
