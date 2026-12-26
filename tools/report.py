import re,json,sys,glob,datetime as dt
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
J=json.load(open('data.json')); T0=dt.date.fromisoformat(J['today']); span=J['time']
V='厚木北 厚木南 依知北 依知南 睦合北 睦合西 荻野 小鮎 南毛利 相川 緑ヶ丘 森の里 上荻野'.split()
assert set(J['venues'])==set(V),'missing venues: %s'%(set(V)-set(J['venues']))
m=T0.month+3; END=dt.date(T0.year+(m-1)//12,(m-1)%12+1,1)-dt.timedelta(1)
if J.get('end'): END=dt.date.fromisoformat(J['end'])  # 1周版
def full(s):
  a,b=map(int,s.split('/')); d=dt.date(T0.year,a,b); return d if d>=T0 else dt.date(T0.year+1,a,b)
hd=re.findall(r'(\d\d/\d\d) (\S)',J['header']); days=[full(a) for a,_ in hd]
cells=lambda r:re.findall(r'(\d{4})- (\S+)',r)
G={}
for v in V:
  for r in J['venues'][v]:
    c=cells(r); assert len(c)==len(days),(v,len(c),len(days)); assert len({t for t,_ in c})==1
    for i,(t,s) in enumerate(c):
      if s=='○' and days[i]<=END: G.setdefault((int(t[:2]),i),[]).append(v)
C=set()
for (h,i),vs in G.items():
  for v in vs:
    if v in G.get((h+1,i),[]) or v in G.get((h-1,i),[]): C.add((h,i,v))
import os
cur={f"{days[i]} {h:02d} {v}" for (h,i),vs in G.items() for v in vs}
P=json.load(open('state.json')) if os.path.exists('state.json') else None
prev=set(P['open']) if P and P.get('open') is not None else None
new=cur-prev if prev is not None else set()
isnew=lambda h,i,v:f"{days[i]} {h:02d} {v}" in new
closed=[s=='休館' for _,s in cells(J['closed_row'])]; assert len(closed)==len(days)
K=[i for i,d in enumerate(days) if d<=END and (not closed[i] or any((h,i) in G for h in range(9,22)))]
lab=lambda i:f"{days[i].month}/{days[i].day}"+('祝' if hd[i][1] not in '土日' else hd[i][1])
pt=f"上一次查询：{P['time']}" if prev is not None else '首次运行，没有上一次，不标记新空位'
ptj=f"前回の確認：{P['time']}" if prev is not None else '初回のため比較なし。新しい空きは表示していません'
dr=f"{T0.month}/{T0.day}–{END.month}/{END.day}"
LANGS=dict(
 zh=dict(title='厚木公民馆 羽毛球空位',small='厚木公民馆',big='羽毛球空位',tfont='title',font='noto-sans-sc',per=f'　1周（{dr}）' if J.get('end') else '',time='时间段',legend='颜色标记说明',items=[
  '黄色：同一个馆连续2小时以上的空位。馆名后有「新」字的，同时也是新空位。',f'浅绿色：新空位，也就是上一次没有、这一次变成有空的单独1小时。（{pt}）','无底色：上一次就有的单独1小时空位。','已被订走的空位：直接从表里消失，不另作标记。']),
 ja=dict(title='厚木 バドミントン空き情報',small='厚木の公民館',big='バドミントン空き情報',tfont='title_ja',font='noto-sans-jp',per=f'　1週間（{dr}）' if J.get('end') else '',time='時間帯',legend='色の見方',items=[
  '黄色：同じ館で2時間以上続けて空いている枠。館名の後に「新」があるものは、新しい空きでもあります。',f'黄緑色：新しい空き。前回は空いておらず、今回空いた1時間だけの枠です。（{ptj}）','色なし：前回から空いている1時間だけの枠。','予約が入った枠：表から消えます（印は付きません）。']))
W,H=1190.551,841.89; out=J.get('out') or f"厚木公民馆预定13馆_{T0:%Y%m%d}-{span[-5:].replace(':','')}.pdf"
for lang,L in LANGS.items():
  TT=L['title']; NF,TF='N'+lang,'T'+lang; HERE=os.path.dirname(os.path.abspath(__file__))
  pdfmetrics.registerFont(TTFont(NF,glob.glob(f"f/node_modules/@expo-google-fonts/{L['font']}/**/*500Medium.ttf",recursive=True)[0])); [pdfmetrics.registerFont(TTFont(TF+x,f"{HERE}/{L['tfont']}{x}.ttf")) for x in ('','_s')]
  c=canvas.Canvas(out if lang=='zh' else out[:-4]+'_ja.pdf',pagesize=(W,H)); c.setTitle(f'{TT} {T0} {span}')
  # 标题：蓝色竖线，小字＋大字（宋体），后面是查询时间
  c.setFillColorRGB(.09,.29,.486); c.rect(20,H-45,3.2,23,stroke=0,fill=1); c.setFillGray(.25); c.setFont(TF+'_s',13); c.drawString(31,H-41,L['small']); x=31+pdfmetrics.stringWidth(L['small'],TF+'_s',13)+9
  c.setFillGray(0); c.setFont(TF,22); c.drawString(x,H-41,L['big']); x+=pdfmetrics.stringWidth(L['big'],TF,22)+16; c.setFont(NF,14); c.drawString(x,H-41,f'{T0} {span}'+L['per'])
  cw=min(1080.6/max(len(K),1),150 if J.get('end') else 1e9)
  xs=[20]+[90+cw*i for i in range(len(K)+1)]
  R=[([L['time']],[[lab(i)] for i in K])]+[([f'{h}:00-{h+1}:00'],[[v+(' 新' if isnew(h,i,v) and (h,i,v) in C else '') for v in G.get((h,i),[])] for i in K]) for h in range(9,22)]
  y=56; ys=[y]
  for a,b in R: y+=6+11*max([1,*map(len,b)]); ys.append(y)
  for h in range(9,22):
    for n,i in enumerate(K):
      for j,v in enumerate(G.get((h,i),[])):
        if (h,i,v) in C or isnew(h,i,v): c.setFillColorRGB(*((1,.85,.3) if (h,i,v) in C else (.72,.92,.68))); c.rect(xs[n+1]+.25,H-ys[h-8]-14.2-11*j,xs[n+2]-xs[n+1]-.5,11,stroke=0,fill=1)
  c.setFillGray(.827); c.rect(20,H-ys[1],xs[-1]-20,17,stroke=0,fill=1); c.setFillGray(0); c.setStrokeGray(.502); c.setLineWidth(.5)
  for q in ys: c.line(20,H-q,xs[-1],H-q)
  for x in xs: c.line(x,H-ys[0],x,H-ys[-1])
  c.setFont(NF,9)
  for (a,b),q in zip(R,ys):
    for x,cell in zip(xs,[a]+b):
      for j,s in enumerate(cell): c.drawString(x+6,H-q-12-11*j,s)
  c.setFont(NF,11)
  y-=42
  c.setFont(NF,13); c.drawString(26,H-y-64,L['legend']); c.setFont(NF,11)
  for k,(rgb,t) in enumerate(zip([(1,.85,.3),(.72,.92,.68),(1,1,1),None],L['items'])):
    q=H-y-84-18*k
    if rgb: c.setFillColorRGB(*rgb); c.rect(26,q-2.5,26,13,stroke=1,fill=1); c.setFillGray(0)
    else: c.drawCentredString(39,q,'—')
    c.drawString(60,q,t)
  c.save()
print('PDF:',out,'空位数:',sum(map(len,G.values())),'范围末日:',END,'表头末日:',days[-1])
if days[-1]<END: print('警告：表头没有覆盖到范围末日')
seg=[]
for i in K:
  for v in V:
    h=9
    while h<22:
      e=h
      while e<22 and v in G.get((e,i),[]): e+=1
      if e>h: seg.append((e-h<2,days[i],h,f'{lab(i)} {v} {h}:00-{e}:00',e-h>=2,any(isnew(x,i,v) for x in range(h,e))))
      h=max(e,h+1)
print('== 连续2小时以上 =='); [print(x[3],'(新)' if x[5] else '') for x in sorted(seg) if x[4]]
if prev is None: print('RESULT: BASELINE 首次运行，不通知')
elif new:
  print(f'RESULT: NEW 新空位{len(new)}个'); [print('新:',x[3],'★连续' if x[4] else '') for x in sorted(seg) if x[5]]
else: print('RESULT: NONE 没有新空位，不通知')
json.dump(dict(time=f'{T0} {span[-5:]}',open=sorted(cur)),open('state_new.json','w'),ensure_ascii=False,indent=0)

Y,GR='#ffd94d','#b8ebad'
def cell(h,i):
  o=[]
  for v in G.get((h,i),[]):
    con,nw=(h,i,v) in C,isnew(h,i,v)
    o.append(f'<span style="background:{Y if con else GR}">{v}{" 新" if con and nw else ""}</span>' if con or nw else v)
  return '<br>'.join(o)
n=len(cur); gone=sorted((prev or set())-cur); dl=lambda x:(lambda d,h,v:f"{v}{int(d[5:7])}/{int(d[8:])} {int(h)}:00-{int(h)+1}:00")(*x.split())
note=f'{n}格' if prev is None else f'{n}格，与上次相同' if not new and not gone else f'{n}格，'+'；'.join(([f'比上次新增{len(new)}格：'+'、'.join(map(dl,sorted(new)))] if new else [])+([f'比上次减少{len(gone)}格：'+'、'.join(map(dl,gone))] if gone else []))
if not K: note+='，这一周没有开馆的土日祝'
b=out[:-4]
th=''.join(f'<th>{lab(i)}</th>' for i in K); tr=''.join(f'<tr><td>{h}:00-{h+1}:00</td>'+''.join(f'<td>{cell(h,i)}</td>' for i in K)+'</tr>' for h in range(9,22))
box=lambda c:f'<span style="display:inline-block;width:26px;height:13px;border:1px solid #999;background:{c};vertical-align:-2px"></span> '
open(b+'.html','w').write(f"""<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>厚木公民馆 羽毛球空位</title><link rel="stylesheet" href="style.css?v=24"><script defer src="view.js?v=24"></script><h1>{LANGS['zh']['title']} {T0} {span}</h1><p><a href="results/{b}.pdf">PDF</a>　<a href="./">返回列表</a></p><div style="overflow:auto"><table><tr><th>时间段</th>{th}</tr>{tr}</table></div><p>{note}。{('by '+J['by']+'。') if J.get('by') else ''}</p><h3>颜色标记说明</h3><p>{box(Y)}黄色：同一个馆连续2小时以上的空位。馆名后有「新」字的，同时也是新空位。<br>{box(GR)}浅绿色：新空位，也就是上一次没有、这一次变成有空的单独1小时。（{pt}）<br>{box('#fff')}无底色：上一次就有的单独1小时空位。<br>已被订走的空位：直接从表里消失，不另作标记。</p>""")
json.dump(note,open('note.json','w'),ensure_ascii=False); print('NOTE:',note)
