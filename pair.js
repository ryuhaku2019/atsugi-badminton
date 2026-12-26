// 双打分组。号码代替名字。S = {n: 发过的最大号码, off: [离开的号], c: 场地数, log: [[[a,b,c,d],…每面场地],…每轮], base: {晚来的号: 补的场数}}
const key = (a, b) => a < b ? a + '-' + b : b + '-' + a;
function stat(S) {
  const play = {}, last = {}, mate = {}, foe = {}; for (let i = 1; i <= S.n; i++) { play[i] = 0; last[i] = -1; }
  S.log.forEach((r, t) => r.forEach(([a, b, c, d]) => { [a, b, c, d].forEach(x => { play[x]++; last[x] = t; }); [[a, b], [c, d]].forEach(p => { const k = key(...p); mate[k] = (mate[k] || 0) + 1; }); [[a, c], [a, d], [b, c], [b, d]].forEach(p => { const k = key(...p); foe[k] = (foe[k] || 0) + 1; }); }));
  return { play, last, mate, foe };
}
function next(S, rnd = Math.random) {
  const on = []; for (let i = 1; i <= S.n; i++) if (!S.off.includes(i)) on.push(i);
  const c = Math.min(S.c, on.length >> 2); if (!c) return null; const { play, last, mate, foe } = stat(S), w = i => play[i] + (S.base[i] || 0);
  const shuf = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // 打得少的一定先上；一样多的人里，挑「没搭过、没对过、没连着休息太久」的组合，条件一样就随机
  const T = S.log.length, wait = i => T - 1 - last[i], cost = g => { // wait = 已经连着休息几轮
    let s = 0; for (let i = 0; i < g.length; i += 4) { const [a, b, x, y] = g.slice(i, i + 4), M = (p, q) => mate[key(p, q)] || 0, F = (p, q) => foe[key(p, q)] || 0; s += 12 * (M(a, b) ** 2 + M(x, y) ** 2); [[a, b], [x, y], [a, x], [a, y], [b, x], [b, y]].forEach(([p, q]) => { s += 2 * (M(p, q) + F(p, q)) ** 2; }); }
    on.forEach(i => { if (!g.includes(i) && T) s += wait(i) >= 2 ? 400 : wait(i) === 1 ? 6 : 0; }); return s;
  };
  let best, bc = 1e9; for (let t = 0; t < 1500; t++) { const g = shuf(shuf(on).sort((p, q) => w(p) - w(q)).slice(0, c * 4)), k = cost(g); if (k < bc) { bc = k; best = g; } if (!k) break; }
  const r = []; for (let i = 0; i < best.length; i += 4) r.push(best.slice(i, i + 4)); return r;
}
if (typeof module !== 'undefined') module.exports = { stat, next };
if (typeof document !== 'undefined') (() => {
  const JA = document.documentElement.lang === 'ja', T = (zh, ja) => JA ? ja : zh, el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }, btn = (c, x, f) => { const b = el('button', c, x); b.type = 'button'; b.onclick = f; return b; };
  // 记录只存在这部手机里，第二天自动清掉。人数先用今天「已预约」的
  let today = 8; const DAY = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10), main = document.querySelector('main'), KEY = 'pair', fresh = () => ({ n: today, off: [], c: 1, log: [], base: {}, on: false, at: 0, day: DAY }); let S = fresh(), sel = 0, pick = null, cur = 0; // pick = 自己排：每个位置的号码（0=空），cur = 正在填哪个位置
  try { const x = JSON.parse(localStorage.getItem(KEY)); if (x && x.day === DAY && x.on && x.log.length) S = x; } catch {}
  // 手动调节：点两个号码对调（只能改最新的一场）
  const tap = x => { if (S.at !== S.log.length - 1) return; if (!sel || sel === x) { sel = sel ? 0 : x; draw(); return; } S.log[S.at] = S.log[S.at].map(g => g.map(y => y === sel ? x : y === x ? sel : y)); sel = 0; save(); };
  const num = x => { const b = btn('no', x || '?', () => pick ? 0 : tap(x)); if (!x) b.classList.add('nil0'); b.setAttribute('aria-pressed', !!x && sel === x); return b; };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} draw(); }, act = () => S.n - S.off.length;
  const court = (g, i) => { const c = el('div', 'court'), side = p => { const s = el('div', 'half'); p.forEach(x => s.append(num(x))); return s; }; if (S.c > 1) c.append(el('span', 'cn', T(`${i + 1}号场地`, `コート${i + 1}`))); c.append(side(g.slice(0, 2)), el('i', '', 'VS'), side(g.slice(2))); return c; };
  function draw() {
    main.textContent = ''; const bar = el('div', 'sb');  bar.append(el('p', 'when', T('双打分组', 'ダブルス組み合わせ')), el('span', 'who', S.on ? T(`${act()}人・${S.c}面场地`, `${act()}人・${S.c}面`) : T('自动分组，也能手动换', '自動で組み合わせ・手動でも変更可'))); main.append(bar);
    if (!S.on) {
      const st = el('div', 'st'), row = (t, x) => { const r = el('div', 'rw'); r.append(el('b', '', t), x); st.append(r); }, sp = el('div', 'sp'), cc = el('div', 'cs');
      const ni = el('input'); ni.type = 'number'; ni.inputMode = 'numeric'; ni.min = 4; ni.max = 30; ni.value = S.n; ni.setAttribute('aria-label', T('几个人', '人数')); ni.onchange = () => { S.n = Math.min(30, Math.max(4, Math.round(+ni.value) || 8)); draw(); }; ni.onfocus = () => ni.select();
      sp.append(btn('', '−', () => { S.n = Math.max(4, S.n - 1); draw(); }), ni, btn('', '＋', () => { S.n = Math.min(30, S.n + 1); draw(); })); [1, 2, 3, 4].forEach(k => { const b = btn('', k, () => { S.c = k; draw(); }); b.setAttribute('aria-pressed', S.c === k); cc.append(b); });
      row(T('几个人', '人数'), sp); row(T('几面场地', 'コート数'), cc); st.append(el('p', 'tip', T(`每人先抽一个 1～${S.n} 的号码，后面都用号码`, `先に 1～${S.n} の番号をくじ引きで決めてください`)), btn('big', T('开始', 'スタート'), () => { S.log = [next(S)]; S.at = 0; S.on = true; save(); })); main.append(st); return;
    }
    if (pick) { // 自己排
      const c = S.log[S.at].length, k = c * 4, hd = el('div', 'hd'); hd.append(el('b', '', T(`第${S.at + 1}场`, `第${S.at + 1}試合`)), el('span', '', T('点一个位置，再点下面的号码', '入れる場所を押して、下の番号を押す'))); main.append(hd);
      for (let i = 0; i < c; i++) { const e = court([0, 1, 2, 3].map(j => pick[i * 4 + j]), i); e.querySelectorAll('.no').forEach((b, j) => { const p = i * 4 + j; b.setAttribute('aria-pressed', p === cur); b.setAttribute('aria-label', T(`位置${p + 1}：${pick[p] || '空'}`, `場所${p + 1}：${pick[p] || '空き'}`)); b.onclick = () => { cur = p; draw(); }; }); main.append(e); }
      const left = pick.filter(x => !x).length;
      const gr = el('div', 'gr'); for (let i = 1; i <= S.n; i++) if (!S.off.includes(i)) { const b = btn('', '', () => { const o = pick.indexOf(i); if (o >= 0 && o !== cur) pick[o] = pick[cur]; pick[cur] = i; const e = [...Array(k).keys()].map(j => (cur + j) % k).find(j => !pick[j]); if (e != null) cur = e; draw(); }); b.setAttribute('aria-pressed', pick.includes(i)); b.append(el('b', '', i)); gr.append(b); } main.append(gr);
      const bt = el('div', 'bt2 two'), ok = btn('big', T(left ? `还差${left}个` : '就这样打', left ? `あと${left}人` : 'この組み合わせで決定'), () => { const g = []; for (let i = 0; i < k; i += 4) g.push(pick.slice(i, i + 4)); S.log[S.at] = g; pick = null; save(); }); ok.disabled = left > 0; bt.append(btn('', T('取消', 'やめる'), () => { pick = null; draw(); }), ok); main.append(bt); return;
    }
    const r = S.log[S.at], live = S.at === S.log.length - 1, { play } = stat(S), hd = el('div', 'hd'); hd.append(el('b', '', T(`第${S.at + 1}场`, `第${S.at + 1}試合`)), el('span', '', !live ? T('这是前面打过的', '終わった試合です') : sel ? T(`再点一个号码，跟${sel}号对调`, `もう1つ押すと${sel}番と入れ替え`) : T('点两个号码，就能对调', '番号を2つ押すと入れ替え'))); main.append(hd); r.forEach((g, i) => main.append(court(g, i)));
    const rest = []; for (let i = 1; i <= S.n; i++) if (!S.off.includes(i) && !r.flat().includes(i)) rest.push(i); if (rest.length) { const p = el('p', 'rs'); p.append(el('b', '', T('休息', '休み')), ...rest.map(num)); main.append(p); }
    const bt = el('div', 'bt2'), pv = btn('', T('上一场', '前へ'), () => { sel = 0; S.at--; save(); }); const re = btn('', T('重分', '組み直す'), () => { sel = 0; const now = JSON.stringify(r); for (let i = 0; i < 5; i++) { const x = next({ ...S, log: S.log.slice(0, -1) }); S.log[S.at] = x; if (JSON.stringify(x) !== now) break; } save(); }); re.disabled = !live; const se = btn('', T('自己排', '手動で組む'), () => { sel = 0; cur = 0; pick = Array(S.log[S.at].length * 4).fill(0); draw(); }); se.disabled = !live; pv.disabled = !S.at; bt.append(pv, re, se, btn('big', T('下一场', '次の試合'), () => { sel = 0; if (live) S.log.push(next(S)); S.at++; save(); })); main.append(bt);
    const ph = el('div', 'ph'); ph.append(el('b', '', T('打了几场', '試合数')), el('small', '', T('点号码：先走了／又回来', '番号を押すと退出・復帰')), btn('', T('＋ 来人', '＋ 追加'), () => { S.n++; S.base[S.n] = Math.min(...Object.entries(play).filter(([k]) => !S.off.includes(+k)).map(([k, v]) => v + (S.base[k] || 0))); save(); })); main.append(ph);
    const gr = el('div', 'gr'); for (let i = 1; i <= S.n; i++) { const b = btn(S.off.includes(i) ? 'off' : '', '', () => { const o = S.off.includes(i); if (!o && act() <= 4) return; S.off = o ? S.off.filter(x => x !== i) : [...S.off, i]; if (o) S.base[i] = Math.max(S.base[i] || 0, Math.min(...Object.entries(play).filter(([k]) => +k !== i && !S.off.includes(+k)).map(([k, v]) => v + (S.base[k] || 0))) - play[i]); save(); }); b.append(el('b', '', i), el('small', '', S.off.includes(i) ? T('走了', '退出') : T(`${play[i]}场`, `${play[i]}回`))); gr.append(b); } main.append(gr);
    main.append(btn('rst', T('重新开始', '最初から'), () => { if (confirm(T('清掉现在的记录，重新开始？', '記録を消して最初からやり直しますか？'))) { sel = 0; S = { ...fresh(), n: act(), c: S.c }; save(); } }));
  }
  draw();
  if (!S.on) fetch('../booked/list.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : []).then(L => { const b = L.find(b => b.d === DAY && b.p >= 4 && b.p <= 30); if (b && !S.on && S.n === 8) { today = S.n = b.p; draw(); } }).catch(() => {});
})();
