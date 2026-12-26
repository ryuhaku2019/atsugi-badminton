"""今天已经过了时间的空位：以前有、开始时间已到的。表格里写「过」、变灰，不算被订走。已经开始的在 report.py 里就不算空位了，官方系统还列着也一样"""
import re, glob, os, datetime as dt
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def load(f):
    t = open(f).read(); day, end = re.search(r'<h1>.*?(\d{4}-\d\d-\d\d) \S*?(\d\d:\d\d)</h1>', t).groups(); y, m = int(day[:4]), int(day[5:7]); op = set()
    hd = [re.match(r'(\d+)/(\d+)', x) for x in re.findall(r'<th>(.*?)</th>', t)[1:]]
    for h, r in re.findall(r'<tr><td>(\d+):00-.*?</td>(.*?)</tr>', re.sub(r'\s*\n\s*', '', t), re.S):
        for d, c in zip(hd, re.findall(r'<td>(.*?)</td>', r)):
            a, b = int(d[1]), int(d[2]); op |= {(f'{y+(a<m)}-{a:02d}-{b:02d}', int(h), re.sub('<.*?>', '', v).replace(' 新', '').strip()) for v in c.split('<br>') if v.strip()}
    return f'{day} {end}', op
def past(day, end, cur):
    """day=今天, end=查询结束 HH:MM, cur={(日期,小时,馆)}。返回 {(小时,馆)}：今天实际消失、且开始时间已到的（只看相邻两次查询之间消失的）"""
    now = f'{day} {end}'; S = sorted((x for x in map(load, glob.glob(R+'/厚木公民馆预定13馆_*.html')) if x[0] < now), key=lambda x: x[0]) + [(now, cur)]
    st = lambda s, t: s[0] == day and f'{day} {s[1]:02d}:00' <= t
    out = set()
    for (_, a), (t, b) in zip(S, S[1:]):
        if t[:10] == day: out |= {(s[1], s[2]) for s in a-b if st(s, t)}
    return out
