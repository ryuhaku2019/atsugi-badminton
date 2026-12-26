"""raw.txt（从网页读到的编号）-> data.json。任何检查不过就报错退出，不生成结果。
raw.txt 格式:
时间 2026-12-25 09:07 09:12           接力时必须有；不接力可省略
日期 12/26 土 12/27 日 ...            第一个馆表头整行原文
休馆 0900- × 0900- × ...             第一个馆 0900 整行原文
馆 厚木北 <table编号> <第二个rowgroup编号> <含○的行数>     没有○的馆: 馆 厚木北 <table> <rowgroup> 0
09 <row编号> <○格编号> <○格编号> ...
（编号只写数字）"""
import re, json, sys, glob, datetime as dt
from zoneinfo import ZoneInfo
V = '厚木北 厚木南 依知北 依知南 睦合北 睦合西 荻野 小鮎 南毛利 相川 緑ヶ丘 森の里 上荻野'.split()
start = sys.argv[1]; now = dt.datetime.now(ZoneInfo('Asia/Tokyo')); T = now.date(); err = []
H = closed = None; hall = {}; cur = None
for l in open('raw.txt').read().splitlines():
    f = l.split()
    if not f: continue
    if f[0] == '时间':  # 接力用: 时间 YYYY-MM-DD 开始HH:MM 结束HH:MM（日本时间）
        m = re.search(r'(\d{4}-\d\d-\d\d)\D+?(\d\d:\d\d)\D+?(\d\d:\d\d)\s*$', l)  # 写成「开始09:10 结束09:14」也认得
        if not m: sys.exit(f'时间行认不出: {l}')
        f = [f[0], *m.groups()]
        real = now; now = dt.datetime.strptime(f[1]+' '+f[3], '%Y-%m-%d %H:%M').replace(tzinfo=ZoneInfo('Asia/Tokyo')); T = now.date(); start = f[2]
        if not dt.timedelta(minutes=-2) <= real-now <= dt.timedelta(minutes=60): err.append(f'数据不是最近1小时内的: {l}')
        if glob.glob(f'厚木公民馆预定13馆_{now:%Y%m%d-%H%M}*.html'): err.append(f'这份数据已经上传过: {l}')
    elif f[0] == '日期': H = l[3:].strip()
    elif f[0] == '休馆': closed = l[3:].strip()
    elif f[0] == '馆': cur = f[1]; hall[cur] = dict(t=int(f[2]), b=int(f[3]), n=int(f[4]), rows=[])
    else: hall[cur]['rows'].append([int(x) for x in f])
D = re.findall(r'(\d\d)/(\d\d) (\S)', H); N = len(D); cl = re.findall(r'0900- (\S+)', closed)
if len(cl) != N: err.append(f'休馆行 {len(cl)} 格，日期 {N} 个，不一致')
if list(hall) != V: err.append(f'馆不齐或顺序不对，缺: {set(V)-set(hall)} 多: {set(hall)-set(V)}')
out = {}
for v, h in hall.items():
    if h['b']-h['t'] != 3*N+3: err.append(f"{v}: 列数不对（{h['b']-h['t']}，应为 {3*N+3}）")
    r, c = len(h['rows']), sum(len(x)-2 for x in h['rows'])  # 网页有时把格内文字也算一行，所以有两种正确值
    if h['n'] not in (r+c, r+2*c): err.append(f"{v}: 含○行数 {h['n']}，抄到 {r}行{c}格，应为 {r+c} 或 {r+2*c}")
    out[v] = []
    for t, r, *c in h['rows']:
        if r != h['b']+1+(t-9)*(2*N+1): err.append(f'{v} {t}点: 行编号不对'); continue
        ix = set()
        for x in c:
            q, m = divmod(x-r-1, 2)
            if m or not 0 <= q < N: err.append(f'{v} {t}点: 格编号 {x} 不对')
            ix.add(q)
        out[v].append(' '.join(f'{t:02d}00- '+('○' if i in ix else '×') for i in range(N)))
m = T.month+3; END = dt.date(T.year+(m-1)//12, (m-1) % 12+1, 1)-dt.timedelta(1)
y = lambda a, b: (lambda d: d if d >= T else d.replace(year=T.year+1))(dt.date(T.year, a, b))
last = max(y(int(a), int(b)) for a, b, _ in D); need = END
while need.weekday() < 5: need -= dt.timedelta(1)
if last < need: err.append(f'表头只到 {last}，不够到 {END}')
if err and all(e.startswith('这份数据已经上传过') for e in err): print('正常：这份数据已经上传过，不用再做。'+err[0]); sys.exit(3)
if err: print('检查不通过，不生成结果:'); print('\n'.join(err)); sys.exit(1)
json.dump(dict(today=str(T), time=f'{start}-{now:%H:%M}', stamp=f'{now:%Y%m%d-%H%M%S}', header=H, closed_row=closed, venues=out), open('data.json', 'w'), ensure_ascii=False)
print('检查通过: 13馆', N, '个日期', sum(len(re.findall('○', r)) for a in out.values() for r in a), '个○（含范围外）')
try:  # 没有还没结束的活动，就不用打开調整さん
    sys.path.insert(0, 'tools'); import booked
    if not [b for b in booked.load() if not booked.over(b['d'], b['e'])]: print('参加人数：没有还没结束的活动，不用取，跳过这一步')
except Exception: pass
