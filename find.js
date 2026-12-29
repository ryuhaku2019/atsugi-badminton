// 查指定时间：选日期、时间、一个或几个馆，生成贴到官网搜索框的文字。平日也能查。不查询、不预约，结果在官网看
(() => {
  const R = document.getElementById('find'), E = (t, c, ...k) => { const n = document.createElement(t); if (c) n.className = c; n.append(...k); return n; };
  // 官网上的名字：上荻野是「分館」，南毛利的场地叫「多目的ホール」（2026-12-29 平日也试过）
  const name = v => v === '上荻野' ? '上荻野分館 体育室' : v === '南毛利' ? '南毛利公民館 多目的ホール' : `${v}公民館 体育室`;
  const wk = d => '日月火水木金土'[new Date(d + 'T00:00').getDay()], end = new Date(Date.UTC(NOW.getUTCFullYear(), NOW.getUTCMonth() + 3, 0)).toISOString().slice(0, 10);
  const ld = E('p', 'ld'), D = E('input'), S = E('select'), Z = E('select'), W = E('small'), er = E('p', 'er'), go = E('a', 'gof'), cp = E('button', 'cpy', T('只复制', 'コピーだけ')), ch = E('div', 'ch'), btn = [], md2 = E('div', 'md'), one = E('div', 'fm'); let v = [], all = false;
  const opt = (s, h) => { const o = E('option', '', h + ':00'); o.value = h; s.append(o); }; for (let h = 9; h < 22; h++) { opt(S, h); opt(Z, h + 1); }
  D.type = 'date'; D.min = TODAY; D.max = end; S.value = 19; Z.value = 22; cp.type = 'button'; er.setAttribute('role', 'status'); go.href = 'https://www.shisetsu.net/yoyaku/'; go.target = '_blank'; go.rel = 'noopener';
  const chip = (t, on, fn) => { const b = E('button', '', t); b.type = 'button'; b.onclick = () => { fn(); upd(); }; btn.push([b, on]); ch.append(b); };
  chip(T('全部', 'すべて'), () => v.length === HALLS.length, () => { v = v.length === HALLS.length ? [] : [...HALLS]; }); HALLS.forEach(h => chip(h, () => v.includes(h), () => { v = HALLS.filter(x => v.includes(x) !== (x === h)); }));
  // 土日祝全部：官网不认结束日期。写「1ヵ月 土曜日 日曜日 祝日」会从今天起列出31个土日祝；只写「日」会漏掉周日（2026-12-29 试过）
  [[T('指定日期', '日付を指定'), false], [T('土日祝全部', '土日祝すべて'), true]].forEach(([t, a]) => { const b = E('button', '', t); b.type = 'button'; b.onclick = () => { all = a; upd(); }; btn.push([b, () => all === a]); md2.append(b); });
  const how = E('ol'), cnt = E('small');
  const fld = (t, i) => E('label', '', t, i);
  const bad = () => all ? (v.length ? '' : T('请选场馆', '館を選んでください')) : !D.value ? T('请选日期', '日付を選んでください') : D.value < TODAY ? T('日期已经过了', '過去の日付です') : D.value > end ? T(`只能查到 ${md(end)}`, `${md(end)} まで調べられます`) : +Z.value <= +S.value ? T('结束时间要比开始晚', '終了は開始より後にしてください') : !v.length ? T('请选场馆', '館を選んでください') : '';
  // 几个馆一起贴时写「体育室」没有用（官网会列出全部房间），要写目的「バドミントン（公）」；13馆全放也行（2026-12-29 试过）
  const text = () => `${v.length === 1 ? name(v[0]) : v.map(x => name(x).split(' ')[0]).join(' ') + ' バドミントン（公）'} ${all ? '1ヵ月 土曜日 日曜日 祝日' : `${md(D.value)} ${S.value}:00 ${Z.value}:00`}`;
  const upd = () => {
    const x = bad(); one.hidden = all; ld.textContent = all ? T('从今天起的土日祝一次看全（31天）', '今日からの土日祝をまとめて表示（31日分）') : T('平日也能查，结果在官网看', '平日もOK。結果は公式サイトで確認'); btn.forEach(([b, h]) => b.setAttribute('aria-pressed', h())); W.textContent = D.value ? `${md(D.value)}（${wk(D.value)}）` : '';
    [go, cp].forEach(b => b.classList.toggle('off', !!x)); go.setAttribute('aria-disabled', !!x); cp.disabled = !!x; go.textContent = x || T('复制并打开官网', 'コピーして公式サイトを開く'); // 没选完时，按钮上写还缺什么
    cp.textContent = T('只复制', 'コピーだけ'); er.textContent = '';
    const many = v.length > 1; cnt.textContent = v.length ? T(`已选${v.length}个`, `${v.length}館`) : ''; how.textContent = ''; how.append(...T(['打开官网，长按搜索框，选「粘贴」', many ? `点右边的「検索」，只会出现选的${v.length}个馆` : '点右边的「検索」，○ 是空位，其他都不能用', many && '点馆名看表，○ 是空位。换一个馆：点「再選択」', all && '表往右、往下滑能看全。数字是抽选的申请数，不是空位'], ['公式サイトの検索欄を長押しして「ペースト」', many ? `「検索」を押すと、選んだ${v.length}館だけ出ます` : '「検索」を押す。○が空き、それ以外は利用不可', many && '館名を押すと表。○が空き。別の館は「再選択」', all && '表は右・下へスクロール。数字は抽選の申込数で、空きではありません']).filter(Boolean).map(x => E('li', '', x)));
  };
  const copy = () => { const x = text(), i = E('textarea'); i.value = x; i.readOnly = true; i.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px'; document.body.append(i); i.select(); i.setSelectionRange(0, x.length); try { document.execCommand('copy'); } catch {} i.remove(); try { navigator.clipboard?.writeText(x).catch(() => {}); } catch {} };
  go.addEventListener('click', e => { const x = bad(); if (x) { e.preventDefault(); er.textContent = x; return; } copy(); go.textContent = T('已复制，到官网粘贴', 'コピー済み：公式サイトで貼り付け'); });
  cp.onclick = () => { copy(); cp.textContent = T('已复制', 'コピー済み'); };
  [D, S, Z].forEach(i => i.addEventListener('change', upd));
  one.append(E('div', 'g', E('label', '', T('日期', '日付'), W, D), fld(T('开始', '開始'), S), fld(T('结束', '終了'), Z)));
  R.append(ld, md2, one, E('h3', '', T('场馆（可多选）', '館（複数可）'), cnt), ch,
    er, E('div', 'bf', go, cp), E('div', 'how', how)); upd();
})();
