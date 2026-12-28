"""给 chan（家里的机器人）读的 chan.json：每天的空位，和最近 24 小时新出现的空位。不查询网站，没有人名。
从所有 2个月版网页计算，每次更新页面后运行。chan 每 5 分钟读一次，新的（seen 比上次念过的晚）就念出来。
new  连续 2 小时以上、里面有新出现的空位、现在还空着。seen=出现的时间，say=念的话，show=屏幕上的字
days 每一天（土日祝）的空位，没有就写「没有空位」，休馆写「休馆」
long 全部连续 2 小时以上的空位"""
import re, json, glob, datetime as dt
W = '一二三四五六日'
# 馆名都换成中文的字，不然小智念不准。页面上的馆名不变
ZH = {'小鮎': '小鲇', '緑ヶ丘': '绿之丘', '森の里': '森之里'}
# 播报时念的：生僻字换成同音字（屏幕上另外显示 show，看不到这些字）
SAY = {'小鮎': '小年', '荻野': '迪野', '上荻野': '上迪野'}
# 屏幕的字库里没有「鲇」「荻」，用假名
SHOW = {'小鮎': '小あゆ', '荻野': 'おぎの', '上荻野': '上おぎの'}
zh = lambda v: ZH.get(v, v)
def load(n):
    s = re.search(r'_(\d{8})-(\d{4})', n); at = dt.datetime.strptime(s[1]+s[2], '%Y%m%d%H%M'); op = set()
    t = re.sub(r'\s*\n\s*', '', open(n, encoding='utf-8').read()); D = []
    for x in re.findall(r'<th>(.*?)</th>', t)[1:]:
        a, b = map(int, x[:-1].split('/')); D.append((dt.date(at.year+(a < at.month), a, b), x[-1]))
    for h, r in re.findall(r'<tr><td>(\d+):00-.*?</td>(.*?)</tr>', t):
        for (d, _), c in zip(D, re.findall(r'<td>(.*?)</td>', r)):
            op |= {(d, w, int(h)) for v in c.split('<br>') if (w := re.sub('<.*?>', '', v).replace(' 新', '').strip()) and not w.startswith('过')}
    return at, dict(D), op
def runs(op):
    """[(日期, 馆, 开始, 结束)]，连着的合成一段"""
    out = []
    for d, v, h in sorted(op):
        if out and out[-1][:2] == (d, v) and out[-1][3] == h: out[-1] = (d, v, out[-1][2], h+1)
        else: out.append((d, v, h, h+1))
    return out
def cn(n): return ('' if n < 20 else '一二三'[n//10-1])+('十' if n > 9 else '')+('' if n % 10 == 0 else W[n % 10-1] if n % 10 < 7 else '七八九'[n % 10-7]) if n else '零'
part = lambda h: '上午' if h < 12 else '中午' if h == 12 else '下午' if h < 18 else '晚上'
clock = lambda h: '两点' if h % 12 == 2 else cn(h if h <= 12 else h-12)+'点'
def say(d, v, a, b, hol):
    p, q = part(a), part(b)
    return f"{SAY.get(v, zh(v))}公民馆，{cn(d.month)}月{cn(d.day)}号星期{W[d.weekday()]}{'，节日' if hol else ''}，{p}{clock(a)}到{'' if p == q else q}{clock(b)}"
hm = lambda a, b: f'{a}:00-{b}:00'
F = sorted(glob.glob('厚木公民馆预定13馆_*.html'), key=lambda n: re.search(r'_(\d{8}-\d+)', n)[1])
S = [load(n) for n in F[-60:]]; at, D, op = S[-1]
start = lambda s: dt.datetime.combine(s[0], dt.time(s[2]))
op = {s for s in op if start(s) > at}; seen = {}
for (t0, D0, a), (t1, D1, b) in zip(S, S[1:]):
    if at-t1 < dt.timedelta(hours=24): seen.update({s: t1 for s in b-a if s[0] in D0 and s[0] in D1})
R = runs(op); L = [r for r in R if r[3]-r[2] > 1]; new = []
for d, v, x, y in L:
    if t := [seen[s] for h in range(x, y) if (s := (d, v, h)) in seen]:
        new.append(dict(seen=f'{max(t):%Y%m%d%H%M}', say=say(d, v, x, y, D[d] == '祝'), show=f'{SHOW.get(v, zh(v))} {d.month}/{d.day} {hm(x, y)}'))
days = {}
for i in range((max(D)-at.date()).days+1):  # 休馆的日子不在表头里。平日的祝日休馆认不出来，不写，chan 会说网站上没有这天
    d = at.date()+dt.timedelta(i)
    if d not in D and d.weekday() < 5: continue
    by = {}
    for e, v, x, y in R:
        if e == d: by.setdefault(v, []).append(hm(x, y))
    free = '；'.join(zh(v)+' '+' '.join(t) for v, t in by.items()) or '没有空位'
    days[f'{d:%m-%d}'] = f"（{W[d.weekday()]}{'，节日' if D.get(d) == '祝' else ''}）"+(free if d in D else '休馆')
J = dict(at=f'{at:%Y-%m-%d %H:%M}', new=sorted(new, key=lambda n: n['seen']), days=days, long=[f'{d:%m-%d}（{W[d.weekday()]}）{zh(v)} {hm(x, y)}' for d, v, x, y in L])
open('chan.json', 'w', encoding='utf-8').write(json.dumps(J, ensure_ascii=False, indent=0)+'\n')
print('chan:', len(new), '个新的，', len(L), '个连续2小时以上')
