// 攻略页。规则来自厚木市公开的规约和利用案内（2026-12-25 查阅）；日期按规约第32、34条自动计算
(() => {
  const R = document.getElementById('guide'), K = keyDates();
  const E = (t, c, ...k) => { const n = document.createElement(t); if (c) n.className = c; n.append(...k); return n; };
  const rich = (n, x) => { x.split(/(\*\*.+?\*\*)/).forEach(s => s && n.append(s.startsWith('**') ? E('strong', '', s.slice(2, -2)) : s)); return n; };
  const card = (h, sub, ...k) => R.append(E('section', 'card', E('h2', '', h), ...(sub ? [E('p', 'sub', sub)] : []), ...k));
  const list = (t, a) => E(t, 'say', ...a.map(x => rich(E('li'), x)));
  const mon = m => T(`${m}月`, `${m}月分`), row = (d, x, hot) => { const r = E('div', hot ? 'day hot' : 'day', E('b', '', d)); r.append(rich(E('span'), x)); return r; };
  const to = T(`到 ${K.end}`, `${K.end} まで`);
  card(T('重要日期', '大事な日程'), T('按市里的规则自动计算', '市のルールから自動計算'), E('div', 'days',
    row(to, T(`申请 **${K.apply}月场地**的抽签`, `**${K.apply}月分**の抽選を申込み`)),
    row(to, T(`${K.confirm}月中签的要办「本予約」，不办就作废`, `${K.confirm}月分に当選したら「本予約」。しないと無効`)),
    row(K.draw, T(`${K.open.use}月场地抽签`, `${K.open.use}月分の抽選日`)),
    row(`${K.open.date} 9:00`, T(`**${K.open.use}月抽剩的场地开放，先到先得**`, `**${K.open.use}月分の空き施設を受付開始（先着順）**`), true)));
  card(T('预约技巧', '予約のコツ'), '', list('ol', [
    T('**先抽签**：每月最多申请 5 次，只限登録団体。', '**まず抽選**：申込みは月5回まで。登録団体のみ。'),
    T('**中签后要确认**：当月月底前办「本予約」，否则作废。', '**当選したら確定**：その月の末日までに「本予約」。しないと無効になります。'),
    T('**每月 2 日 9:00 抢**：抽剩的场地这时开放，先到先得。', '**毎月2日の9:00が狙い目**：抽選後の空き施設が先着順で受付開始。'),
    T('**留意使用日 7 天以前**：之后取消要扣分，不去的人可能会赶在这之前取消。这条是推测，数据验证中。', '**利用日の7日前までに注目**：それ以降の取消しは減点になるため、その前に取り消す人が多いと考えられます（推測。データで検証中）。'),
    T('**当天、明天、后天的空位**：不占每月 5 次的次数。', '**当日・翌日・翌々日の空き**：月5回の回数に含まれません。'),
    T('**别攒扣分**：使用日 6 天前起取消扣 1 分，没取消又没去扣 2 分，满 3 分的话下个月不能申请。', '**ペナルティに注意**：利用日の6日前からの取消しは1点、無断で使わないと2点。3点たまると翌月は申込みできません。')]));
  card(T('使用条件', '利用条件'), '', list('ul', [
    T('団体 5 人以上，过半数在厚木市居住、上班或上学。', '5人以上の団体で、過半数が厚木市に在住・在勤・在学。'), T('使用免费。', '使用料は無料。'), T('准备和收拾的时间，也算在预约时间内。', '準備と片付けの時間も、予約時間に含みます。')]));
  const L = [['https://www.shisetsu.net/yoyaku/', T('公共施設予約システム（预约）', '公共施設予約システム（予約）')], ['https://www.city.atsugi.kanagawa.jp/soshiki/shiminkyodosuishinka/9_2/1577.html', '公民館の利用案内'], ['https://www.city.atsugi.kanagawa.jp/kurashi_tetsuzuki/online/4/4/11076.html', '利用者規約'], ['https://www.city.atsugi.kanagawa.jp/kurashi_tetsuzuki/online/4/4/11077.html', T('ペナルティの取扱い（扣分说明）', 'ペナルティの取扱い')]];
  card(T('官方链接', '公式リンク'), '', E('ul', 'say', ...L.map(([u, x]) => { const a = E('a', '', x); a.href = u; return E('li', '', a); })));
  R.append(E('p', 'foot', T('根据厚木市公开的规则整理（2026-12-25 查阅），可能有变化或错误，请以官方说明为准。', '厚木市の公開情報をもとに整理しました（2026-12-25 確認）。変更や誤りの可能性があります。必ず公式の案内をご確認ください。')));
})();
