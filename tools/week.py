"""1周版：从 2个月版的网页生成 week/ 里缺少的页面、PDF 和列表。不另外查询网站。
范围：查询当天起 7 天内的土日祝。新空位的比较对象：2个月版的前一次。"""
import re, json, os, sys, glob, shutil, subprocess, tempfile, datetime as dt
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from index import parse, render
R = os.getcwd(); os.makedirs('week/results', exist_ok=True)
V = '厚木北 厚木南 依知北 依知南 睦合北 睦合西 荻野 小鮎 南毛利 相川 緑ヶ丘 森の里 上荻野'.split()
key = lambda n: re.search(r'\d{8}-\d+$', n)[0].ljust(15, '0')
def load(n):
    t = open(n+'.html').read(); day, span = re.search(r'<h1>.*?(\d{4}-\d\d-\d\d) (\S+?)</h1>', t).groups()
    y, m = int(day[:4]), int(day[5:7]); rows = re.findall(r'<tr>(.*?)</tr>', re.sub(r'\s*\n\s*', '', t), re.S)
    hd = re.findall(r'<th>(.*?)</th>', rows[0])[1:]; D = [(*map(int, d[:-1].split('/')), d[-1]) for d in hd]; op = set()
    for r in rows[1:]:
        c = re.findall(r'<td>(.*?)</td>', r); h = int(c[0].split(':')[0])
        for (a, b, _), x in zip(D, c[1:]):
            op |= {(f'{y+(a<m)}-{a:02d}-{b:02d}', h, re.sub('<.*?>', '', v).replace(' 新', '').strip()) for v in x.split('<br>') if v.strip()}
    by = re.search(r'by (.*?)。', t); return dict(day=day, span=span, D=D, op=op, by=by[1] if by else '')
main = sorted(parse(open('index.html').read()), key=lambda e: key(e[0]))
old = dict(parse(open('week/index.html').read())) if os.path.exists('week/index.html') else {}
made = 0
for i, (n, m) in enumerate(main):
    if n in old and os.path.exists(f'week/{n}.html'): continue
    c = load(n); p = load(main[i-1][0]) if i else None
    end = str(dt.date.fromisoformat(c['day'])+dt.timedelta(6)); win = lambda op: {o for o in op if c['day'] <= o[0] <= end}
    ven = {v: [] for v in V}; cur = win(c['op'])
    iso = lambda a, b: f"{int(c['day'][:4])+(a<int(c['day'][5:7]))}-{a:02d}-{b:02d}"
    for v in V:
        for h in range(9, 22):
            if any((x[1], x[2]) == (h, v) for x in cur): ven[v].append(' '.join(f"{h:02d}00- {'○' if (iso(a, b), h, v) in cur else '×'}" for a, b, _ in c['D']))
    with tempfile.TemporaryDirectory() as W:
        os.symlink(os.path.realpath('f'), W+'/f')
        json.dump(dict(today=c['day'], time=c['span'], end=end, by=c['by'], out=n+'.pdf', header=' '.join(f'{a:02d}/{b:02d} {w}' for a, b, w in c['D']),
                       closed_row=' '.join('0900- ×' for _ in c['D']), venues=ven), open(W+'/data.json', 'w'))
        if p: json.dump(dict(time=f"{p['day']} {p['span'][-5:]}", open=sorted(f'{d} {h:02d} {v}' for d, h, v in win(p['op']))), open(W+'/state.json', 'w'))
        o = subprocess.run([sys.executable, R+'/tools/report.py'], cwd=W, capture_output=True, text=True)
        if o.returncode: sys.exit(f'1周版 {n} 失败: '+o.stderr[-400:])
        t = open(f'{W}/{n}.html').read().replace('href="style.css?v=68"', 'href="../style.css?v=68"').replace('src="view.js?v=68"', 'src="../view.js?v=68"')
        open(f'week/{n}.html', 'w').write(t); [shutil.copy(f'{W}/{n}{x}', f'week/results/{n}{x}') for x in ('.pdf', '_ja.pdf')]; note = json.load(open(W+'/note.json'))
    tail = re.search(r'，by .*$', m or ''); old[n] = f'备注:{note}' + (tail[0] if tail else ''); made += 1
open('week/index.html', 'w').write(render(list(old.items())).replace('href="style.css?v=68"', 'href="../style.css?v=68"').replace('src="view.js?v=68"', 'src="../view.js?v=68"'))
print(f'1周版: 新生成 {made} 份，共 {len(old)} 条')
