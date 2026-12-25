"""和页面上最新一条比较，生成 HTML/PDF 和列表页。用法: build.py 输出文件夹（正式用 .）"""
from index import parse, render
import json, re, sys, html, pathlib, shutil, runpy
O = pathlib.Path(sys.argv[1]); (O/'results').mkdir(parents=True, exist_ok=True)
BY = sys.argv[2]; IDX = sys.argv[3]
idx = open('index.html').read(); newest = max((n for n, _ in parse(idx)), key=lambda n: re.search(r'\d{8}-\d+$', n)[0].ljust(15, '0'))
last = re.search(r'^(.*_(\d{4})(\d\d)(\d\d)-(\d\d)(\d\d)\d*)$', newest)
t = open(last[1]+'.html').read(); y, m = int(last[2]), int(last[3]); hd = re.findall(r'<th>(.*?)</th>', t)[1:]; op = []
for h, r in re.findall(r'<tr><td>(\d+):00-.*?</td>(.*?)</tr>', t):
    for d, c in zip(hd, re.findall(r'<td>(.*?)</td>', r)):
        a, b = map(int, d[:-1].split('/'))
        op += [f'{y+(a<m)}-{a:02d}-{b:02d} {int(h):02d} '+re.sub('<.*?>', '', v).replace(' 新', '') for v in c.split('<br>') if v]
json.dump(dict(time=f'{last[2]}-{last[3]}-{last[4]} {last[5]}:{last[6]}', open=sorted(x for x in op if x[:10] >= json.load(open('data.json'))['today'])), open('state.json', 'w'), ensure_ascii=False)
print('比较对象:', last[1], len(op), '格')
J = json.load(open('data.json')); n = '厚木公民馆预定13馆_'+J['stamp']; J.update(out=n+'.pdf', by=BY); json.dump(J, open('data.json', 'w'), ensure_ascii=False, indent=1)
runpy.run_path('tools/report.py')
note = json.load(open('note.json'))
for x in ('.pdf', '_ja.pdf'): shutil.move(n+x, O/'results'/(n+x))
if str(O) != '.': shutil.move(n+'.html', O/(n+'.html'))
(O/'index.html').write_text(render([(n, f'备注:{note}，{IDX}')] + parse(idx)))
