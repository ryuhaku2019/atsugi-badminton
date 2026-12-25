"""列表页：把所有记录按日期分组，最新一天展开，其他收起。单独运行 = 重新整理 index.html"""
import re, datetime as dt
from itertools import groupby
def parse(t):
    e = re.findall(r'<li><a href="([^"]+)\.html">[^<]*</a>(?:<br>\s*\((.*?)\))?\s*</li>', t, re.S)
    assert len(e) == t.count('<li>'), f"有认不出的记录: {t.count('<li>')} 条里只认出 {len(e)} 条"
    return e
def render(entries):
    k = lambda e: re.search(r'(\d{8})-(\d{4,6})$', e[0]).groups()
    E = sorted(dict(entries).items(), key=k, reverse=True); out = []
    for i, (d, g) in enumerate(groupby(E, key=lambda e: k(e)[0])):
        g = list(g); D = dt.datetime.strptime(d, '%Y%m%d'); t = k(g[0])[1]
        li = ''.join(f'<li><a href="{n}.html">{n}</a>' + (f'<br>({m})' if m else '') + '</li>' for n, m in g)
        out.append(f'<details{" open" if i == 0 else ""}><summary>{D:%Y-%m-%d}（{"月火水木金土日"[D.weekday()]}）　{len(g)}条　最新 {t[:2]}:{t[2:4]}</summary><ul>{li}</ul></details>')
    return ('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>厚木公民馆预定13馆</title>'
            '<style>summary{cursor:pointer;font-size:18px;font-weight:bold;padding:8px 0}li{margin:6px 0}</style>'
            '<h1>厚木公民馆预定13馆</h1>' + '\n'.join(out) + '\n')
if __name__ == '__main__':
    t = open('index.html').read(); open('index.html', 'w').write(render(parse(t)))
