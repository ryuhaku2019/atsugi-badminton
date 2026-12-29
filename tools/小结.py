"""收尾小结：Claude 早晚上传完后运行，只打印文字，不查询网站、不改文件。没有人名。
早上（15点前）看昨晚 Claude 收尾以后，晚上看今天早上 Claude 开头以后。用法: python3 tools/小结.py"""
import re, glob, os, sys, datetime as dt
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); sys.path.insert(0, 'tools')
V = '厚木北 厚木南 依知北 依知南 睦合北 睦合西 荻野 小鮎 南毛利 相川 緑ヶ丘 森の里 上荻野'.split()
def load(n):
    raw = open(n, encoding='utf-8').read(); s = re.search(r'_(\d{8})-(\d{4})', n); at = dt.datetime.strptime(s[1]+s[2], '%Y%m%d%H%M'); op = set(); D = {}
    t = re.sub(r'\s*\n\s*', '', raw); b = re.search(r'by (Claude|muse)( 定时)?', re.sub('<.*?>', ' ', raw), re.I)
    for x in re.findall(r'<th>(.*?)</th>', t)[1:]:
        m, d = map(int, x[:-1].split('/')); D[dt.date(at.year+(m < at.month), m, d)] = x[-1]
    for h, r in re.findall(r'<tr><td>(\d+):00-.*?</td>(.*?)</tr>', t):
        for d, c in zip(D, re.findall(r'<td>(.*?)</td>', r)):
            op |= {(d, w, int(h)) for v in c.split('<br>') if (w := re.sub('<.*?>', '', v).replace(' 新', '').strip()) in V}
    return at, D, op, (b[1].lower() if b else '?'), bool(b and b[2])
S = sorted((load(n) for n in glob.glob('厚木公民馆预定13馆_*.html')), key=lambda s: s[0])[-60:]
at, D, op, *_ = S[-1]; morning = at.hour < 15
day = at.date(); base = [s for s in S[:-1] if s[0] <= (dt.datetime.combine(day-dt.timedelta(1), dt.time(23, 59)) if morning else dt.datetime.combine(day, dt.time(10, 0)))]
B = base[-1] if base else S[0]; seg = [s for s in S if B[0] < s[0] <= at]
start = lambda s: dt.datetime.combine(s[0], dt.time(s[2])); both = set(B[1]) & set(D)
def runs(q):
    o = []
    for d, v, h in sorted(q):
        if o and o[-1][:2] == [d, v] and o[-1][3] == h: o[-1][3] = h+1
        else: o.append([d, v, h, h+1])
    return sorted(o, key=lambda r: (r[3]-r[2] < 2, r[0], r[2]))
fmt = lambda r: f'{r[0].month}/{r[0].day}{D[r[0]]} {r[1]} {r[2]}:00-{r[3]}:00'+('（连续%d小时）' % (r[3]-r[2]) if r[3]-r[2] > 1 else '')
up = {s for s in op-B[2] if s[0] in both and start(s) > at}; dn = {s for s in B[2]-op if s[0] in both and start(s) > at}
mid = set().union(*[s[2] for s in seg]) - B[2] - op; mid = {s for s in mid if s[0] in both and start(s) > at}
print(f"【收尾小结】{at.month}/{at.day} {at:%H:%M}（和 {B[0].month}/{B[0].day} {B[0]:%H:%M} 比）")
print(f'空位：{len(B[2])}格 → {len(op)}格，新增{len(up)}格，减少{len(dn)}格'+(f'，中间出现过又没了{len(mid)}格' if mid else ''))
def show(t, q, n):
    R = runs(q)
    if R: print(t); [print('・'+fmt(r)) for r in R[:n]]; len(R) > n and print(f'・另外{len(R)-n}处，看网页')
show('新增，现在还空着：', up, 8); show('减少的：', dn, 5)
R = [r for r in runs(op) if r[3]-r[2] > 1]
print('现在连续2小时以上：'+('、'.join(fmt(r).split('（')[0] for r in R[:6]) or '没有')+(f' 等{len(R)}处' if len(R) > 6 else ''))
if not morning:  # Muse 今天的自动更新。计划时间写在 view.js 的 AUTO 里（开始后约10分钟）
    P = re.findall(r"'(\d\d:\d\d)'", re.search(r"\['Muse', 'mu', \[(.*?)\]", open('view.js', encoding='utf-8').read())[1])
    M = [s[0] for s in S if s[0].date() == day and s[3] == 'muse' and s[4]]; miss, ok = [], 0; due = [dt.datetime.combine(day, dt.time(*map(int, p.split(':')))) for p in P]
    for p in due:
        if p+dt.timedelta(minutes=30) > at: continue
        hit = [m for m in M if -15 <= (m-p).total_seconds()/60 <= 30]
        if hit: ok += 1; M.remove(hit[0])
        else: miss.append(f'{p:%H:%M}')
    hand = sum(1 for s in S if s[0].date() == day and s[3] == 'muse' and not s[4])
    print(f'Muse 自动：{ok+len(miss)}次里成功{ok}次'+(f'，没更新的是 {"、".join(miss)} 左右那次' if miss else '，全部正常')+(f'。手动{hand}次' if hand else ''))
