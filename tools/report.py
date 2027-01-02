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
      # 今天查询结束时已经开始的，官方系统还列着也不算空位（原来有的会算成过时，写「过」）
      if s=='○' and days[i]<=END and not (days[i]==T0 and f'{t[:2]}:00'<=span[-5:]): G.setdefault((int(t[:2]),i),[]).append(v)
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
# 今天已经过了时间的（PAST）：灰色、写「过」，不算连续
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from past import past
PAST={(h,days.index(T0),v) for h,v in past(str(T0),span[-5:],{(str(days[i]),h,v) for (h,i),vs in G.items() for v in vs})} if T0 in days else set()
LIVE={(h,i,v) for (h,i),vs in G.items() for v in vs}-PAST; CON={x for x in LIVE if (x[0]+1,*x[1:]) in LIVE or (x[0]-1,*x[1:]) in LIVE}
lab=lambda i:f"{days[i].month}/{days[i].day}"+('祝' if hd[i][1] not in '土日' else hd[i][1])
pt=f"上一次查询：{P['time']}" if prev is not None else '首次运行，没有上一次，不标记新空位'
ptj=f"前回の確認：{P['time']}" if prev is not None else '初回のため比較なし。新しい空きは表示していません'
dr=f"{T0.month}/{T0.day}–{END.month}/{END.day}"
LANGS=dict(
 zh=dict(title='厚木公民馆 羽毛球空位',small='厚木公民馆',big='羽毛球空位',tfont='title',font='noto-sans-sc',per=f'　1周（{dr}）' if J.get('end') else '',time='时间段',legend='标记说明',nm='馆名',ov='过',items=[
  '连续2小时以上：同一个馆时间连着的空位，排在最前面。',f'新空位：上一次没有，这一次变成有空。（{pt}）','过时空位：今天已经到了开始时间的空位。','没有标记：上一次就有的单独1小时空位。被订走的会直接从表里消失。']),
 ja=dict(title='厚木 バドミントン空き情報',small='厚木の公民館',big='バドミントン空き情報',tfont='title_ja',font='noto-sans-jp',per=f'　1週間（{dr}）' if J.get('end') else '',time='時間帯',legend='印の見方',nm='館名',ov='過',items=[
  '2時間以上の連続：同じ館で続けて空いている枠。先頭に並べています。',f'新しい空き：前回は空いておらず、今回空いた枠です。（{ptj}）','時間経過：今日、すでに開始時刻を過ぎた枠。','印なし：前回から空いている1時間だけの枠。予約が入った枠は表から消えます。']))
W,H=1190.551,841.89; out=J.get('out') or f"厚木公民馆预定13馆_{T0:%Y%m%d}-{span[-5:].replace(':','')}.pdf"
for lang,L in LANGS.items():
  TT=L['title']; NF,TF='N'+lang,'T'+lang; HERE=os.path.dirname(os.path.abspath(__file__))
  [pdfmetrics.registerFont(TTFont(NF+x,glob.glob(f"f/node_modules/@expo-google-fonts/{L['font']}/**/*{w}.ttf",recursive=True)[0])) for x,w in (('','500Medium'),('b','700Bold'))]; [pdfmetrics.registerFont(TTFont(TF+x,f"{HERE}/{L['tfont']}{x}.ttf")) for x in ('','_s')]
  c=canvas.Canvas(out if lang=='zh' else out[:-4]+'_ja.pdf',pagesize=(W,H)); c.setTitle(f'{TT} {T0} {span}')
  # 标题：蓝色竖线，小字＋大字（宋体），后面是查询时间
  c.setFillColorRGB(.09,.29,.486); c.rect(20,H-45,3.2,23,stroke=0,fill=1); c.setFillGray(.25); c.setFont(TF+'_s',13); c.drawString(31,H-41,L['small']); x=31+pdfmetrics.stringWidth(L['small'],TF+'_s',13)+9
  c.setFillGray(0); c.setFont(TF,22); c.drawString(x,H-41,L['big']); x+=pdfmetrics.stringWidth(L['big'],TF,22)+16; c.setFont(NF,14); c.drawString(x,H-41,f'{T0} {span}'+L['per'])
  cw=min(1080.6/max(len(K),1),150 if J.get('end') else 1e9)
  xs=[20]+[90+cw*i for i in range(len(K)+1)]; hrs=range(9,22)
  # 时间连着的馆排在最前面，其他按固定顺序
  O={(h,i):sorted((v for v in V if (h,i,v) in LIVE),key=lambda v:((h,i,v) not in CON,V.index(v)))+[v for v in V if (h,i,v) in PAST] for h in hrs for i in K}
  y=56; ys=[y,y+18]
  for h in hrs: ys.append(ys[-1]+7+12*max([1]+[len(O[h,i]) for i in K]))
  LN=lambda:(c.setStrokeColorRGB(.80,.76,.68),c.setLineWidth(.6)); INK=lambda:c.setFillColorRGB(.08,.11,.15)
  def mark(x,b,w,v,run,nw,size=9):  # 金色竖线＋淡金色底＝连续；绿线和「新」＝新空位。b 是文字的基线
    if run: c.setFillColorRGB(.957,.91,.776); c.rect(x-4,b-3.2,w,12,stroke=0,fill=1); c.setFillColorRGB(.79,.63,.23); c.rect(x-4,b-3.2,2,12,stroke=0,fill=1)
    f=NF+('b' if run else ''); INK(); c.setFont(f,size); c.drawString(x,b,v); e=x+pdfmetrics.stringWidth(v,f,size)
    if nw:
      c.setFillColorRGB(.2,.42,.15); c.setFont(NF+'b',6); c.drawString(e+1,b+3,'新'); e+=7
      if not run: c.setFillColorRGB(.56,.71,.49); c.rect(x,b-2.8,e-x,1.1,stroke=0,fill=1)
    INK()
  def over(x,b,v,size=9):
    c.setFillGray(.5); c.setFont(NF,size); c.drawString(x,b,v); c.setFont(NF+'b',6); c.drawString(x+pdfmetrics.stringWidth(v,NF,size)+1,b+3,L['ov']); INK()
  for h,q,r in zip(hrs,ys[1:],ys[2:]):
    for n,i in enumerate(K):
      if any((h,i,v) in PAST for v in V): c.setFillGray(.925); c.rect(xs[n+1],H-r,cw,r-q,stroke=0,fill=1)
  c.setFillColorRGB(.953,.933,.886); c.rect(20,H-ys[1],xs[-1]-20,18,stroke=0,fill=1); c.rect(20,H-ys[-1],70,ys[-1]-ys[1],stroke=0,fill=1); LN()
  for q in ys: c.line(20,H-q,xs[-1],H-q)
  for x in xs: c.line(x,H-ys[0],x,H-ys[-1])
  INK(); c.setFont(NF+'b',9); c.drawString(26,H-ys[0]-12.5,L['time'])
  for n,i in enumerate(K): c.setFillColorRGB(*((.106,.33,.68) if lab(i)[-1]=='土' else (.66,.16,.125))); c.drawString(xs[n+1]+6,H-ys[0]-12.5,lab(i))
  for h,q in zip(hrs,ys[1:]):
    INK(); c.setFont(NF,9); c.drawString(26,H-q-12.5,f'{h}:00-{h+1}:00')
    for n,i in enumerate(K):
      for j,v in enumerate(O[h,i]):
        if (h,i,v) in PAST: over(xs[n+1]+6,H-q-12.5-12*j,v)
        else: mark(xs[n+1]+6,H-q-12.5-12*j,min(cw-3,46),v,(h,i,v) in CON,isnew(h,i,v))
  y=ys[-1]+34; INK(); c.setFont(NF+'b',12); c.drawString(26,H-y,L['legend'])
  for k,t in enumerate(L['items']):
    q=H-y-21-18*k
    if k<2: mark(30,q,34,L['nm'],k==0,k==1)
    elif k==2: c.setFillGray(.925); c.rect(26,q-4,38,14,stroke=0,fill=1); over(30,q,L['nm'])
    else: INK(); c.setFont(NF,9); c.drawString(34,q,'—')
    c.setFont(NF,10.5); c.drawString(80,q,t)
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
open(b+'.html','w').write(f"""<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>厚木公民馆 羽毛球空位</title><link rel="stylesheet" href="style.css?v=110"><script defer src="view.js?v=110"></script><h1>{LANGS['zh']['title']} {T0} {span}</h1><p><a href="results/{b}.pdf">PDF</a>　<a href="./">返回列表</a></p><div style="overflow:auto"><table><tr><th>时间段</th>{th}</tr>{tr}</table></div><p>{note}。{('by '+J['by']+'。') if J.get('by') else ''}</p><h3>颜色标记说明</h3><p>{box(Y)}黄色：同一个馆连续2小时以上的空位。馆名后有「新」字的，同时也是新空位。<br>{box(GR)}浅绿色：新空位，也就是上一次没有、这一次变成有空的单独1小时。（{pt}）<br>{box('#fff')}无底色：上一次就有的单独1小时空位。<br>已被订走的空位：直接从表里消失，不另作标记。</p>""")
json.dump(note,open('note.json','w'),ensure_ascii=False); print('NOTE:',note)
