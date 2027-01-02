"""分析页：从所有 2个月版网页计算 stats/index.html 里的数据。不查询网站。
新增 = 上一次没有、这一次有；只比较两次都在范围内、而且还没开始的时间，日期范围变化不算新增或消失。
某个月的场地第一次放出来的那批（每月2日 9:00 首次开放，抽签剩下的）不算新增，另外记在 first 里；之后被订走的照常算消失。"""
import re, json, glob, os, datetime as dt
from collections import Counter
V = '厚木北 厚木南 依知北 依知南 睦合北 睦合西 荻野 小鮎 南毛利 相川 緑ヶ丘 森の里 上荻野'.split()
SLOT = [9, 12, 15, 18, 21]  # 统计用的时间段。Claude 减成2次以后，中间三段由 Muse 的更新来填，不用改
def load(n):
    s = re.search(r'_(\d{8})-(\d{4})', n); at = dt.datetime.strptime(s[1]+s[2], '%Y%m%d%H%M'); op = set()
    t = re.sub(r'\s*\n\s*', '', open(n).read()); D = []
    for x in re.findall(r'<th>(.*?)</th>', t)[1:]:
        a, b = map(int, x[:-1].split('/')); D.append((dt.date(at.year+(a < at.month), a, b), x[-1]))
    for h, r in re.findall(r'<tr><td>(\d+):00-.*?</td>(.*?)</tr>', t):
        for (d, _), c in zip(D, re.findall(r'<td>(.*?)</td>', r)):
            op |= {(d, int(h), w) for v in c.split('<br>') if (w := re.sub('<.*?>', '', v).replace(' 新', '').strip()) in V}
    return at, D, op
def bucket(t):  # 归到哪一次定时更新：9:35 以前算 9 点，9:35～12:35 算 12 点……21:35 以后算第二天 9 点
    m = t.hour*60+t.minute
    for i, h in enumerate(SLOT):
        if m <= h*60+35: return t.date().toordinal()*5+i
    return t.date().toordinal()*5+5
SKIP = {'20261229-1614'}  # 漏读的那几次，统计时跳过（原始数据不动）。12/29 16:14 漏了相川 2/20 21:00
S = sorted((load(n) for n in glob.glob('厚木公民馆预定13馆_*.html') if not any(k in n for k in SKIP)), key=lambda s: s[0])
at, D, op = S[-1]; start = lambda s: dt.datetime.combine(s[0], dt.time(s[1]))
typ = {k: [sum(1 for d, h, v in op if dict(D)[d] == k), sum(1 for _, w in D if w == k)] for k in '土日祝'}
run = []  # 连续2小时以上
for d, w in D:
    for v in V:
        h = 9
        while h < 22:
            e = h
            while (d, e, v) in op: e += 1
            if e-h > 1: run.append(f'{d.month}/{d.day}{w} {v} {h}:00–{e}:00')
            h = max(e, h)+1
new, hall, times, cover, seen = Counter(), Counter(), Counter(), {i: set() for i in range(5)}, []
ym = lambda s: (s[0].year, s[0].month); known, first = {ym(s) for s in S[0][2]}, []  # known = 已经开放过的月份
# 消失 = 上一次有、这一次没有，而且还没到开始时间（多半是被订走了）。LEAD = 离使用日还有几天
LEAD = [3, 7, 14, 30, 99]; lead = lambda s, t: next(i for i, x in enumerate(LEAD) if (s[0]-t.date()).days <= x)
gone_, leadN = Counter(), Counter()
for (t0, D0, a), (t1, D1, b) in zip(S, S[1:]):
    both = {d for d, _ in D0} & {d for d, _ in D1}; up = {s for s in b-a if s[0] in both and start(s) > t1}; dn = {s for s in a-b if s[0] in both and start(s) > t1}; k0, k1 = bucket(t0), bucket(t1)
    for m in sorted({ym(s) for s in b}-known):  # 这个月第一次有空位 = 首次开放
        q = Counter(s[2] for s in b if ym(s) == m); first.append([m[1], f'{t1:%Y-%m-%d %H:%M}', sum(q.values()), [v for v in V if q[v] == max(q.values())], max(q.values())]); up = {s for s in up if ym(s) != m}; known.add(m)
    times.update({s[2] for s in up})
    for s in up: hall[s[2]] += 1; seen.append((s, t1))
    for q, k in ((up, 0), (dn, 1)):
        for s in q: leadN[lead(s, t1), k] += 1
        if k: gone_.update(s[2] for s in q)
    if k1-k0 <= 1: new[k1 % 5] += len(up); cover[k1 % 5].add(k1)  # 中间漏了定时更新的，分不清是几点出现的，不算进时段
keep = {}
for T in (3, 12, 24, 72):
    ok = n = 0
    for s, t in seen:
        lim = t+dt.timedelta(hours=T)-dt.timedelta(minutes=20)
        if start(s) <= lim or S[-1][0] < lim: continue  # 观察时间还不够的不算，否则比例会偏低
        later = [(u, s in o) for u, _, o in S if u > t]; gone = next((u for u, x in later if not x), None); end = next((u for u, _ in later if u >= lim), None)
        if gone and gone <= (end or gone): n += 1
        elif end: n += 1; ok += 1
    keep[T] = [ok, n]
J = dict(at=f'{at:%Y-%m-%d %H:%M}', days=len(D), total=len(op), hour=[sum(1 for s in op if s[1] == h) for h in range(9, 22)], hall={v: sum(1 for s in op if s[2] == v) for v in V}, type=typ, long=run,
         since=f'{S[0][0]:%Y-%m-%d}', runs=len(S), ndays=len({s[0].date() for s in S}), slot={str(h): [new[i], len(cover[i])] for i, h in enumerate(SLOT)}, hallNew={v: hall[v] for v in V}, newTotal=len(seen), keep=keep,
         hallGone={v: gone_[v] for v in V}, hallTimes={v: times[v] for v in V}, first=first[-1] if first else None, lead=[[leadN[i, 0], leadN[i, 1]] for i in range(5)])
os.makedirs('stats', exist_ok=True)
open('stats/index.html', 'w').write('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>厚木公民馆 羽毛球空位</title><link rel="stylesheet" href="../style.css?v=110"><script defer src="../view.js?v=110"></script><script defer src="../stats.js?v=110"></script>'
    '<body data-page="stats"><h1>厚木公民馆 羽毛球空位</h1><main id="stats"></main><script type="application/json" id="data">'+json.dumps(J, ensure_ascii=False)+'</script>\n')
print('分析页:', J['runs'], '次', J['ndays'], '天，新增', J['newTotal'], '格')
if __name__ == '__main__' and os.environ.get('SHOW'): print(json.dumps(J, ensure_ascii=False, indent=0))
