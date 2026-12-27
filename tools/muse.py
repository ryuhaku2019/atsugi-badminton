"""data/YYYYMMDD-HHMM.txt（muse 上传的数据）-> data.json。任何检查不过就报错退出，不生成结果。
打印的内容会写进 data/结果.txt。退出码: 0=可以生成 3=这份已经生成过 1=有错误
文件格式见 data/说明.md"""
import re, sys, json, glob, base64, unicodedata, datetime as dt, jpholiday
from zoneinfo import ZoneInfo
V = '厚木北 厚木南 依知北 依知南 睦合北 睦合西 荻野 小鮎 南毛利 相川 緑ヶ丘 森の里 上荻野'.split()
f = sys.argv[1]; now = dt.datetime.now(ZoneInfo('Asia/Tokyo')).replace(tzinfo=None); err = []
def stop():
    if err: print('没有更新页面，数据有问题：'); print('\n'.join('- '+e for e in err)); sys.exit(1)
b = open(f, 'rb').read()
try: s = b.decode('utf-8-sig')
except UnicodeDecodeError: err.append('文件不是 UTF-8 文字'); stop()
if '查询' not in s:
    try: s = base64.b64decode(s, validate=False).decode('utf-8')
    except Exception: pass
s = unicodedata.normalize('NFKC', s).replace('緑ケ丘', '緑ヶ丘').replace('绿ヶ丘', '緑ヶ丘')
# 祝日写成「2/11木・祝」「2/11(木祝)」「2/11祝・木」也认，都当成「2/11祝」
H = r'[月火水木金土日]'; s = re.sub(rf'(\d/\d{{1,2}})[ (]*(?:{H}[)]?[ ・･/,(]*祝|祝[ ・･/,(]*{H}(?!\w))[)]*', r'\1祝', s)
L = [re.sub(r'\s*[-~〜–—−]\s*(?=\d{1,2}:)', '-', l).strip() for l in s.splitlines()]
q = [m for l in L if (m := re.fullmatch(r'查询[:\s]*(\d{4}-\d\d-\d\d)\s+(\d\d?:\d\d)-(\d\d?:\d\d)', l))]
if len(q) != 1: err.append('要有一行「查询 YYYY-MM-DD 开始HH:MM-结束HH:MM」'); stop()
try: T = dt.date.fromisoformat(q[0][1]); A, Z = (dt.datetime.combine(T, dt.datetime.strptime(x, '%H:%M').time()) for x in q[0].groups()[1:])
except ValueError: err.append('查询行的日期或时间不对'); stop()
stamp = f'{Z:%Y%m%d-%H%M}'
if not re.search(rf'{stamp}(\d\d)?\.txt$', f): err.append(f'文件名和查询结束时间不一致，应为 data/{stamp}.txt'); stop()
if glob.glob(f'厚木公民馆预定13馆_{stamp}*.html'): print(f'{stamp} 已经生成过，不用再做'); sys.exit(3)
if A > Z: err.append('查询开始时间晚于结束时间')
if Z > now+dt.timedelta(minutes=5): err.append(f'查询时间在未来，请用日本时间（现在是 {now:%Y-%m-%d %H:%M}）')
if now-Z > dt.timedelta(hours=6): err.append('数据已超过6小时，请重新查询')
last = max((re.search(r'_(\d{8}-\d{4})', n)[1] for n in glob.glob('厚木公民馆预定13馆_*.html')), default='')
if stamp < last: err.append(f'页面上已有更新的结果（{last}），请重新查询')
m = T.month+3; END = dt.date(T.year+(m-1)//12, (m-1) % 12+1, 1)-dt.timedelta(1)
def day(a, b, w, where):
    try: d = dt.date(T.year, int(a), int(b)); d = d if d >= T else dt.date(T.year+1, int(a), int(b))
    except ValueError: err.append(f'{where}: 没有 {a}/{b} 这一天'); return None
    if w and w not in ('祝' if jpholiday.is_holiday(d) else '')+'月火水木金土日'[d.weekday()]: err.append(f'{where}: {a}/{b} 不是「{w}」，是「{"月火水木金土日"[d.weekday()]}」'); return None
    return d
DAY = r'(\d{1,2})/(\d{1,2})\s*[(]?([月火水木金土日祝]?)[)]?'
src = '手动'; seen = {'日期': None, '休馆': None}; hall = {}; cur = None; total = None
for i, l in enumerate(L, 1):
    if not l or l.startswith(('#', '```', '查询')): continue
    w = f'第{i}行'
    if g := re.match(r'(日期|休馆)[:\s]*(.*)', l):
        k, r = g.groups()
        if seen[k] is not None: err.append(f'{w}: 「{k}」写了两次')
        if k == '休馆' and r == '无': r = ''
        if re.sub(DAY, '', r).strip(' ,、'): err.append(f'{w}: 看不懂「{re.sub(DAY, "", r).strip()}」')
        x = [day(*g, w) for g in re.findall(DAY, r)]
        if len(set(x)) != len(x): err.append(f'{w}: 日期有重复')
        seen[k] = [d for d in x if d]
    elif l.startswith('来源'): src = '定时' if re.search('定[时時]', l) else '手动'  # 写了「定时」才算定时，没有这一行也算手动
    elif g := re.fullmatch(r'合计[:\s]*(\d+)\s*格', l): total = int(g[1])
    elif g := re.fullmatch(r'馆[:\s]*(\S+)\s+(\d+)\s*格', l):
        cur = g[1]
        if cur not in V: err.append(f'{w}: 不认识的馆「{cur}」')
        if cur in hall: err.append(f'{w}: 「{cur}」写了两次')
        hall[cur] = [int(g[2]), set()]
    elif (g := re.match(DAY+r'\s+(.+)', l)) and cur:
        d = day(*g.groups()[:3], w)
        for t in re.split(r'[\s,、]+', g[4].strip()):
            h = re.fullmatch(r'(\d\d?):00-(\d\d?):00', t)
            if not h or not 9 <= int(h[1]) < int(h[2]) <= 22: err.append(f'{w}: 时间「{t}」不对，要像 9:00-10:00，范围 9:00-22:00'); continue
            for x in range(int(h[1]), int(h[2])):
                if d and (d, x) in hall[cur][1]: err.append(f'{w}: {cur} {d.month}/{d.day} {x}:00 重复')
                if d: hall[cur][1].add((d, x))
    else: err.append(f'{w}: 看不懂「{l[:40]}」')
O, C = seen['日期'], seen['休馆']
if O is None: err.append('缺少「日期」行')
if C is None: err.append('缺少「休馆」行（没有休馆就写「休馆 无」）')
O, C = set(O or []), set(C or [])
need = {T+dt.timedelta(i) for i in range((END-T).days+1)}; need = {d for d in need if d.weekday() > 4 or jpholiday.is_holiday(d)}
fmt = lambda ds: ' '.join(f'{d.month}/{d.day}' for d in sorted(ds))
if O & C: err.append(f'这些日期同时写在「日期」和「休馆」里: {fmt(O&C)}')
if need-O-C: err.append(f'缺少这些土日祝，请查完或写进「休馆」: {fmt(need-O-C)}')
if (O|C)-need: err.append(f'这些日期不在范围内（{T.month}/{T.day}～{END.month}/{END.day} 的土日祝）: {fmt((O|C)-need)}')
if set(V)-set(hall): err.append('缺少这些馆（没有空位也要写「馆 馆名 0格」）: '+' '.join(v for v in V if v not in hall))
for v, (n, x) in hall.items():
    if n != len(x): err.append(f'{v}: 写的是 {n}格，列出来的是 {len(x)}格')
    if bad := {d for d, _ in x}-O: err.append(f'{v}: 空位的日期不在「日期」行里: {fmt(bad)}')
S = sum(len(x) for _, x in hall.values())
if total is None: err.append('缺少「合计 N格」行')
elif total != S: err.append(f'合计写的是 {total}格，列出来的是 {S}格')
stop()
D = sorted(need); W = '月火水木金土日'
json.dump(dict(src=src, today=str(T), time=f'{A:%H:%M}-{Z:%H:%M}', stamp=stamp+'00', header=' '.join(f'{d:%m/%d} {W[d.weekday()]}' for d in D),
    closed_row=' '.join('0900- '+('休館' if d in C else '×') for d in D),
    venues={v: [' '.join(f'{h:02d}00- '+('○' if (d, h) in hall[v][1] else '×') for d in D) for h in range(9, 22) if any(x == h for _, x in hall[v][1])] for v in V}),
    open('data.json', 'w'), ensure_ascii=False)
print(f'数据检查通过：13馆 {S}格，{src}')
