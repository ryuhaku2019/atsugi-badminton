"""列表页：把所有记录按日期分组，最新一天展开，其他收起。单独运行 = 重新整理 index.html"""
import re, datetime as dt
from itertools import groupby
# 定期更新的说明。改了定时任务的时间，这里也要改
INFO = '<div class="info"><p><b>自动更新</b>每天 <span>09:25</span> <span>10:40</span> <span>11:35</span> <span>12:55</span> <span>14:10</span> <span>15:55</span> <span>17:10</span> <span>18:55</span> <span>20:10</span> <span>21:25</span> 左右，共10次（日本时间，更新前约10～15分钟查询）</p><p><b>手动更新</b>不定期</p><p><b>注意</b>由 AI 自动生成，可能有错误，仅供参考。请以<a href="https://www.shisetsu.net/yoyaku/">厚木市公共施設予約システム</a>的显示为准</p></div>\n'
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
    return ('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>厚木公民馆 羽毛球空位</title>'
            '<link rel="stylesheet" href="style.css?v=110"><script defer src="view.js?v=110"></script>'
            '<h1>厚木公民馆 羽毛球空位</h1>' + INFO + '\n'.join(out) + '\n')
if __name__ == '__main__':
    t = open('index.html').read(); open('index.html', 'w').write(render(parse(t)))
